'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import PixelThemeTransition from '@/components/common/PixelThemeTransition';

const AppContext = createContext();

const DEADLINE_CHECK_INTERVAL = 5 * 60 * 1000;

export function AppProvider({ children }) {
  const [tasks, setTasks] = useState([]);
  const [habits, setHabits] = useState([]);
  const [goals, setGoals] = useState([]);
  const [events, setEvents] = useState([]);
  const [user, setUser] = useState(null);
  const [theme, setTheme] = useState('dark');
  const [notifications, setNotifications] = useState([]);
  const [toasts, setToasts] = useState([]);
  const [preferences, setPreferences] = useState({
    taskReminders: true,
    showSprintMetrics: true,
    showVoiceAssistant: true,
    showFastCommands: true,
    showEfficiencyWidget: true,
    aiDailyTips: true,
    voiceConfirmations: true,
  });

  const [loading, setLoading] = useState(true);
  const [mounted, setMounted] = useState(false);

  const alertedTaskIds = useRef(new Set());

  useEffect(() => {
    async function fetchData() {
      const savedUser = localStorage.getItem('prod_ai_user');
      const currentUser = savedUser ? JSON.parse(savedUser) : { name: 'Guest User', email: 'guest@productivity.ai' };
      setUser(currentUser);

      const savedPrefs = localStorage.getItem('prod_ai_preferences');
      if (savedPrefs) {
        try { setPreferences(JSON.parse(savedPrefs)); } catch (e) { }
      }

      const headers = { 'x-user-email': currentUser.email };

      try {
        const [tasksRes, habitsRes, goalsRes, eventsRes] = await Promise.all([
          fetch('/api/tasks', { headers }),
          fetch('/api/habits', { headers }),
          fetch('/api/goals', { headers }),
          fetch('/api/events', { headers }),
        ]);

        if (tasksRes.ok) setTasks(await tasksRes.json());
        if (habitsRes.ok) setHabits(await habitsRes.json());
        if (goalsRes.ok) setGoals(await goalsRes.json());
        if (eventsRes.ok) setEvents(await eventsRes.json());
      } catch (err) {
        console.error('Failed to fetch backend data, falling back to local storage', err);
        const savedTasks = localStorage.getItem('prod_ai_tasks');
        const savedHabits = localStorage.getItem('prod_ai_habits');
        const savedGoals = localStorage.getItem('prod_ai_goals');
        const savedEvents = localStorage.getItem('prod_ai_events');

        if (savedTasks) setTasks(JSON.parse(savedTasks));
        if (savedHabits) setHabits(JSON.parse(savedHabits));
        if (savedGoals) setGoals(JSON.parse(savedGoals));
        if (savedEvents) setEvents(JSON.parse(savedEvents));
      } finally {
        const savedTheme = localStorage.getItem('prod_ai_theme');
        if (savedTheme) {
          setTheme(savedTheme);
          if (savedTheme === 'light') document.body.classList.add('light');
        } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
          setTheme('light');
          document.body.classList.add('light');
        }
        setLoading(false);
        setMounted(true);
      }
    }

    fetchData();
  }, []);

  const apiFetch = async (url, options = {}) => {
    const email = user?.email || 'guest@productivity.ai';
    const headers = {
      'Content-Type': 'application/json',
      'x-user-email': email,
      ...options.headers,
    };
    return fetch(url, { ...options, headers });
  };

  const addNotification = useCallback((notification) => {
    const newNotif = {
      ...notification,
      id: notification.id || `notif-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      read: false,
      time: notification.time || new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
    };
    setNotifications((prev) => [newNotif, ...prev]);
    return newNotif;
  }, []);

  const addToast = useCallback((toast) => {
    setToasts((prev) => [...prev, toast]);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const checkDeadlines = useCallback(async () => {
    if (!user?.email || tasks.length === 0 || !preferences.taskReminders) return;

    const now = new Date();
    const in24Hours = new Date(now.getTime() + 24 * 60 * 60 * 1000);

    const urgentTasks = tasks
      .map((task) => {
        let deadlineStr = task.dueDate;
        if (task.dueDate) {
          if (task.dueTime) {
            const timeParts = task.dueTime.match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
            if (timeParts) {
              let hours = parseInt(timeParts[1], 10);
              const mins = timeParts[2];
              const ampm = timeParts[3];
              if (ampm) {
                if (ampm.toUpperCase() === 'PM' && hours !== 12) hours += 12;
                if (ampm.toUpperCase() === 'AM' && hours === 12) hours = 0;
              }
              deadlineStr += `T${String(hours).padStart(2, '0')}:${mins}:00`;
            }
          } else {
            deadlineStr += 'T23:59:59';
          }
        }
        return { ...task, parsedDeadline: deadlineStr ? new Date(deadlineStr) : null };
      })
      .filter((task) => {
        if (task.done || !task.parsedDeadline) return false;
        if (alertedTaskIds.current.has(task.id)) return false;
        return task.parsedDeadline >= now && task.parsedDeadline <= in24Hours;
      })
      .sort((a, b) => {
        const priorities = { HIGH: 3, MEDIUM: 2, LOW: 1 };
        const weightA = priorities[a.priority] || 0;
        const weightB = priorities[b.priority] || 0;

        if (weightA !== weightB) {
          return weightB - weightA;
        }

        return a.parsedDeadline.getTime() - b.parsedDeadline.getTime();
      });

    if (urgentTasks.length === 0) return;

    try {
      const res = await fetch('/api/ai/deadline-check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userEmail: user.email,
          userName: user.name,
        }),
      });

      if (!res.ok) return;

      const data = await res.json();
      const alerts = data.alerts || [];

      if (alerts.length > 0) {
        alerts.forEach((alert) => {
          alertedTaskIds.current.add(alert.taskId);
        });

        alerts.forEach((alert) => {
          addNotification(alert);
        });

        alerts.slice(0, 3).forEach((alert, i) => {
          setTimeout(() => {
            addToast(alert);
          }, i * 600);
        });
      }
    } catch (err) {
      console.error('Deadline check failed:', err);
    }
  }, [user, tasks, preferences.taskReminders, addNotification, addToast]);

  useEffect(() => {
    if (!mounted || loading) return;

    const initialTimer = setTimeout(checkDeadlines, 3000);
    const interval = setInterval(checkDeadlines, DEADLINE_CHECK_INTERVAL);

    return () => {
      clearTimeout(initialTimer);
      clearInterval(interval);
    };
  }, [mounted, loading, checkDeadlines]);

  const addTask = async (task) => {
    try {
      const res = await apiFetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(task),
      });
      if (res.ok) {
        const newTask = await res.json();
        setTasks((prev) => [newTask, ...prev]);
        addToast({
          id: `toast-${Date.now()}`,
          type: 'SUCCESS',
          title: 'Task Created',
          text: `"${newTask.title}" has been added to your list.`,
        });
        return newTask;
      }
    } catch (err) {
      console.error(err);
    }
  };

  const updateTask = async (id, updatedFields) => {
    try {
      const res = await apiFetch('/api/tasks', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, ...updatedFields }),
      });
      if (res.ok) {
        const updatedFieldsFromServer = await res.json();
        setTasks((prev) =>
          prev.map((t) => (t.id === id ? { ...t, ...updatedFieldsFromServer } : t))
        );
      }
    } catch (err) {
      console.error(err);
    }
  };

  const toggleTask = async (id) => {
    const task = tasks.find((t) => t.id === id);
    if (!task) return;

    const newDone = !task.done;
    const updatedSubtasks = task.subtasks?.map(st => ({ ...st, done: newDone })) || [];

    await updateTask(id, { done: newDone, subtasks: updatedSubtasks });

    if (newDone) {
      let message = `Great job completing "${task.title}"!`;
      if (task.priority === 'HIGH') {
        message = `Incredible work crushing that high-priority task: "${task.title}"! 🚀`;
      } else if (task.priority === 'MEDIUM') {
        message = `Solid progress! "${task.title}" is done. Keep it up! 🎯`;
      }

      addToast({
        id: `toast-done-${Date.now()}`,
        type: 'SUCCESS',
        title: 'Task Completed',
        text: message,
      });
    }
  };

  const toggleSubtask = async (taskId, subtaskId) => {
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;

    const updatedSubtasks = task.subtasks.map((st) =>
      st.id === subtaskId ? { ...st, done: !st.done } : st
    );
    const allDone = updatedSubtasks.length > 0 && updatedSubtasks.every(st => st.done);

    await updateTask(taskId, {
      subtasks: updatedSubtasks,
      done: allDone ? true : task.done
    });
  };

  const deleteTask = async (id) => {
    try {
      const res = await apiFetch(`/api/tasks?id=${id}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setTasks((prev) => prev.filter((t) => t.id !== id));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const addHabit = async (habit) => {
    try {
      const res = await apiFetch('/api/habits', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(habit),
      });
      if (res.ok) {
        const newHabit = await res.json();
        setHabits((prev) => [...prev, newHabit]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const toggleHabit = async (id) => {
    const habit = habits.find((h) => h.id === id);
    if (!habit) return;

    const todayStr = new Date().toISOString().split('T')[0];
    const isCompletedToday = habit.history.includes(todayStr);
    let newHistory;
    let newStreak = habit.streak;
    let newCompleted = habit.completed;

    if (isCompletedToday) {
      newHistory = habit.history.filter((d) => d !== todayStr);
      newStreak = Math.max(0, habit.streak - 1);
      newCompleted = Math.max(0, habit.completed - 1);
    } else {
      newHistory = [...habit.history, todayStr];
      newStreak = habit.streak + 1;
      newCompleted = habit.completed + 1;
    }

    try {
      const res = await apiFetch('/api/habits', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id,
          history: newHistory,
          streak: newStreak,
          completed: newCompleted
        }),
      });
      if (res.ok) {
        const updatedFieldsFromServer = await res.json();
        setHabits((prev) =>
          prev.map((h) => (h.id === id ? { ...h, ...updatedFieldsFromServer } : h))
        );
      }
    } catch (err) {
      console.error(err);
    }
  };

  const addGoal = async (goal) => {
    try {
      const res = await apiFetch('/api/goals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(goal),
      });
      if (res.ok) {
        const newGoal = await res.json();
        setGoals((prev) => [...prev, newGoal]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const toggleMilestone = async (goalId, milestoneId) => {
    const goal = goals.find((g) => g.id === goalId);
    if (!goal) return;

    const updatedMilestones = goal.milestones.map((m) =>
      m.id === milestoneId ? { ...m, done: !m.done } : m
    );
    const doneCount = updatedMilestones.filter((m) => m.done).length;
    const newProgress = Math.round((doneCount / updatedMilestones.length) * 100) || 0;

    try {
      const res = await apiFetch('/api/goals', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: goalId,
          milestones: updatedMilestones,
          progress: newProgress,
          done: newProgress === 100
        }),
      });
      if (res.ok) {
        const updatedFieldsFromServer = await res.json();
        setGoals((prev) =>
          prev.map((g) => (g.id === goalId ? { ...g, ...updatedFieldsFromServer } : g))
        );
      }
    } catch (err) {
      console.error(err);
    }
  };

  const updateGoal = async (goalId, updates) => {
    setGoals((prev) =>
      prev.map((g) => {
        if (g.id === goalId) {
          return { ...g, ...updates };
        }
        return g;
      })
    );
    try {
      await apiFetch('/api/goals', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: goalId, ...updates }),
      });
    } catch (err) {
      console.error(err);
    }
  };

  const addEvent = async (event) => {
    try {
      const res = await apiFetch('/api/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(event),
      });
      if (res.ok) {
        const newEvent = await res.json();
        setEvents((prev) => [...prev, newEvent]);
        addToast({
          id: `toast-event-${Date.now()}`,
          type: 'SUCCESS',
          title: 'Meeting Scheduled',
        });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const toggleEvent = async (eventId) => {
    setEvents((prev) =>
      prev.map((e) => (e.id === eventId ? { ...e, done: !e.done } : e))
    );
  };

  const getAvatarKey = (email) => {
    if (!email) return 'prod_ai_avatar_guest';
    return `prod_ai_avatar_${email.toLowerCase().trim()}`;
  };

  const loginUser = (email, name, avatar) => {
    setUser((prev) => {
      const userEmail = email || prev?.email || 'guest@productivity.ai';
      const key = getAvatarKey(userEmail);
      const perUserAvatar = avatar !== undefined ? avatar : (localStorage.getItem(key) || '');
      const newUser = {
        name: name || prev?.name || 'Guest User',
        email: userEmail,
        avatar: perUserAvatar
      };
      if (perUserAvatar) {
        localStorage.setItem(key, perUserAvatar);
      } else {
        localStorage.removeItem(key);
      }
      localStorage.setItem('prod_ai_user', JSON.stringify(newUser));
      return newUser;
    });
  };

  const logoutUser = () => {
    if (user?.email && user?.avatar) {
      localStorage.setItem(getAvatarKey(user.email), user.avatar);
    }
    setUser(null);
    localStorage.removeItem('prod_ai_user');
    window.location.href = '/login';
  };

  const pixelTransitionRef = useRef(null);

  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    if (pixelTransitionRef.current) {
      pixelTransitionRef.current.startTransition(newTheme, () => {
        setTheme(newTheme);
        localStorage.setItem('prod_ai_theme', newTheme);
        if (newTheme === 'light') {
          document.body.classList.add('light');
        } else {
          document.body.classList.remove('light');
        }
      });
    } else {
      setTheme(newTheme);
      localStorage.setItem('prod_ai_theme', newTheme);
      if (newTheme === 'light') {
        document.body.classList.add('light');
      } else {
        document.body.classList.remove('light');
      }
    }
  };

  const clearNotifications = () => setNotifications([]);

  const markNotificationRead = (id) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const updatePreference = useCallback((key, value) => {
    setPreferences((prev) => {
      const updated = { ...prev, [key]: value };
      localStorage.setItem('prod_ai_preferences', JSON.stringify(updated));
      return updated;
    });
  }, []);

  return (
    <AppContext.Provider
      value={{
        tasks,
        habits,
        goals,
        events,
        user,
        loading,
        addTask,
        updateTask,
        toggleTask,
        toggleSubtask,
        deleteTask,
        addHabit,
        toggleHabit,
        addGoal,
        updateGoal,
        toggleMilestone,
        addEvent,
        toggleEvent,
        loginUser,
        logoutUser,
        theme,
        toggleTheme,
        notifications,
        clearNotifications,
        markNotificationRead,
        addNotification,
        toasts,
        dismissToast,
        preferences,
        updatePreference,
      }}
    >
      <PixelThemeTransition ref={pixelTransitionRef} />
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
