import React, { useState } from 'react';
import { useApp } from '../../context/AppContext.jsx';
import NotificationPanel from './NotificationPanel.jsx';

export default function PageHeader({ title, actions }) {
  const { notifications, clearNotifications, markNotificationRead } = useApp();
  const [panelOpen, setPanelOpen] = useState(false);

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <header className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', marginBottom: 'var(--space-6)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
        <h1 className="page-title">{title}</h1>
      </div>
      
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
        {actions && <div className="page-actions">{actions}</div>}
        
        <button 
          onClick={() => setPanelOpen(true)}
          className="btn btn-secondary btn-icon"
          style={{ position: 'relative', borderRadius: '50%', width: '40px', height: '40px' }}
          title="Notifications"
        >
          <span>🔔</span>
          {unreadCount > 0 && (
            <span style={{
              position: 'absolute',
              top: '2px',
              right: '2px',
              background: 'var(--accent-rose)',
              color: 'white',
              borderRadius: 'var(--radius-full)',
              minWidth: '16px',
              height: '16px',
              fontSize: '0.65rem',
              fontWeight: '700',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '0 4px',
              boxShadow: '0 0 6px hsla(350, 80%, 60%, 0.6)'
            }}>
              {unreadCount}
            </span>
          )}
        </button>
      </div>

      <NotificationPanel 
        isOpen={panelOpen}
        onClose={() => setPanelOpen(false)}
        notifications={notifications}
        onClearAll={clearNotifications}
        onMarkRead={markNotificationRead}
      />
    </header>
  );
}
