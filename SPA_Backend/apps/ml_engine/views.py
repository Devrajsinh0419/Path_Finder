from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from apps.accounts.permissions import IsProfileCompleted
from apps.academics.models import SemesterResult, StudentProfile


class CareerRecommendationView(APIView):
    permission_classes = [IsAuthenticated, IsProfileCompleted]

    def get(self, request):
        # Previously queried an undefined `StudentMark` model (NameError -> 500 on
        # every call). Use the same results + analysis the dashboard uses.
        from apps.academics.views import StudentAnalysisView

        results = SemesterResult.objects.filter(student=request.user).order_by('semester', 'subject')

        if not results.exists():
            return Response({"error": "No academic data found"}, status=400)

        profile = StudentProfile.objects.filter(user=request.user).first()
        recommendation = StudentAnalysisView().analyze_domain(results, profile)

        return Response({
            "recommended_domain": recommendation["recommended_domain"],
            "confidence": recommendation["confidence"]
        })



