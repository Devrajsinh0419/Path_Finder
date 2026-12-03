import json

from rest_framework import serializers
from .models import ProctoringEvent, SemesterResult, StudentProfile

# Client-supplied JSON is stored as-is; cap it so one account can't fill the database
# with ~2.5 MB blobs per request. Real payloads are a few hundred bytes.
MAX_CLIENT_JSON_BYTES = 4096


def _check_json_size(value, field_name):
    if len(json.dumps(value, default=str)) > MAX_CLIENT_JSON_BYTES:
        raise serializers.ValidationError(
            f"{field_name} is too large (max {MAX_CLIENT_JSON_BYTES} bytes)."
        )


class StudentProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = StudentProfile
        fields = '__all__'
        read_only_fields = ('user',)

    def validate(self, attrs):
        return attrs

    def validate_assessment_domain_scores(self, value):
        if value is None:
            return {}
        if not isinstance(value, dict):
            raise serializers.ValidationError("assessment_domain_scores must be an object.")
        _check_json_size(value, "assessment_domain_scores")
        return value


class SemesterResultSerializer(serializers.ModelSerializer):
    marks = serializers.FloatField(min_value=0, max_value=100)

    class Meta:
        model = SemesterResult
        fields = '__all__'
        read_only_fields = ('student',)

    def validate(self, attrs):
        # unique_together includes the read-only `student`, so DRF can't check it;
        # without this a duplicate becomes an IntegrityError (500).
        request = self.context.get("request")
        if request is not None and self.instance is None:
            if SemesterResult.objects.filter(
                student=request.user,
                semester=attrs.get("semester"),
                subject=attrs.get("subject"),
            ).exists():
                raise serializers.ValidationError(
                    "A result for this subject and semester already exists."
                )
        return attrs


class ManualSubjectMarksSerializer(serializers.Serializer):
    subject = serializers.CharField(max_length=100)
    marks = serializers.FloatField(min_value=0, max_value=100)
    grade = serializers.CharField(max_length=5, required=False, allow_blank=True, default="")


class ManualMarksSerializer(serializers.Serializer):
    semester = serializers.IntegerField(min_value=1, max_value=6)
    subjects = ManualSubjectMarksSerializer(many=True, allow_empty=False, max_length=50)

    def validate_subjects(self, value):
        names = [item["subject"] for item in value]
        if len(names) != len(set(names)):
            raise serializers.ValidationError("Each subject can only be entered once per semester.")
        return value


class ProctoringEventSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProctoringEvent
        fields = "__all__"
        read_only_fields = (
            "id",
            "user",
            "server_timestamp",
            "ip_address",
            "user_agent",
            "suspicious_reasons",
        )

    def validate_metadata(self, value):
        if value is None:
            return {}
        if not isinstance(value, dict):
            raise serializers.ValidationError("metadata must be an object.")
        _check_json_size(value, "metadata")
        return value
