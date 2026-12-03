from rest_framework.permissions import AllowAny
from .serializers import RegisterSerializer, MyTokenObtainPairSerializer
from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import generics, status
from firebase_admin import auth as firebase_auth
from .permissions import IsProfileCompleted
from .serializers import ProfileCompletionSerializer
from .throttles import LoginRateThrottle, RegisterRateThrottle, GoogleAuthRateThrottle
from rest_framework_simplejwt.tokens import RefreshToken
import logging
from django.contrib.auth import get_user_model
from .firebase import initialize_firebase


logger = logging.getLogger(__name__)

class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]
    authentication_classes = []
    throttle_classes = [RegisterRateThrottle]

    def create(self, request, *args, **kwargs):
        # Never log request.data here: it contains the plaintext password.
        serializer = self.get_serializer(data=request.data)

        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        try:
            user = serializer.save()
            logger.info("User registered: id=%s", user.id)

            # Generate JWT tokens
            refresh = RefreshToken.for_user(user)
            
            response_data = {
                "message": "Registration successful. Please complete your profile.",
                "user": {
                    "id": user.id,
                    "email": user.email,
                    "first_name": user.first_name,
                    "last_name": user.last_name,
                    "role": user.role,
                },
                "tokens": {
                    "refresh": str(refresh),
                    "access": str(refresh.access_token),
                }
            }
            
            return Response(response_data, status=status.HTTP_201_CREATED)

        except Exception:
            logger.exception("User registration failed")
            return Response({
                "error": "Registration failed. Please try again."
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

class MyTokenObtainPairView(TokenObtainPairView):
    serializer_class = MyTokenObtainPairSerializer
    throttle_classes = [LoginRateThrottle]

class CompleteProfileView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        """Get user's profile"""
        try:
            profile = request.user.profile
            serializer = ProfileCompletionSerializer(profile)
            return Response(serializer.data, status=status.HTTP_200_OK)
        except Exception as e:
            return Response(
                {"error": "Profile not found"},
                status=status.HTTP_404_NOT_FOUND
            )

    def post(self, request):
        """Complete or update user's profile"""
        try:
            profile = request.user.profile
        except:
            return Response(
            {"error": "Profile not found"},
            status=status.HTTP_404_NOT_FOUND
        )
    
    # REMOVE the is_completed check to allow updates
    # if profile.is_completed:
    #     return Response(
    #         {"message": "Profile already completed"},
    #         status=status.HTTP_200_OK
    #     )
    
        serializer = ProfileCompletionSerializer(
            profile,
            data=request.data,
            partial=True
        )
    
        if serializer.is_valid():
            serializer.save()
            return Response(
                {
                    "message": "Profile completed successfully",
                    "profile": serializer.data  # Return the updated profile
                },
                status=status.HTTP_200_OK
            )
    
        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
    )
    
class StudentProfileView(APIView):
    permission_classes = [IsAuthenticated, IsProfileCompleted]

    def get(self, request):
        profile = request.user.profile
        serializer = ProfileCompletionSerializer(profile)
        return Response(serializer.data, status=status.HTTP_200_OK)

class UserProfileView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        """Get user profile details"""
        try:
            user = request.user
            profile = user.profile
            
            return Response({
                "user": {
                    "id": user.id,
                    "email": user.email,
                    "first_name": user.first_name,
                    "last_name": user.last_name,
                    "role": user.role,
                },
                "profile": {
                    "full_name": profile.full_name,
                    "enrollment_no": profile.enrollment_no,
                    "college_name": profile.college_name,
                    "current_semester": profile.current_semester,
                    "is_completed": profile.is_completed,
                }
            }, status=status.HTTP_200_OK)
        except Exception:
            logger.exception("Failed to load user profile")
            return Response(
                {"error": "Failed to load profile"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

User = get_user_model()

class GoogleAuthView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []
    throttle_classes = [GoogleAuthRateThrottle]

    def post(self, request):
        token = request.data.get("idToken") or request.data.get("token")

        if not token:
            return Response(
                {"error": "Google ID token is required"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        # Initialise lazily so a missing/invalid service account only breaks Google
        # sign-in instead of preventing the whole backend from starting.
        try:
            initialize_firebase()
        except Exception:
            logger.exception("Firebase initialisation failed")
            return Response(
                {"error": "Google sign-in is temporarily unavailable"},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )

        try:
            decoded_token = firebase_auth.verify_id_token(token)
        except Exception:
            logger.warning("Rejected invalid Google ID token", exc_info=True)
            return Response(
                {"error": "Invalid Google token"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            email = decoded_token.get("email")
            # Firebase also issues tokens for unverified emails (e.g. the email/password
            # provider). Trusting those would let anyone log into an existing account by
            # signing up in Firebase with the victim's address.
            if not decoded_token.get("email_verified", False):
                return Response(
                    {"error": "Google account email is not verified"},
                    status=status.HTTP_403_FORBIDDEN,
                )

            name = (decoded_token.get("name") or "").strip()
            name_parts = name.split()
            # User.first_name/last_name are max_length=30.
            first_name = (name_parts[0] if name_parts else "")[:30]
            last_name = (" ".join(name_parts[1:]) if len(name_parts) > 1 else "")[:30]

            if not email:
                return Response(
                    {"error": "Email not found in Google token"},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            # Match case-insensitively so "Foo@gmail.com" (password signup) and
            # "foo@gmail.com" (Google) are the same account, not two.
            user = User.objects.filter(email__iexact=email).order_by("id").first()
            created = False
            if user is None:
                user, created = User.objects.get_or_create(
                    email=email,
                    defaults={
                        "first_name": first_name,
                        "last_name": last_name,
                        "role": "student",
                    }
                )

            if not user.is_active:
                return Response(
                    {"error": "This account has been disabled"},
                    status=status.HTTP_403_FORBIDDEN,
                )

            if created:
                # Google-only accounts must not be usable with a password login.
                user.set_unusable_password()
                user.save(update_fields=["password"])

            # Backfill profile names for existing users if missing.
            if not created:
                updated = False
                if first_name and not user.first_name:
                    user.first_name = first_name
                    updated = True
                if last_name and not user.last_name:
                    user.last_name = last_name
                    updated = True
                if updated:
                    user.save(update_fields=["first_name", "last_name"])

            refresh = RefreshToken.for_user(user)

            return Response({
                "tokens": {
                    "access": str(refresh.access_token),
                    "refresh": str(refresh),
                },
                "user": {
                    "id": user.id,
                    "email": user.email,
                    "first_name": user.first_name,
                    "last_name": user.last_name,
                    "role": user.role,
                },
                "access": str(refresh.access_token),
                "refresh": str(refresh),
                "is_new_user": created
            })

        except Exception:
            logger.exception("Google authentication failed")
            return Response(
                {"error": "Google sign-in failed"},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
