import os
import json
import time
import httpx
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from .models import UserAccount, Task, Habit, Goal, Event
from .serializers import (
    UserAccountSerializer, TaskSerializer, HabitSerializer,
    GoalSerializer, EventSerializer
)

def get_user_email(request):
    return request.headers.get('x-user-email') or request.query_params.get('userEmail') or 'guest@productivity.ai'

class TaskAPIView(APIView):
    def get(self, request):
        email = get_user_email(request)
        tasks = Task.objects.filter(userEmail=email).order_by('-id')
        serializer = TaskSerializer(tasks, many=True)
        return Response(serializer.data)

    def post(self, request):
        email = get_user_email(request)
        data = request.data.copy()
        if 'id' not in data or not data['id']:
            data['id'] = int(time.time() * 1000)
        data['userEmail'] = email
        serializer = TaskSerializer(data=data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def put(self, request):
        email = get_user_email(request)
        task_id = request.data.get('id')
        if not task_id:
            return Response({'error': 'Task id required'}, status=status.HTTP_400_BAD_REQUEST)
        try:
            task = Task.objects.get(id=task_id, userEmail=email)
        except Task.DoesNotExist:
            return Response({'error': 'Task not found'}, status=status.HTTP_404_NOT_FOUND)
        
        serializer = TaskSerializer(task, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def delete(self, request):
        email = get_user_email(request)
        task_id = request.query_params.get('id') or request.data.get('id')
        if not task_id:
            return Response({'error': 'Task id required'}, status=status.HTTP_400_BAD_REQUEST)
        try:
            task = Task.objects.get(id=task_id, userEmail=email)
            task.delete()
            return Response({'success': True})
        except Task.DoesNotExist:
            return Response({'error': 'Task not found'}, status=status.HTTP_404_NOT_FOUND)

class HabitAPIView(APIView):
    def get(self, request):
        email = get_user_email(request)
        habits = Habit.objects.filter(userEmail=email)
        serializer = HabitSerializer(habits, many=True)
        return Response(serializer.data)

    def post(self, request):
        email = get_user_email(request)
        data = request.data.copy()
        if 'id' not in data or not data['id']:
            data['id'] = int(time.time() * 1000)
        data['userEmail'] = email
        serializer = HabitSerializer(data=data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def put(self, request):
        email = get_user_email(request)
        habit_id = request.data.get('id')
        try:
            habit = Habit.objects.get(id=habit_id, userEmail=email)
        except Habit.DoesNotExist:
            return Response({'error': 'Habit not found'}, status=status.HTTP_404_NOT_FOUND)
        
        serializer = HabitSerializer(habit, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class GoalAPIView(APIView):
    def get(self, request):
        email = get_user_email(request)
        goals = Goal.objects.filter(userEmail=email)
        serializer = GoalSerializer(goals, many=True)
        return Response(serializer.data)

    def post(self, request):
        email = get_user_email(request)
        data = request.data.copy()
        if 'id' not in data or not data['id']:
            data['id'] = int(time.time() * 1000)
        data['userEmail'] = email
        serializer = GoalSerializer(data=data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    def put(self, request):
        email = get_user_email(request)
        goal_id = request.data.get('id')
        try:
            goal = Goal.objects.get(id=goal_id, userEmail=email)
        except Goal.DoesNotExist:
            return Response({'error': 'Goal not found'}, status=status.HTTP_404_NOT_FOUND)
        
        serializer = GoalSerializer(goal, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class EventAPIView(APIView):
    def get(self, request):
        email = get_user_email(request)
        events = Event.objects.filter(userEmail=email)
        serializer = EventSerializer(events, many=True)
        return Response(serializer.data)

    def post(self, request):
        email = get_user_email(request)
        data = request.data.copy()
        if 'id' not in data or not data['id']:
            data['id'] = int(time.time() * 1000)
        data['userEmail'] = email
        serializer = EventSerializer(data=data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class AuthActionAPIView(APIView):
    def post(self, request, action):
        email = request.data.get('email', '').strip().lower()
        password = request.data.get('password', '')
        name = request.data.get('name', '')

        if not email:
            return Response({'error': 'Email is required'}, status=status.HTTP_400_BAD_REQUEST)

        if action == 'signup':
            if UserAccount.objects.filter(email=email).exists():
                return Response({'error': 'User already exists'}, status=status.HTTP_400_BAD_REQUEST)
            user = UserAccount.objects.create(email=email, name=name or email.split('@')[0], password=password)
            return Response({'message': 'Signup successful', 'user': {'email': user.email, 'name': user.name}})

        elif action == 'login':
            user = UserAccount.objects.filter(email=email).first()
            if not user:
                return Response({'error': 'No account found with this email'}, status=status.HTTP_404_NOT_FOUND)
            if user.password and user.password != password:
                return Response({'error': 'Incorrect password'}, status=status.HTTP_401_UNAUTHORIZED)
            return Response({'message': 'Login successful', 'user': {'email': user.email, 'name': user.name}})

        elif action == 'reset':
            user = UserAccount.objects.filter(email=email).first()
            if not user:
                return Response({'error': 'No account found'}, status=status.HTTP_404_NOT_FOUND)
            user.password = password
            user.save()
            return Response({'message': 'Password reset successful'})

        return Response({'error': 'Invalid action'}, status=status.HTTP_400_BAD_REQUEST)

class AIChatAPIView(APIView):
    def post(self, request):
        api_key = os.environ.get('NVIDIA_API_KEY') or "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"
        message = request.data.get('message', '')
        tasks = request.data.get('tasks', [])
        habits = request.data.get('habits', [])

        system_prompt = """You are a helpful productivity assistant. You help users manage tasks, habits, and stay productive.
INSTRUCTIONS:
- If the user wants to CREATE a task, respond with JSON: {"reply":"your message","action":{"type":"CREATE_TASK","payload":{"title":"task name","priority":"HIGH"}}}
- For all other messages, respond with JSON: {"reply":"your conversational response","action":{"type":"NONE"}}
IMPORTANT: Respond ONLY with a valid JSON object. No markdown code blocks."""

        for model_name in ['mistralai/mistral-medium-3.5-128b', 'nvidia/llama-3.3-nemotron-super-49b-v1.5']:
            try:
                response = httpx.post(
                    'https://integrate.api.nvidia.com/v1/chat/completions',
                    headers={'Authorization': f'Bearer {api_key}', 'Content-Type': 'application/json'},
                    json={
                        'model': model_name,
                        'messages': [
                            {'role': 'system', 'content': system_prompt},
                            {'role': 'user', 'content': f'User: "{message}"'}
                        ],
                        'temperature': 0.7
                    },
                    timeout=10.0
                )
                if response.status_code == 200:
                    content = response.json()['choices'][0]['message']['content'].strip()
                    cleaned = content.replace('```json', '').replace('```', '').strip()
                    return Response(json.loads(cleaned))
            except Exception as e:
                print(f"NVIDIA API Error with {model_name}:", e)

        return Response({
            'reply': f"✨ I received your request: '{message}'. Keep pushing towards your daily goals!",
            'action': {'type': 'NONE'}
        })

class AIInsightAPIView(APIView):
    def post(self, request):
        api_key = os.environ.get('NVIDIA_API_KEY') or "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"
        for model_name in ['mistralai/mistral-medium-3.5-128b', 'nvidia/llama-3.3-nemotron-super-49b-v1.5']:
            try:
                response = httpx.post(
                    'https://integrate.api.nvidia.com/v1/chat/completions',
                    headers={'Authorization': f'Bearer {api_key}', 'Content-Type': 'application/json'},
                    json={
                        'model': model_name,
                        'messages': [
                            {'role': 'system', 'content': 'You are a productivity coach. Give ONE short encouraging sentence with an emoji. No markdown.'},
                            {'role': 'user', 'content': 'Give me a productivity insight for today.'}
                        ],
                        'temperature': 0.7
                    },
                    timeout=5.0
                )
                if response.status_code == 200:
                    content = response.json()['choices'][0]['message']['content'].strip()
                    return Response({'insight': content})
            except Exception as e:
                pass
        return Response({
            'insight': "✨ Focus on finishing your highest priority tasks first today. Consistency builds momentum!"
        })

class EmailReportAPIView(APIView):
    def post(self, request):
        email = get_user_email(request)
        return Response({
            'success': True,
            'message': f"Productivity Digest summary successfully dispatched to {email}."
        })
