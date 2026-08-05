import React from 'react';
import PageHeader from '../components/layout/PageHeader.jsx';
import ThemeToggle from '../components/layout/ThemeToggle.jsx';
import { useApp } from '../context/AppContext.jsx';
import { compressImage, safeSetItem } from '../utils/imageCompressor.js';

export default function SettingsPage() {
  const { preferences, user, theme, sendEmailReport, updatePreference } = useApp();

  return (
    <div className="page-content page-enter">
      <PageHeader title="Settings & Preferences ⚙️" />

      {/* Account Settings */}
      <div className="glass-card" style={{ marginBottom: 'var(--space-6)' }}>
        <h3 style={{ marginBottom: 'var(--space-4)' }}>User Profile</h3>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
          <div style={{
            width: '60px',
            height: '60px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #6161ff, #9b51e0)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
            border: '2px solid var(--card-border)',
            fontSize: '1.4rem',
            color: 'white',
            fontWeight: 700
          }}>
            {user?.avatar ? (
              <img src={user.avatar} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              (user?.name || 'US').slice(0, 2).toUpperCase()
            )}
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--text-primary)' }}>{user?.name || 'Guest User'}</div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '6px' }}>{user?.email || 'guest@productivity.ai'}</div>
            <input
              type="file"
              accept="image/*"
              id="vite-profile-photo-upload"
              style={{ display: 'none' }}
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (file) {
                  try {
                    const dataUrl = await compressImage(file, 200, 200, 0.75);
                    const updated = { ...user, avatar: dataUrl };
                    safeSetItem('prod_ai_user', updated);
                    window.location.reload();
                  } catch (err) {
                    console.error('Image compression failed:', err);
                  }
                }
              }}
            />
            <label htmlFor="vite-profile-photo-upload" className="btn btn-sm btn-secondary" style={{ cursor: 'pointer', fontSize: '0.75rem', padding: '4px 10px' }}>
              📷 Change Profile Photo
            </label>
          </div>
        </div>
      </div>

      {/* Theme & Display */}
      <div className="glass-card" style={{ marginBottom: 'var(--space-6)' }}>
        <h3 style={{ marginBottom: 'var(--space-4)' }}>Appearance & Theme</h3>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>Theme Mode</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Currently set to {theme.toUpperCase()} mode</div>
          </div>
          <ThemeToggle />
        </div>
      </div>

      {/* Preferences Toggles */}
      <div className="glass-card" style={{ marginBottom: 'var(--space-6)' }}>
        <h3 style={{ marginBottom: 'var(--space-4)' }}>Notification Preferences</h3>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>Task Deadline Reminders</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Receive alerts for approaching task deadlines</div>
            </div>
            <input
              type="checkbox"
              checked={preferences?.taskReminders ?? true}
              onChange={(e) => updatePreference('taskReminders', e.target.checked)}
              style={{ width: '20px', height: '20px', accentColor: 'var(--accent-orange)' }}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>Habit Streak Alerts</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Daily reminders to complete habit check-ins</div>
            </div>
            <input
              type="checkbox"
              checked={preferences?.habitAlerts ?? true}
              onChange={(e) => updatePreference('habitAlerts', e.target.checked)}
              style={{ width: '20px', height: '20px', accentColor: 'var(--accent-orange)' }}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>AI Daily Digest Tips</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Automated AI productivity coaching tips</div>
            </div>
            <input
              type="checkbox"
              checked={preferences?.aiDailyTips ?? true}
              onChange={(e) => updatePreference('aiDailyTips', e.target.checked)}
              style={{ width: '20px', height: '20px', accentColor: 'var(--accent-orange)' }}
            />
          </div>
        </div>
      </div>

      {/* Email Report Section */}
      <div className="glass-card">
        <h3 style={{ marginBottom: 'var(--space-4)' }}>Email Progress Report</h3>
        <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: 'var(--space-4)' }}>
          Send a detailed summary of your completed tasks, goals, and habit streaks directly to <strong>{user?.email}</strong>.
        </p>
        <button className="btn btn-primary" onClick={sendEmailReport}>
          ✉️ Send Summary Report Now
        </button>
      </div>
    </div>
  );
}
