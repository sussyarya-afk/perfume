import os
from django.contrib import admin
from django.urls import include, path
from django.conf import settings
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response


@api_view(["GET"])
@permission_classes([AllowAny])
def health_view(request):
    razorpay_live_test = bool(settings.RAZORPAY_KEY_ID and settings.RAZORPAY_KEY_SECRET)
    return Response(
        {
            "status": "ok",
            "service": "nextora-parfums-api",
            "database_backend": settings.ACTIVE_DB_BACKEND,
            "razorpay_mode": "razorpay_test_keys" if razorpay_live_test else "simulated_test_mode",
            "instagram_handle": os.getenv("INSTAGRAM_HANDLE", "nextoraparfums"),
        }
    )


urlpatterns = [
    path("django-admin/", admin.site.urls),
    path("api/health/", health_view, name="api-health"),
    path("api/auth/", include("apps.accounts.urls")),
    path("api/", include("apps.catalog.urls")),
    path("api/", include("apps.orders.urls")),
]

