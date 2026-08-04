import React from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Sidebar from './components/layout/Sidebar.jsx';
import ToastNotification from './components/layout/ToastNotification.jsx';
import { useApp } from './context/AppContext.jsx';

import DashboardPage from './pages/DashboardPage.jsx';
import TasksPage from './pages/TasksPage.jsx';
import CalendarPage from './pages/CalendarPage.jsx';
import AIPage from './pages/AIPage.jsx';
import GoalsPage from './pages/GoalsPage.jsx';
import HabitsPage from './pages/HabitsPage.jsx';
import AnalyticsPage from './pages/AnalyticsPage.jsx';
import SettingsPage from './pages/SettingsPage.jsx';
import LoginPage from './pages/LoginPage.jsx';

export default function App() {
  const { toasts, dismissToast } = useApp();
  const location = useLocation();
  const isAuthPage = location.pathname === '/login';

  return (
    <div className="app-shell">
      {!isAuthPage && <Sidebar />}
      <main className={!isAuthPage ? 'main-content' : 'w-full'}>
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/tasks" element={<TasksPage />} />
          <Route path="/calendar" element={<CalendarPage />} />
          <Route path="/ai" element={<AIPage />} />
          <Route path="/goals" element={<GoalsPage />} />
          <Route path="/habits" element={<HabitsPage />} />
          <Route path="/analytics" element={<AnalyticsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </main>
      <ToastNotification toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
