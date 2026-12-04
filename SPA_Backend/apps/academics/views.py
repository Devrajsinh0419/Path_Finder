#views.py
import ipaddress
import logging

from django.conf import settings
from django.db import transaction
from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.authentication import JWTAuthentication
from rest_framework.parsers import MultiPartParser, FormParser

from .models import ProctoringEvent, SemesterResult, StudentProfile
from .serializers import (
    ManualMarksSerializer,
    ProctoringEventSerializer,
    SemesterResultSerializer,
    StudentProfileSerializer,
)
from apps.academics.pdf_extractor import GradeSheetError, extract_grades_from_pdf

logger = logging.getLogger(__name__)


def _valid_ip(value):
    try:
        return str(ipaddress.ip_address((value or "").strip()))
    except ValueError:
        return None


def _get_client_ip(request):
    # X-Forwarded-For is client-controlled; only store it if it is a real IP address,
    # otherwise saving it into the GenericIPAddressField (inet on Postgres) fails.
    forwarded_for = request.META.get("HTTP_X_FORWARDED_FOR")
    if forwarded_for:
        ip = _valid_ip(forwarded_for.split(",")[0])
        if ip:
            return ip
    return _valid_ip(request.META.get("REMOTE_ADDR"))


class SemesterResultCreateView(generics.CreateAPIView):
    serializer_class = SemesterResultSerializer
    permission_classes = [IsAuthenticated]

    def perform_create(self, serializer):
        serializer.save(student=self.request.user)


class SemesterResultListView(generics.ListAPIView):
    serializer_class = SemesterResultSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return SemesterResult.objects.filter(student=self.request.user)


class StudentProfileView(APIView):
    authentication_classes = [JWTAuthentication]
    permission_classes = [IsAuthenticated]

    def get(self, request):
        profile = StudentProfile.objects.filter(user=request.user).first()
        if not profile:
            return Response({}, status=status.HTTP_200_OK)

        serializer = StudentProfileSerializer(profile)
        return Response(serializer.data)

    def post(self, request):
        profile = StudentProfile.objects.filter(user=request.user).first()

        serializer = StudentProfileSerializer(
            profile,
            data=request.data,
            partial=True
        )
        serializer.is_valid(raise_exception=True)
        serializer.save(user=request.user)

        return Response(serializer.data, status=status.HTTP_200_OK)


class ProctoringEventView(APIView):
    authentication_classes = [JWTAuthentication]
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = ProctoringEventSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        payload = serializer.validated_data

        assessment_session_id = payload["assessment_session_id"]
        event_type = payload["event_type"]
        client_suspicious = bool(payload.get("suspicious", False))
        device_fingerprint = (payload.get("device_fingerprint") or "").strip()[:128]
        metadata = payload.get("metadata") or {}

        ip_address = _get_client_ip(request)
        user_agent = request.META.get("HTTP_USER_AGENT", "")[:500]

        suspicious_reasons = []
        previous_event = ProctoringEvent.objects.filter(
            user=request.user,
            assessment_session_id=assessment_session_id
        ).first()

        if previous_event:
            if previous_event.ip_address and ip_address and previous_event.ip_address != ip_address:
                suspicious_reasons.append("ip_changed_within_session")
            if (
                previous_event.device_fingerprint
                and device_fingerprint
                and previous_event.device_fingerprint != device_fingerprint
            ):
                suspicious_reasons.append("device_fingerprint_changed_within_session")

        suspicious_event_types = {
            "TAB_SWITCH",
            "WINDOW_BLUR",
            "ASSESSMENT_TERMINATED",
            "COPY_BLOCKED",
            "CUT_BLOCKED",
            "PASTE_BLOCKED",
            "CONTEXT_MENU_BLOCKED",
            "SHORTCUT_BLOCKED",
        }
        if event_type in suspicious_event_types:
            suspicious_reasons.append(f"event_type:{event_type.lower()}")
        if not device_fingerprint:
            suspicious_reasons.append("missing_device_fingerprint")

        event = ProctoringEvent.objects.create(
            user=request.user,
            assessment_session_id=assessment_session_id,
            assessment_skill=payload.get("assessment_skill", ""),
            event_type=event_type,
            suspicious=(client_suspicious or bool(suspicious_reasons)),
            suspicious_reasons=suspicious_reasons,
            client_timestamp=payload.get("client_timestamp"),
            ip_address=ip_address,
            user_agent=user_agent,
            device_fingerprint=device_fingerprint,
            metadata=metadata,
        )

        return Response(
            {
                "id": event.id,
                "server_timestamp": event.server_timestamp,
                "suspicious": event.suspicious,
                "suspicious_reasons": event.suspicious_reasons,
                "ip_address": event.ip_address,
            },
            status=status.HTTP_201_CREATED,
        )


