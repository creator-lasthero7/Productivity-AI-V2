import React, { useState } from 'react';
import PageHeader from '../components/layout/PageHeader.jsx';
import TaskModal from '../components/dashboard/TaskModal.jsx';
import EventModal from '../components/dashboard/EventModal.jsx';
import { useApp } from '../context/AppContext.jsx';

export default function DashboardPage() {
  const { tasks, habits, goals, events, user, toggleTask } = useApp();
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [eventModalOpen, setEventModalOpen] = useState(false);

  const pendingTasks = tasks.filter(t => !t.done);
  const completedTasksCount = tasks.filter(t => t.done).length;
  const activeHabitsCount = habits.length;

  return (
    <div className="page-content page-enter">
      <PageHeader
        title={`Welcome back, ${user?.name || 'User'} 👋`}
        actions={
          <>
            <button className="btn btn-secondary" onClick={() => setEventModalOpen(true)}>
              📅 Schedule Meeting
            </button>
            <button className="btn btn-primary" onClick={() => setTaskModalOpen(true)}>
              + Add Task
            </button>
          </>
        }
      />

      {/* AI Daily Insight Banner */}
      <div className="glass-card" style={{ background: 'var(--gradient-card-glow-warm)', marginBottom: 'var(--space-6)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', marginBottom: 'var(--space-2)' }}>
          <span style={{ fontSize: '1.25rem' }}>✨</span>
          <h3 style={{ fontSize: '1.1rem', color: 'var(--text-primary)' }}>AI Daily Insight</h3>
        </div>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
          You have completed <strong>{completedTasksCount} tasks</strong> so far! Keep up the momentum by tackling your highest priority items first.
        </p>
      </div>

      {/* Metrics Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 'var(--space-4)', marginBottom: 'var(--space-8)' }}>
        <div className="glass-card">
          <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Active Tasks</div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--accent-orange)', margin: '4px 0' }}>{pendingTasks.length}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>{completedTasksCount} completed</div>
        </div>

        <div className="glass-card">
          <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Active Habits</div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--accent-teal)', margin: '4px 0' }}>{activeHabitsCount}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>Daily streaks active</div>
        </div>

        <div className="glass-card">
          <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Goals Progress</div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--accent-purple)', margin: '4px 0' }}>{goals.length}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>Tracked milestones</div>
        </div>

        <div className="glass-card">
          <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Scheduled Events</div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--accent-amber)', margin: '4px 0' }}>{events.length}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>Upcoming meetings</div>
        </div>
      </div>

      {/* Main Dashboard Columns */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 'var(--space-6)' }}>
        {/* Urgent Tasks */}
        <div className="glass-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-4)' }}>
            <h3>Urgent Tasks</h3>
            <span style={{ fontSize: '0.8rem', color: 'var(--accent-orange)' }}>{pendingTasks.length} Pending</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            {pendingTasks.length === 0 ? (
              <div style={{ textAlign: 'center', padding: 'var(--space-8) 0', color: 'var(--text-tertiary)' }}>
                🎉 All tasks completed! Great work!
              </div>
            ) : (
              pendingTasks.slice(0, 5).map((t) => (
                <div
                  key={t.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: 'var(--space-3) var(--space-4)',
                    background: 'var(--glass-panel-inner)',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--glass-border)'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                    <input
                      type="checkbox"
                      checked={t.done}
                      onChange={() => toggleTask(t.id)}
                      style={{ width: '18px', height: '18px', cursor: 'pointer', accentColor: 'var(--accent-orange)' }}
                    />
                    <span>{t.marker?.value || '📝'}</span>
                    <span style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{t.title}</span>
                  </div>
                  <span className={`badge ${t.priority === 'HIGH' ? 'badge-rose' : 'badge-amber'}`}>
                    {t.priority}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Today's Schedule */}
        <div className="glass-card">
          <h3 style={{ marginBottom: 'var(--space-4)' }}>Today's Schedule</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            {events.length === 0 ? (
              <div style={{ textAlign: 'center', padding: 'var(--space-6) 0', color: 'var(--text-tertiary)' }}>
                No events scheduled for today.
              </div>
            ) : (
              events.slice(0, 4).map((ev) => (
                <div key={ev.id} style={{ padding: 'var(--space-3)', background: 'rgba(255,255,255,0.03)', borderRadius: 'var(--radius-md)', borderLeft: '3px solid var(--accent-amber)' }}>
                  <div style={{ fontWeight: 600, fontSize: '0.875rem', color: 'var(--text-primary)' }}>{ev.title}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>⏰ {ev.time} ({ev.date})</div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <TaskModal isOpen={taskModalOpen} onClose={() => setTaskModalOpen(false)} />
      <EventModal isOpen={eventModalOpen} onClose={() => setEventModalOpen(false)} />
    </div>
  );
}
