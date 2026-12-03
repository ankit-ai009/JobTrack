from rest_framework import filters, generics, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenObtainPairView
from . import services
from .models import Application, Company, Note
from .serializers import (ApplicationSerializer, CompanySerializer, LoginSerializer,
                          NoteSerializer, RegisterSerializer, UserSerializer)


class OwnedViewSet(viewsets.ModelViewSet):
    """Every query is limited to the signed-in user's records."""
    def get_queryset(self):
        return super().get_queryset().filter(owner=self.request.user)

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)


class CompanyViewSet(OwnedViewSet):
    queryset = Company.objects.all()
    serializer_class = CompanySerializer
    filter_backends = [filters.SearchFilter]
    search_fields = ["name", "location"]


class ApplicationViewSet(OwnedViewSet):
    queryset = Application.objects.select_related("company")
    serializer_class = ApplicationSerializer
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ["role", "company__name"]
    ordering_fields = ["created_at", "applied_date", "status"]

    def get_queryset(self):
        qs, p = super().get_queryset(), self.request.query_params
        if p.get("status"):
            qs = qs.filter(status=p["status"])
        if p.get("company"):
            qs = qs.filter(company_id=p["company"])
        return qs

    @action(detail=False)
    def stats(self, request):
        return Response(services.status_counts(request.user))


class NoteViewSet(OwnedViewSet):
    queryset = Note.objects.all()
    serializer_class = NoteSerializer

    def get_queryset(self):
        qs = super().get_queryset()
        app = self.request.query_params.get("application")
        return qs.filter(application_id=app) if app else qs


class RegisterView(generics.CreateAPIView):
    permission_classes = [AllowAny]
    serializer_class = RegisterSerializer

    def create(self, request, *args, **kwargs):
        s = self.get_serializer(data=request.data)
        s.is_valid(raise_exception=True)
        user = s.save()
        refresh = RefreshToken.for_user(user)
        return Response({"access": str(refresh.access_token), "refresh": str(refresh),
                         "user": UserSerializer(user).data}, status=201)


class LoginView(TokenObtainPairView):
    serializer_class = LoginSerializer
