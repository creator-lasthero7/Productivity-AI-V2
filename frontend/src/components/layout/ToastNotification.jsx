import React, { useState, useEffect } from 'react';

function ToastItem({ toast, onDismiss }) {
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setExiting(true);
      setTimeout(() => onDismiss(toast.id), 400);
    }, 6000);
    return () => clearTimeout(timer);
  }, [toast.id, onDismiss]);

  const handleClose = () => {
    setExiting(true);
    setTimeout(() => onDismiss(toast.id), 400);
  };

  return (
    <div
      style={{
        background: 'rgba(18, 18, 28, 0.92)',
        backdropFilter: 'blur(20px)',
        border: '1px solid var(--glass-border)',
        borderLeft: toast.type === 'SUCCESS' ? '4px solid var(--accent-green)' : '4px solid var(--accent-orange)',
        borderRadius: 'var(--radius-lg)',
        padding: '14px 18px',
        width: '320px',
        boxShadow: 'var(--shadow-lg)',
        transition: 'all 0.3s ease',
        transform: exiting ? 'translateX(120%)' : 'translateX(0)',
        opacity: exiting ? 0 : 1,
        pointerEvents: 'all'
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
        <span style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-secondary)' }}>
          {toast.title || 'Notification'}
        </span>
        <button style={{ background: 'none', border: 'none', color: 'var(--text-tertiary)', cursor: 'pointer' }} onClick={handleClose}>✕</button>
      </div>
      <div style={{ fontSize: '0.875rem', color: 'var(--text-primary)', lineHeight: 1.4 }}>
        {toast.text}
      </div>
    </div>
  );
}

export default function ToastNotification({ toasts = [], onDismiss }) {
  if (toasts.length === 0) return null;

  return (
    <div
      style={{
        position: 'fixed',
        bottom: '24px',
        right: '24px',
        zIndex: 1100,
        display: 'flex',
        flexDirection: 'column-reverse',
        gap: '10px',
        pointerEvents: 'none'
      }}
    >
      {toasts.slice(0, 4).map((t) => (
        <ToastItem key={t.id} toast={t} onDismiss={onDismiss} />
      ))}
    </div>
  );
}
