from rest_framework import serializers
from rest_framework.validators import UniqueValidator
from django.contrib.auth.password_validation import validate_password
from .models import User
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from .models import UserProfile


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(
        write_only=True,
        min_length=8,
        validators=[validate_password]
    )
    password2 = serializers.CharField(write_only=True, label='Confirm Password')
    # Declaring the field explicitly drops the model's automatic UniqueValidator, so
    # re-add it; otherwise a duplicate email reaches the DB and becomes a 500.
    email = serializers.EmailField(
        required=True,
        validators=[UniqueValidator(
            queryset=User.objects.all(),
            lookup='iexact',
            message='An account with this email already exists.',
        )],
    )
    first_name = serializers.CharField(required=True, max_length=30)
    last_name = serializers.CharField(required=True, max_length=30)
    # Role is never taken from the client: self-registration always creates a student.
    # (Accepting "admin" here let anyone sign up as an admin.)
    role = serializers.CharField(read_only=True)

    class Meta:
        model = User
        fields = ('email', 'password', 'password2', 'first_name', 'last_name', 'role')
        extra_kwargs = {
            'email': {'required': True},
            'first_name': {'required': True},
            'last_name': {'required': True},
        }
    
    def validate(self, attrs):
        if attrs['password'] != attrs['password2']:
            raise serializers.ValidationError({"password": "Password fields didn't match."})
        return attrs

    def create(self, validated_data):
        validated_data.pop('password2') 
        user = User.objects.create_user(
            email=validated_data['email'],
            password=validated_data['password'],
            first_name=validated_data['first_name'],
            last_name=validated_data['last_name'],
            role='student',
        )
        return user


class MyTokenObtainPairSerializer(TokenObtainPairSerializer):
    username_field = 'email'

    def validate(self, attrs):
        # The default validation mechanism of `TokenObtainPairSerializer`
        # uses the `authenticate` method of Django's auth framework.
        # By setting `username_field = 'email'`, the `authenticate` method
        # will use the email for authentication.
        data = super().validate(attrs)

        # Add custom claims to the response
        data.update({'email': self.user.email})
        data.update({'role': self.user.role})
        data.update({'first_name': self.user.first_name})
        data.update({'last_name': self.user.last_name})

        return data


class ProfileCompletionSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserProfile
        fields = [
            "full_name",
            "enrollment_no",
            "college_name",
            "current_semester",
        ]

    def to_internal_value(self, data):
        # enrollment_no is unique but optional: store a blank one as NULL, otherwise
        # the first user to leave it blank blocks everyone else from doing the same.
        value = data.get("enrollment_no") if hasattr(data, "get") else None
        if isinstance(value, str) and not value.strip():
            data = data.copy()
            data["enrollment_no"] = None
        return super().to_internal_value(data)

    def update(self, instance, validated_data):
        for attr, value in validated_data.items():
            setattr(instance, attr, value)

        instance.is_completed = True
        instance.save()
        return instance
