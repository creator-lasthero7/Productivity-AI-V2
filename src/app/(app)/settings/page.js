'use client';

import { useState, useEffect } from 'react';
import { useApp } from '@/context/AppContext';
import PageHeader from '@/components/layout/PageHeader';
import { compressImage } from '@/utils/imageCompressor';
import styles from './settings.module.css';

export default function SettingsPage() {
  const { user, loginUser, logoutUser, preferences, updatePreference } = useApp();
  const [profile, setProfile] = useState({
    name: 'Guest User',
    email: 'guest@productivity.ai',
    focusGoal: '4', // 4 hours
  });

  const [emailStatus, setEmailStatus] = useState({
    sending: false,
    message: '',
    type: '' // 'success' | 'error'
  });

  const [saved, setSaved] = useState(false);

  // Sync profile when context is loaded
  useEffect(() => {
    if (user) {
      setProfile((prev) => ({
        ...prev,
        name: user.name || 'Guest User',
        email: user.email || 'guest@productivity.ai',
        avatar: user.avatar || ''
      }));
    }
  }, [user]);

  const handleProfileChange = (e) => {
    setProfile({ ...profile, [e.target.name]: e.target.value });
  };

  const handleToggle = (key) => {
    updatePreference(key, !preferences[key]);
  };

  const handleSave = (e) => {
    e.preventDefault();
    loginUser(profile.email, profile.name);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleTestEmail = async () => {
    setEmailStatus({ sending: true, message: '', type: '' });
    try {
      const res = await fetch('/api/email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: profile.email, name: profile.name }),
      });
      const data = await res.json();
      if (res.ok) {
        setEmailStatus({
          sending: false,
          message: `⚡ Summary Digest sent! (${data.message})`,
          type: 'success'
        });
      } else {
        setEmailStatus({
          sending: false,
          message: `❌ Failed to send: ${data.error || 'Unknown error'}`,
          type: 'error'
        });
      }
    } catch (err) {
      setEmailStatus({
        sending: false,
        message: `❌ Failed to send. Please check server logs.`,
        type: 'error'
      });
    }
    // Auto clear status after 6 seconds
    setTimeout(() => setEmailStatus({ sending: false, message: '', type: '' }), 6000);
  };

  return (
    <>
      <PageHeader title="Settings" />

      <div className={`page-content ${styles.settingsPage}`}>
        <div className={styles.settingsGrid}>
          {/* Profile Card */}
          <div className={`glass-card ${styles.card} page-enter`}>
            <h3 className={styles.cardTitle}>User Profile</h3>
            <form onSubmit={handleSave} className={styles.form}>
              {/* Profile Photo Selection & File Upload */}
              <div className={styles.formGroup}>
                <label className={styles.label}>Profile Photo</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginTop: '6px' }}>
                  <div style={{
                    width: '64px',
                    height: '64px',
                    borderRadius: '50%',
                    background: 'var(--gradient-teal)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'hidden',
                    border: '2px solid var(--card-border)',
                    boxShadow: '0 4px 14px rgba(97, 97, 255, 0.25)',
                    fontSize: '1.5rem',
                    color: 'white',
                    fontWeight: 700
                  }}>
                    {profile.avatar ? (
                      <img src={profile.avatar} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      (profile.name || 'G').charAt(0).toUpperCase()
                    )}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <input
                      type="file"
                      accept="image/*"
                      id="profile-photo-upload"
                      style={{ display: 'none' }}
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          try {
                            const dataUrl = await compressImage(file, 200, 200, 0.75);
                            setProfile(prev => ({ ...prev, avatar: dataUrl }));
                            loginUser(profile.email, profile.name, dataUrl);
                          } catch (err) {
                            console.error('Image compression failed:', err);
                          }
                        }
                      }}
                    />
                    <label htmlFor="profile-photo-upload" className="btn btn-sm btn-secondary" style={{ cursor: 'pointer', textAlign: 'center' }}>
                      📷 Upload Photo
                    </label>
                    {profile.avatar && (
                      <button
                        type="button"
                        className="btn btn-sm btn-ghost"
                        style={{ color: '#ff3b5c', fontSize: '0.75rem', padding: 0 }}
                        onClick={() => {
                          setProfile(prev => ({ ...prev, avatar: '' }));
                          loginUser(profile.email, profile.name, '');
                        }}
                      >
                        Remove Photo
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label}>Display Name</label>
                <input
                  type="text"
                  name="name"
                  value={profile.name}
                  onChange={handleProfileChange}
                  className={styles.input}
                />
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label}>Email Address</label>
                <input
                  type="email"
                  name="email"
                  value={profile.email}
                  onChange={handleProfileChange}
                  className={styles.input}
                />
              </div>

              <button type="submit" className="btn btn-primary btn-sm align-self-start">
                {saved ? '✓ Profile Saved!' : 'Save Profile'}
              </button>
            </form>
          </div>

          {/* Preferences Card */}
          <div className={`glass-card ${styles.card} page-enter`} style={{ animationDelay: '100ms' }}>
            <h3 className={styles.cardTitle}>Dashboard & Notification Preferences</h3>
            <div className={styles.toggleList}>
              <div className={styles.toggleItem}>
                <div className={styles.toggleInfo}>
                  <div className={styles.toggleLabel}>Task Reminders</div>
                  <div className={styles.toggleSub}>Get alerted before tasks are due</div>
                </div>
                <button
                  type="button"
                  suppressHydrationWarning
                  className={`${styles.toggleSwitch} ${preferences.taskReminders !== false ? styles.toggleOn : ''}`}
                  onClick={() => handleToggle('taskReminders')}
                  aria-label="Toggle task reminders"
                />
              </div>

              <div className={styles.toggleItem}>
                <div className={styles.toggleInfo}>
                  <div className={styles.toggleLabel}>Sprint Metrics Widget</div>
                  <div className={styles.toggleSub}>Show or hide Focus Tracked & Sprint Metrics on Dashboard</div>
                </div>
                <button
                  type="button"
                  suppressHydrationWarning
                  className={`${styles.toggleSwitch} ${preferences.showSprintMetrics !== false ? styles.toggleOn : ''}`}
                  onClick={() => handleToggle('showSprintMetrics')}
                  aria-label="Toggle sprint metrics widget"
                />
              </div>

              <div className={styles.toggleItem}>
                <div className={styles.toggleInfo}>
                  <div className={styles.toggleLabel}>AI Voice Assistant Box</div>
                  <div className={styles.toggleSub}>Show or hide the Voice Input AI Assistant widget on Dashboard</div>
                </div>
                <button
                  type="button"
                  suppressHydrationWarning
                  className={`${styles.toggleSwitch} ${preferences.showVoiceAssistant !== false ? styles.toggleOn : ''}`}
                  onClick={() => handleToggle('showVoiceAssistant')}
                  aria-label="Toggle voice assistant box"
                />
              </div>

              <div className={styles.toggleItem}>
                <div className={styles.toggleInfo}>
                  <div className={styles.toggleLabel}>Quick Voice Commands Bar</div>
                  <div className={styles.toggleSub}>Show or hide the Quick Voice Commands row on Dashboard</div>
                </div>
                <button
                  type="button"
                  suppressHydrationWarning
                  className={`${styles.toggleSwitch} ${preferences.showFastCommands !== false ? styles.toggleOn : ''}`}
                  onClick={() => handleToggle('showFastCommands')}
                  aria-label="Toggle quick voice commands bar"
                />
              </div>

              <div className={styles.toggleItem}>
                <div className={styles.toggleInfo}>
                  <div className={styles.toggleLabel}>Current Efficiency Rate Widget</div>
                  <div className={styles.toggleSub}>Show or hide Current Efficiency Rate box on Dashboard</div>
                </div>
                <button
                  type="button"
                  suppressHydrationWarning
                  className={`${styles.toggleSwitch} ${preferences.showEfficiencyWidget !== false ? styles.toggleOn : ''}`}
                  onClick={() => handleToggle('showEfficiencyWidget')}
                  aria-label="Toggle efficiency rate widget"
                />
              </div>

              <div className={styles.toggleItem}>
                <div className={styles.toggleInfo}>
                  <div className={styles.toggleLabel}>AI Daily Insights</div>
                  <div className={styles.toggleSub}>Receive personalized daily analytics tips</div>
                </div>
                <button
                  type="button"
                  suppressHydrationWarning
                  className={`${styles.toggleSwitch} ${preferences.aiDailyTips !== false ? styles.toggleOn : ''}`}
                  onClick={() => handleToggle('aiDailyTips')}
                  aria-label="Toggle AI insights"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Email Alerts Integration Card */}
        <div className={`glass-card ${styles.card} page-enter`} style={{ animationDelay: '200ms', marginTop: 'var(--space-6)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-2)' }}>
            <h3 className={styles.cardTitle} style={{ margin: 0 }}>Email Alerts & Performance Digests ✉️</h3>
            <span style={{ fontSize: '0.75rem', fontWeight: 600, padding: '2px 10px', borderRadius: '12px', background: 'rgba(20, 184, 166, 0.15)', color: '#2dd4bf', border: '1px solid rgba(20, 184, 166, 0.3)' }}>
              🟢 Email Dispatch Active
            </span>
          </div>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: 'var(--space-4)', lineHeight: 1.5 }}>
            Automated performance summary digests and deadline alerts are enabled for <strong>{profile.email}</strong>. Trigger a live summary report dispatch below at any time.
          </p>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)', flexWrap: 'wrap' }}>
            <button 
              type="button" 
              suppressHydrationWarning
              onClick={handleTestEmail} 
              disabled={emailStatus.sending}
              className="btn btn-primary btn-sm"
              style={{ padding: 'var(--space-2) var(--space-4)' }}
            >
              {emailStatus.sending ? '🔄 Sending Digest...' : '📧 Send Summary Digest to Email'}
            </button>
            
            {emailStatus.message && (
              <span style={{ 
                fontSize: '0.85rem', 
                color: emailStatus.type === 'success' ? 'var(--accent-teal)' : 'var(--accent-rose)',
                fontWeight: '500'
              }}>
                {emailStatus.message}
              </span>
            )}
          </div>
        </div>

        {/* Logout Card */}
        <div className={`glass-card ${styles.card} page-enter`} style={{ animationDelay: '300ms', marginTop: 'var(--space-6)' }}>
          <h3 className={styles.cardTitle}>Account</h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: 'var(--space-4)', lineHeight: 1.5 }}>
            Signed in as <strong style={{ color: 'var(--text-primary)' }}>{user?.email || 'guest@productivity.ai'}</strong>
          </p>
          <button 
            type="button" 
            onClick={logoutUser}
            className={`btn ${styles.logoutBtn}`}
          >
            🚪 Sign Out
          </button>
        </div>

        {saved && (
          <div className={styles.toast}>
            ✨ Settings saved successfully!
          </div>
        )}
      </div>
    </>
  );
}
