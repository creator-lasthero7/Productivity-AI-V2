from django.urls import path
from .views import (
    TaskAPIView, HabitAPIView, GoalAPIView, EventAPIView,
    AuthActionAPIView, AIChatAPIView, AIInsightAPIView, EmailReportAPIView
)

urlpatterns = [
    path('tasks', TaskAPIView.as_view(), name='tasks'),
    path('habits', HabitAPIView.as_view(), name='habits'),
    path('goals', GoalAPIView.as_view(), name='goals'),
    path('events', EventAPIView.as_view(), name='events'),
    path('auth/<str:action>', AuthActionAPIView.as_view(), name='auth_action'),
    path('ai/chat', AIChatAPIView.as_view(), name='ai_chat'),
    path('ai/insight', AIInsightAPIView.as_view(), name='ai_insight'),
    path('email/send-digest', EmailReportAPIView.as_view(), name='email_digest'),
]
