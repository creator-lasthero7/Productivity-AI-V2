from django.apps import AppConfig
from django.db.models.signals import post_migrate

def create_initial_seed_data(sender, **kwargs):
    from .models import Task, Habit, Goal, Event, UserAccount
    
    if UserAccount.objects.count() == 0:
        UserAccount.objects.create(email="alex.dev@productivity.ai", name="Alex Dev", password="password123")
        UserAccount.objects.create(email="guest@productivity.ai", name="Guest User", password="password123")

    if Task.objects.count() == 0:
        Task.objects.create(
            id=1782714200001,
            title="Release version 1.0.0 MVP",
            category="Work",
            priority="HIGH",
            marker={"type": "EMOJI", "value": "🚀"},
            dueDate="2026-06-29",
            dueTime="15:00",
            subtasks=[{"id": 2001, "title": "Merge feature branches", "done": True}],
            userEmail="alex.dev@productivity.ai",
            done=False
        )
        Task.objects.create(
            id=1782714200002,
            title="Refactor database integration layer",
            category="Work",
            priority="MEDIUM",
            marker={"type": "COLOR", "value": "#a78bfa"},
            dueDate="2026-06-29",
            dueTime="18:30",
            subtasks=[],
            userEmail="alex.dev@productivity.ai",
            done=True
        )

    if Habit.objects.count() == 0:
        Habit.objects.create(
            id=1782714210001,
            name="Solve LeetCode Daily Challenge",
            emoji="👨‍💻",
            target=7,
            completed=5,
            streak=12,
            history=["2026-06-25", "2026-06-26", "2026-06-27"],
            userEmail="alex.dev@productivity.ai"
        )

    if Goal.objects.count() == 0:
        Goal.objects.create(
            id=1782714220001,
            title="Build SaaS Product MVP",
            emoji="🚀",
            category="Career",
            progress=66,
            milestones=[{"id": 1, "title": "Set up DB & API", "done": True}],
            done=False,
            userEmail="alex.dev@productivity.ai"
        )

class ApiConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'api'

    def ready(self):
        post_migrate.connect(create_initial_seed_data, sender=self)
