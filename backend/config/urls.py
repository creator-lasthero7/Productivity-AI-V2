from django.contrib import admin
from django.urls import path, include
from django.http import JsonResponse

def root_index(request):
    return JsonResponse({
        "status": "online",
        "name": "ProductivityAI Django REST API",
        "version": "2.0.0",
        "endpoints": {
            "tasks": "/api/tasks",
            "habits": "/api/habits",
            "goals": "/api/goals",
            "events": "/api/events",
            "auth": "/api/auth/login",
            "ai_chat": "/api/ai/chat",
            "admin": "/admin/"
        }
    })

urlpatterns = [
    path('', root_index, name='root_index'),
    path('admin/', admin.site.urls),
    path('api/', include('api.urls')),
]
