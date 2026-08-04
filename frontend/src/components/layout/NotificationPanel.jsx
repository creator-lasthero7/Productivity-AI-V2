import React from 'react';

export default function NotificationPanel({ isOpen, onClose, notifications = [], onClearAll, onMarkRead }) {
  if (!isOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0, 0, 0, 0.4)',
        backdropFilter: 'blur(8px)',
        zIndex: 999,
        display: 'flex',
        justifyContent: 'flex-end',
      }}
      onClick={onClose}
    >
      <div
        className="glass-card"
        style={{
          width: '90%',
          maxWidth: '400px',
          height: '100vh',
          borderRadius: 0,
          display: 'flex',
          flexDirection: 'column',
          padding: 'var(--space-6) var(--space-5)',
          background: 'var(--glass-bg-solid)',
          borderLeft: '1px solid var(--glass-border)'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--glass-border)', paddingBottom: 'var(--space-4)', marginBottom: 'var(--space-5)' }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic', fontSize: '1.75rem', color: 'var(--text-primary)' }}>Notifications</h2>
          <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
            {notifications.length > 0 && (
              <button className="btn btn-secondary btn-sm" onClick={onClearAll}>Clear All</button>
            )}
            <button className="btn btn-ghost btn-sm" onClick={onClose}>✕</button>
          </div>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
          {notifications.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 'var(--space-12) 0', color: 'var(--text-secondary)' }}>
              <div style={{ fontSize: '3rem', marginBottom: 'var(--space-2)' }}>🔔</div>
              <h3>All caught up</h3>
              <p style={{ fontSize: '0.85rem' }}>No new notifications at this time.</p>
            </div>
          ) : (
            notifications.map((n) => (
              <div
                key={n.id}
                style={{
                  background: 'var(--glass-panel-inner)',
                  border: '1px solid var(--glass-border)',
                  borderLeft: '3px solid var(--accent-orange)',
                  borderRadius: 'var(--radius-md)',
                  padding: 'var(--space-4)',
                  cursor: 'pointer',
                  opacity: n.read ? 0.5 : 1
                }}
                onClick={() => onMarkRead(n.id)}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', marginBottom: '4px' }}>
                  <span style={{ fontSize: '1.1rem' }}>{n.type === 'DEADLINE' ? '⏰' : '✨'}</span>
                  <strong style={{ fontSize: '0.9rem', color: 'var(--text-primary)' }}>{n.title}</strong>
                </div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{n.text}</div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-tertiary)', marginTop: '8px', textAlign: 'right' }}>{n.time || 'Just now'}</div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
