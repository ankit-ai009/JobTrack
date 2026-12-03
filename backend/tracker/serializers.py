from django.contrib.auth.models import User
from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from .models import Application, Company, Note


class OwnedFKMixin:
    """Stops a user from linking records that belong to someone else."""
    def _mine(self, obj):
        if obj.owner_id != self.context["request"].user.id:
            raise serializers.ValidationError("Not found.")
        return obj


class CompanySerializer(serializers.ModelSerializer):
    application_count = serializers.IntegerField(source="applications.count", read_only=True)

    class Meta:
        model = Company
        fields = ["id", "name", "website", "location", "application_count", "created_at"]

    def validate_name(self, value):
        value = value.strip()
        dupes = Company.objects.filter(owner=self.context["request"].user, name__iexact=value)
        if self.instance:
            dupes = dupes.exclude(pk=self.instance.pk)
        if dupes.exists():
            raise serializers.ValidationError("You already added this company.")
        return value


class ApplicationSerializer(OwnedFKMixin, serializers.ModelSerializer):
    company_name = serializers.CharField(source="company.name", read_only=True)

    class Meta:
        model = Application
        fields = ["id", "company", "company_name", "role", "status", "applied_date", "salary",
                  "job_url", "created_at", "updated_at"]
        read_only_fields = ["created_at", "updated_at"]

    def validate_company(self, value):
        return self._mine(value)


class NoteSerializer(OwnedFKMixin, serializers.ModelSerializer):
    class Meta:
        model = Note
        fields = ["id", "application", "text", "created_at"]
        read_only_fields = ["created_at"]

    def validate_application(self, value):
        return self._mine(value)


class UserSerializer(serializers.ModelSerializer):
    name = serializers.CharField(source="first_name")

    class Meta:
        model = User
        fields = ["id", "name", "email"]


class RegisterSerializer(serializers.Serializer):
    name = serializers.CharField(max_length=80)
    email = serializers.EmailField()
    password = serializers.CharField(min_length=6, write_only=True)

    def validate_email(self, value):
        value = value.lower()
        if User.objects.filter(username=value).exists():
            raise serializers.ValidationError("That email is already registered.")
        return value

    def create(self, data):
        return User.objects.create_user(username=data["email"], email=data["email"],
                                        password=data["password"], first_name=data["name"])


class LoginSerializer(TokenObtainPairSerializer):
    def validate(self, attrs):
        data = super().validate(attrs)
        
class LoginSerializer(TokenObtainPairSerializer):
    def validate(self, attrs):
        data = super().validate(attrs)
        data["user"] = UserSerializer(self.user).data
        return data