class UploadResultPDFView(APIView):
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]

    
    def post(self, request):
        max_size = settings.MAX_RESULT_PDF_SIZE

        # Refuse oversized request bodies before Django parses and spools them to disk.
        try:
            content_length = int(request.META.get("CONTENT_LENGTH") or 0)
        except ValueError:
            content_length = 0
        if content_length > max_size * 6 + 1024 * 1024:
            return Response(
                {"error": "Upload is too large"},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Phase 1: validate and parse every file before touching the database, so a
        # bad file can't leave earlier semesters deleted or half-written.
        extracted_by_sem = {}
        for sem in range(1, 7):
            field = f"semester_{sem}"
            if field not in request.FILES:
                continue

            pdf_file = request.FILES[field]

            if not pdf_file.name.lower().endswith(".pdf"):
                return Response(
                    {"error": f"Semester {sem} file must be a PDF"},
                    status=status.HTTP_400_BAD_REQUEST
                )

            if pdf_file.size > max_size:
                return Response(
                    {"error": f"Semester {sem} file must be smaller than {max_size // (1024 * 1024)} MB"},
                    status=status.HTTP_400_BAD_REQUEST
                )

            header = pdf_file.read(5)
            pdf_file.seek(0)
            if header != b"%PDF-":
                return Response(
                    {"error": f"Semester {sem} file is not a valid PDF"},
                    status=status.HTTP_400_BAD_REQUEST
                )

            try:
                extracted = extract_grades_from_pdf(pdf_file)
            except GradeSheetError as e:
                return Response(
                    {"error": f"Semester {sem} failed: {e}"},
                    status=status.HTTP_400_BAD_REQUEST
                )
            except Exception:
                logger.exception("Failed to parse result PDF for semester %s", sem)
                return Response(
                    {"error": f"Semester {sem} failed: could not read this PDF"},
                    status=status.HTTP_400_BAD_REQUEST
                )

            if not extracted:
                return Response(
                    {"error": f"Semester {sem} failed: no grade data found (unsupported format)"},
                    status=status.HTTP_400_BAD_REQUEST
                )
            extracted_by_sem[sem] = extracted

        if not extracted_by_sem:
            return Response(
                {"error": "No valid PDFs uploaded"},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Phase 2: replace the stored results for the uploaded semesters atomically.
        uploaded_semesters = []
        total_subjects = 0
        subject_max_length = SemesterResult._meta.get_field("subject").max_length

        with transaction.atomic():
            for sem, extracted in extracted_by_sem.items():
                SemesterResult.objects.filter(
                    student=request.user,
                    semester=sem
                ).delete()

                saved_subjects = []

                for item in extracted:
                    subject = item["subject"][:subject_max_length]
                    marks = self.grade_to_marks(item["grade"])

                    SemesterResult.objects.update_or_create(
                        student=request.user,
                        semester=sem,
                        subject=subject,
                        defaults={'marks': marks}
                    )

                    saved_subjects.append({
                        "subject": subject,
                        "grade": item["grade"],
                        "marks": marks
                    })

                uploaded_semesters.append({
                    "semester": sem,
                    "subjects_count": len(saved_subjects),
                    "subjects": saved_subjects
                })

                total_subjects += len(saved_subjects)

        # Same recommendation the dashboard shows (previously this passed raw subject
        # names to the domain model, which expects domain scores).
        results = SemesterResult.objects.filter(student=request.user).order_by('semester', 'subject')
        profile = StudentProfile.objects.filter(user=request.user).first()
        domain_recommendation = StudentAnalysisView().analyze_domain(results, profile)

        return Response(
            {
                "message": "Results processed successfully",
                "uploaded_semesters": uploaded_semesters,
                "total_subjects": total_subjects,
                "domain_recommendation": domain_recommendation
            },
            status=status.HTTP_200_OK
        )

    def grade_to_marks(self, grade):
        grade_map = {
            "O": 95,
            "A+": 85,
            "A": 75,
            "B+": 65,
            "B": 55,
            "P": 45,
            "F": 30,
            # Fail variants accepted by the extractor; without these they fell
            # through to the default and scored 50 (higher than a pass).
            "F1": 30,
            "F2": 30,
            "F3": 30,
        }
        return grade_map.get(grade, 50)

    
class StudentAnalysisView(APIView):
    permission_classes = [IsAuthenticated]
    DOMAIN_KEYS = (
        "frontend",
        "backend",
        "ai_ml",
        "cybersecurity",
        "data_science",
        "mobile",
        "devops",
        "iot",
        "blockchain",
        "game_dev",
    )

    def get(self, request):
        """Get student's results and analysis"""
        try:
            results = SemesterResult.objects.filter(student=request.user).order_by('semester', 'subject')
            
            if not results.exists():
                return Response({
                    "has_results": False,
                    "message": "No results uploaded yet"
                }, status=status.HTTP_200_OK)
            
            # Get unique semesters
            semesters_uploaded = list(results.values_list('semester', flat=True).distinct().order_by('semester'))
            
            # Calculate overall CGPA
            total_marks = sum(result.marks for result in results)
            cgpa = (total_marks / (results.count() * 100)) * 10
            
            # Semester-wise breakdown
            semester_data = {}
            for result in results:
                sem = result.semester
                if sem not in semester_data:
                    semester_data[sem] = {
                        'subjects': [],
                        'total_marks': 0,
                        'count': 0
                    }
                semester_data[sem]['subjects'].append({
                    'subject': result.subject,
                    'marks': result.marks,
                    'grade': self.marks_to_grade(result.marks)
                })
                semester_data[sem]['total_marks'] += result.marks
                semester_data[sem]['count'] += 1
            
            # Calculate SGPA for each semester
            semester_scores = []
            for sem in range(1, 7):
                if sem in semester_data:
                    sem_avg = semester_data[sem]['total_marks'] / semester_data[sem]['count']
                    sgpa = (sem_avg / 100) * 10
                    semester_scores.append({
                        'semester': sem,
                        'score': round(sem_avg, 2),
                        'sgpa': round(sgpa, 2),
                        'subjects': semester_data[sem]['subjects'],
                        'has_data': True
                    })
                else:
                    semester_scores.append({
                        'semester': sem,
                        'score': 0,
                        'sgpa': 0,
                        'subjects': [],
                        'has_data': False
                    })
            
            profile = StudentProfile.objects.filter(user=request.user).first()

            # Domain recommendation
            domain_recommendation = self.analyze_domain(results, profile)
            
            return Response({
                "has_results": True,
                "cgpa": round(cgpa, 2),
                "semesters_uploaded": semesters_uploaded,
                "total_semesters": len(semesters_uploaded),
                "semester_scores": semester_scores,
                "domain_recommendation": domain_recommendation,
                "total_subjects": results.count()
            }, status=status.HTTP_200_OK)
            
        except Exception:
            logger.exception("Error fetching analysis")
            return Response(
                {"error": "Failed to load analysis"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
    
    def marks_to_grade(self, marks):
        """Convert marks to grade"""
        if marks >= 90:
            return 'O'
        elif marks >= 80:
            return 'A+'
        elif marks >= 70:
            return 'A'
        elif marks >= 60:
            return 'B+'
        elif marks >= 50:
            return 'B'
        elif marks >= 40:
            return 'P'
        else:
            return 'F'
    
    def _normalize_domain_scores(self, source_scores):
        normalized = {key: 0.0 for key in self.DOMAIN_KEYS}
        if not isinstance(source_scores, dict):
            return normalized

        for key in self.DOMAIN_KEYS:
            value = source_scores.get(key, 0)
            try:
                numeric_value = float(value)
            except (TypeError, ValueError):
                numeric_value = 0.0
            normalized[key] = max(0.0, min(100.0, numeric_value))

        return normalized

    def _blend_domain_scores(self, marks_map, assessment_map, has_assessment_data):
        if not has_assessment_data:
            return marks_map

        blended = {}
        for key in self.DOMAIN_KEYS:
            blended[key] = round((marks_map[key] * 0.7) + (assessment_map[key] * 0.3), 2)
        return blended

    def analyze_domain(self, results, profile):
        """Analyze and recommend career domain based on ML prediction"""
        
        # Initialize subject category scores
        marks_map = {
            'frontend': 0,
            'backend': 0,
            'ai_ml': 0,
            'cybersecurity': 0,
            'data_science': 0,
            'mobile': 0,
            'devops': 0,
            'iot': 0,
            'blockchain': 0,
            'game_dev': 0
        }
        
        # Subject keywords mapping to categories
        subject_keywords = {
            'frontend': ['web', 'html', 'css', 'javascript', 'react', 'angular', 'vue', 'ui', 'ux', 'frontend'],
            'backend': ['backend', 'server', 'api', 'database', 'sql', 'node', 'django', 'flask', 'spring', '.net', 'java', 'programming'],
            'ai_ml': ['machine learning', 'artificial intelligence', 'neural', 'deep learning', 'ai', 'ml', 'nlp', 'computer vision'],
            'cybersecurity': ['security', 'cryptography', 'network security', 'ethical hacking', 'information security', 'cyber'],
            'data_science': ['data', 'statistics', 'analytics', 'visualization', 'mining', 'big data', 'data science'],
            'mobile': ['mobile', 'android', 'ios', 'flutter', 'react native', 'swift', 'kotlin'],
            'devops': ['devops', 'docker', 'kubernetes', 'ci/cd', 'jenkins', 'aws', 'cloud', 'deployment'],
            'iot': ['iot', 'internet of things', 'embedded', 'sensors', 'arduino', 'raspberry'],
            'blockchain': ['blockchain', 'cryptocurrency', 'smart contract', 'ethereum', 'web3'],
            'game_dev': ['game', 'unity', '3d', 'graphics', 'animation', 'game development']
        }
        
        # Count for averaging
        counts = {key: 0 for key in marks_map.keys()}
        
        # Classify subjects and aggregate marks
        for result in results:
            subject_name = result.subject.lower()
            marks = result.marks
            
            matched = False
            for category, keywords in subject_keywords.items():
                if not matched:  # Only count each subject once
                    for keyword in keywords:
                        if keyword in subject_name:
                            marks_map[category] += marks
                            counts[category] += 1
                            matched = True
                            break
        
        # Calculate averages (avoid division by zero)
        for category in marks_map.keys():
            if counts[category] > 0:
                marks_map[category] = marks_map[category] / counts[category]
            else:
                marks_map[category] = 0
        
        raw_assessment_scores = getattr(profile, "assessment_domain_scores", {}) if profile else {}
        assessment_map = self._normalize_domain_scores(raw_assessment_scores)
        has_assessment_data = any(score > 0 for score in assessment_map.values())
        model_features = self._blend_domain_scores(marks_map, assessment_map, has_assessment_data)

        # Use ML predictor with blended model inputs
        try:
            from apps.ml_engine.predictor import predict_domain
            prediction, confidence = predict_domain(model_features)
            
            # Map ML prediction to display-friendly names
            domain_name_mapping = {
                'frontend': 'Frontend Development',
                'backend': 'Backend Development',
                'ai_ml': 'AI/ML',
                'cybersecurity': 'Cybersecurity',
                'data_science': 'Data Science',
                'mobile': 'Mobile Development',
                'devops': 'DevOps',
                'iot': 'IoT',
                'blockchain': 'Blockchain',
                'game_dev': 'Game Development'
            }
            
            # If model confidence is weak, rely on blended-score fallback.
            if confidence < 35:
                top_feature_score = max(model_features.values())
                if top_feature_score > 0:
                    prediction = max(model_features.items(), key=lambda item: item[1])[0]
                    confidence = round(top_feature_score, 2)

            # Resolved after the fallback so the domain shown matches the confidence
            # (previously the low-confidence model label was kept with the fallback score).
            recommended_domain = domain_name_mapping.get(prediction, 'Software Engineering')

            # Create top domains list from blended domain scores
            sorted_categories = sorted(model_features.items(), key=lambda x: x[1], reverse=True)
            top_domains = [
                {
                    'domain': domain_name_mapping.get(cat, cat),
                    'score': round(score, 2)
                }
                for cat, score in sorted_categories[:3]
                if score > 0
            ]
            
        except Exception:
            logger.exception("ML prediction error")

            # Fallback to keyword-based recommendation
            domain_keywords = {
                'AI/ML': ['machine learning', 'artificial intelligence', 'data mining', 'neural', 'deep learning'],
                'Web Development': ['web', 'internet', 'html', 'javascript', 'react', '.net', 'programming'],
                'Cybersecurity': ['security', 'cryptography', 'network security', 'ethical hacking', 'information security'],
                'IoT': ['iot', 'internet of things', 'embedded', 'sensors'],
                'Data Science': ['data', 'statistics', 'analytics', 'visualization', 'mining'],
                'Software Engineering': ['software', 'engineering', 'design patterns', 'testing', 'project']
            }
            
            domain_scores = {domain: 0 for domain in domain_keywords.keys()}
            
            for result in results:
                subject_name = result.subject.lower()
                marks = result.marks
                
                for domain, keywords in domain_keywords.items():
                    for keyword in keywords:
                        if keyword in subject_name:
                            domain_scores[domain] += marks
                            break
            
            sorted_domains = sorted(domain_scores.items(), key=lambda x: x[1], reverse=True)
            top_domains = [
                {'domain': domain, 'score': round(score, 2)} 
                for domain, score in sorted_domains[:3] 
                if score > 0
            ]
            
            recommended_domain = top_domains[0]['domain'] if top_domains else 'Software Engineering'
            confidence = 0
        
        # Find weak and strong subjects
        weak_subjects = sorted(results, key=lambda x: x.marks)[:3]
        weak_areas = [result.subject for result in weak_subjects]
        
        strong_subjects = sorted(results, key=lambda x: x.marks, reverse=True)[:3]
        
        return {
            'recommended_domain': recommended_domain,
            'confidence': confidence,
            'top_domains': top_domains,
            'weak_areas': weak_areas,
            'strong_subjects': [s.subject for s in strong_subjects],
            'prediction_signals': {
                'used_assessment_answers': has_assessment_data,
            }
        }


class ManualMarksEntryView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        """Save manually entered marks"""
        serializer = ManualMarksSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(
                {
                    "error": "Invalid marks data. Semester must be 1-6 and marks 0-100.",
                    "details": serializer.errors,
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        semester = serializer.validated_data['semester']
        subjects = serializer.validated_data['subjects']

        try:
            # Replace the semester atomically: if any row fails, the old data stays.
            with transaction.atomic():
                SemesterResult.objects.filter(
                    student=request.user,
                    semester=semester
                ).delete()

                saved_subjects = []
                for subject_data in subjects:
                    result = SemesterResult.objects.create(
                        student=request.user,
                        semester=semester,
                        subject=subject_data['subject'],
                        marks=subject_data['marks']
                    )
                    saved_subjects.append({
                        'subject': result.subject,
                        'marks': result.marks,
                        'grade': subject_data.get('grade', '')
                    })
        except Exception:
            logger.exception("Error saving manual marks")
            return Response(
                {"error": "Failed to save marks"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

        return Response({
            "message": f"Marks for Semester {semester} saved successfully",
            "semester": semester,
            "subjects_saved": len(saved_subjects),
            "subjects": saved_subjects
        }, status=status.HTTP_201_CREATED)
        

class HealthCheckView(APIView):
    authentication_classes = []
    permission_classes = []

    def get(self, request):
        return Response({
            "status": "ok",
            "service": "PathFinder Backend",
        })
