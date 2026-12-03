from django.contrib import admin
from django.http import JsonResponse
from django.urls import include, path

urlpatterns = [
    path("", lambda r: JsonResponse({"service": "JobTrack API", "base": "/api/",
        "endpoints": ["POST /api/auth/register/", "POST /api/auth/login/", "POST /api/auth/refresh/",
                      "/api/companies/", "/api/applications/ (?status=&company=&search=&ordering=)",
                      "/api/applications/stats/", "/api/notes/ (?application=)"]})),
    path("health", lambda r: JsonResponse({"ok": True})),
    path("admin/", admin.site.urls),
    path("api/", include("tracker.urls")),
]
