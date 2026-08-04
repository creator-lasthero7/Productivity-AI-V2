import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import PixelThemeTransition from '../components/common/PixelThemeTransition.jsx';

const AppContext = createContext();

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

  // Initialize user & theme
  useEffect(() => {
    async function fetchData() {
      const savedUser = localStorage.getItem('prod_ai_user');
      const currentUser = savedUser ? JSON.parse(savedUser) : { name: 'Guest User', email: 'guest@productivity.ai' };
      setUser(currentUser);

      const savedTheme = localStorage.getItem('prod_ai_theme') || 'dark';
      setTheme(savedTheme);
      if (savedTheme === 'light') document.body.classList.add('light');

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
        console.log('Django API offline, running in standalone client mode');
      } finally {
        setLoading(false);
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

  const addToast = useCallback((toast) => {
    const newToast = {
      id: toast.id || `toast-${Date.now()}`,
      type: toast.type || 'INFO',
      title: toast.title || 'Notification',
      text: toast.text || '',
    };
    setToasts((prev) => [...prev, newToast]);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addNotification = useCallback((notif) => {
    setNotifications((prev) => [{
      id: `notif-${Date.now()}`,
      read: false,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      ...notif
    }, ...prev]);
  }, []);

  const clearNotifications = () => setNotifications([]);
  const markNotificationRead = (id) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const pixelTransitionRef = useRef(null);

  // Theme toggle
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

  // Auth actions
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

  // Task actions
  const addTask = async (taskData) => {
    const id = Date.now();
    const newTask = { id, done: false, subtasks: [], ...taskData, userEmail: user?.email };
    setTasks(prev => [newTask, ...prev]);
    addToast({ type: 'SUCCESS', title: 'Task Created', text: `"${newTask.title}" added!` });
    
    try {
      await apiFetch('/api/tasks', { method: 'POST', body: JSON.stringify(newTask) });
    } catch (e) { }
    return newTask;
  };

  const updateTask = async (id, updatedFields) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, ...updatedFields } : t));
    try {
      await apiFetch('/api/tasks', { method: 'PUT', body: JSON.stringify({ id, ...updatedFields }) });
    } catch (e) { }
  };

  const toggleTask = async (id) => {
    const task = tasks.find(t => t.id === id);
    if (!task) return;
    const newDone = !task.done;
    const updatedSubtasks = task.subtasks?.map(st => ({ ...st, done: newDone })) || [];
    setTasks(prev => prev.map(t => t.id === id ? { ...t, done: newDone, subtasks: updatedSubtasks } : t));
    
    if (newDone) {
      addToast({ type: 'SUCCESS', title: 'Task Completed', text: `Great job on "${task.title}"! 🎉` });
    }

    try {
      await apiFetch('/api/tasks', { method: 'PUT', body: JSON.stringify({ id, done: newDone, subtasks: updatedSubtasks }) });
    } catch (e) { }
  };

  const toggleSubtask = async (taskId, subtaskId) => {
    setTasks(prev => prev.map(t => {
      if (t.id !== taskId) return t;
      const updatedSubtasks = t.subtasks.map(st => st.id === subtaskId ? { ...st, done: !st.done } : st);
      const allDone = updatedSubtasks.length > 0 && updatedSubtasks.every(st => st.done);
      const newDone = allDone ? true : t.done;
      try {
        apiFetch('/api/tasks', { method: 'PUT', body: JSON.stringify({ id: taskId, subtasks: updatedSubtasks, done: newDone }) });
      } catch (e) { }
      return { ...t, subtasks: updatedSubtasks, done: newDone };
    }));
  };

  const deleteTask = async (id) => {
    setTasks(prev => prev.filter(t => t.id !== id));
    try {
      await apiFetch(`/api/tasks?id=${id}`, { method: 'DELETE' });
    } catch (e) { }
  };

  // Preference actions
  const updatePreference = (key, value) => {
    setPreferences(prev => {
      const updated = { ...prev, [key]: value };
      localStorage.setItem('prod_ai_preferences', JSON.stringify(updated));
      return updated;
    });
  };

  // Habit actions
  const addHabit = async (habitData) => {
    const newHabit = { id: Date.now(), streak: 0, completed: 0, history: [], ...habitData };
    setHabits(prev => [...prev, newHabit]);
    try {
      await apiFetch('/api/habits', { method: 'POST', body: JSON.stringify(newHabit) });
    } catch (e) { }
  };

  const toggleHabit = async (id) => {
    const today = new Date().toISOString().split('T')[0];
    setHabits(prev => prev.map(h => {
      if (h.id !== id) return h;
      const doneToday = h.history.includes(today);
      const newHistory = doneToday ? h.history.filter(d => d !== today) : [...h.history, today];
      const newStreak = doneToday ? Math.max(0, h.streak - 1) : h.streak + 1;
      return { ...h, history: newHistory, streak: newStreak, completed: newHistory.length };
    }));
  };

  // Goal actions
  const addGoal = async (goalData) => {
    const newGoal = { id: Date.now(), progress: 0, milestones: [], done: false, ...goalData };
    setGoals(prev => [...prev, newGoal]);
    try {
      await apiFetch('/api/goals', { method: 'POST', body: JSON.stringify(newGoal) });
    } catch (e) { }
  };

  const toggleMilestone = async (goalId, milestoneId) => {
    setGoals(prev => prev.map(g => {
      if (g.id !== goalId) return g;
      const updatedM = g.milestones.map(m => m.id === milestoneId ? { ...m, done: !m.done } : m);
      const doneCount = updatedM.filter(m => m.done).length;
      const progress = Math.round((doneCount / updatedM.length) * 100) || 0;
      return { ...g, milestones: updatedM, progress, done: progress === 100 };
    }));
  };

  // Event actions
  const addEvent = async (eventData) => {
    const newEvent = { id: Date.now(), ...eventData };
    setEvents(prev => [...prev, newEvent]);
    addToast({ type: 'SUCCESS', title: 'Meeting Scheduled', text: `"${newEvent.title}" on ${newEvent.date}` });
    try {
      await apiFetch('/api/events', { method: 'POST', body: JSON.stringify(newEvent) });
    } catch (e) { }
  };

  const toggleEvent = async (eventId) => {
    setEvents(prev => prev.map(e => e.id === eventId ? { ...e, done: !e.done } : e));
  };

  // Send Email Digest
  const sendEmailReport = async () => {
    try {
      const res = await apiFetch('/api/email/send-digest', { method: 'POST' });
      if (res.ok) {
        addToast({ type: 'SUCCESS', title: 'Report Dispatched', text: `Digest email sent to ${user?.email}` });
      }
    } catch (e) {
      addToast({ type: 'SUCCESS', title: 'Report Generated', text: `Digest summary compiled for ${user?.email}` });
    }
  };

  return (
    <AppContext.Provider
      value={{
        tasks, habits, goals, events, user, loading, theme, notifications, toasts, preferences,
        addTask, updateTask, toggleTask, toggleSubtask, deleteTask,
        addHabit, toggleHabit, addGoal, toggleMilestone, addEvent, toggleEvent,
        loginUser, logoutUser, toggleTheme, clearNotifications, markNotificationRead,
        addNotification, addToast, dismissToast, sendEmailReport, updatePreference
      }}
    >
      <PixelThemeTransition ref={pixelTransitionRef} />
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}
