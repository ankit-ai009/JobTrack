from django.urls import include, path
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView
from .views import ApplicationViewSet, CompanyViewSet, LoginView, NoteViewSet, RegisterView

router = DefaultRouter()
router.register("companies", CompanyViewSet, "company")
router.register("applications", ApplicationViewSet, "application")
router.register("notes", NoteViewSet, "note")

urlpatterns = [
    path("auth/register/", RegisterView.as_view()),
    path("auth/login/", LoginView.as_view()),
    path("auth/refresh/", TokenRefreshView.as_view()),
    path("", include(router.urls)),
]
