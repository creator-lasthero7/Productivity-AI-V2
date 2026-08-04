from django.db import models

class UserAccount(models.Model):
    email = models.EmailField(primary_key=True)
    name = models.CharField(max_length=150)
    password = models.CharField(max_length=255, blank=True, null=True)
    firebase_uid = models.CharField(max_length=255, blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.name} ({self.email})"

class Task(models.Model):
    id = models.BigIntegerField(primary_key=True)
    title = models.CharField(max_length=255)
    category = models.CharField(max_length=50, default='Work')
    priority = models.CharField(max_length=20, default='MEDIUM')
    marker = models.JSONField(default=dict)
    dueDate = models.CharField(max_length=20, blank=True, null=True)
    dueTime = models.CharField(max_length=20, blank=True, null=True)
    subtasks = models.JSONField(default=list)
    done = models.BooleanField(default=False)
    userEmail = models.EmailField(db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"[{self.priority}] {self.title} - {self.userEmail}"

class Habit(models.Model):
    id = models.BigIntegerField(primary_key=True)
    name = models.CharField(max_length=255)
    emoji = models.CharField(max_length=10, default='🔥')
    target = models.IntegerField(default=7)
    completed = models.IntegerField(default=0)
    streak = models.IntegerField(default=0)
    history = models.JSONField(default=list)
    userEmail = models.EmailField(db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.emoji} {self.name} (Streak: {self.streak})"

class Goal(models.Model):
    id = models.BigIntegerField(primary_key=True)
    title = models.CharField(max_length=255)
    emoji = models.CharField(max_length=10, default='🎯')
    category = models.CharField(max_length=50, default='Career')
    progress = models.IntegerField(default=0)
    milestones = models.JSONField(default=list)
    done = models.BooleanField(default=False)
    userEmail = models.EmailField(db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.emoji} {self.title} ({self.progress}%)"

class Event(models.Model):
    id = models.BigIntegerField(primary_key=True)
    title = models.CharField(max_length=255)
    date = models.CharField(max_length=20)
    time = models.CharField(max_length=20)
    type = models.CharField(max_length=50, default='meeting')
    userEmail = models.EmailField(db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.title} @ {self.date} {self.time}"
