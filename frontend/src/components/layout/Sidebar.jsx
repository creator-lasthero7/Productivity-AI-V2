import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useApp } from '../../context/AppContext.jsx';
import Logo from './Logo.jsx';
import ThemeToggle from './ThemeToggle.jsx';

const navItems = [
  { href: '/dashboard', icon: '🏠', label: 'Dashboard' },
  { href: '/tasks', icon: '✅', label: 'Tasks' },
  { href: '/calendar', icon: '📅', label: 'Calendar' },
  { href: '/ai', icon: '🤖', label: 'AI Assistant' },
  { divider: true, label: 'Track' },
  { href: '/goals', icon: '🎯', label: 'Goals' },
  { href: '/habits', icon: '🔥', label: 'Habits' },
  { href: '/analytics', icon: '📊', label: 'Analytics' },
];

export default function Sidebar() {
  const { user, logoutUser } = useApp();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const getInitials = (name) => {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  return (
    <>
      <button
        className="mobile-toggle"
        onClick={() => setMobileOpen(!mobileOpen)}
        style={{
          display: 'none',
          position: 'fixed',
          top: '16px',
          left: '16px',
          zIndex: 200,
          padding: '10px',
          borderRadius: '8px',
          background: 'var(--bg-elevated)',
          border: '1px solid var(--glass-border)',
          color: 'var(--text-primary)',
          cursor: 'pointer'
        }}
      >
        {mobileOpen ? '✕' : '☰'}
      </button>

      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <div className="sidebar-logo">
            <Logo size={28} />
            <span>ProductivityAI</span>
          </div>
        </div>

        <nav className="sidebar-nav">
          {navItems.map((item, index) => {
            if (item.divider) {
              return (
                <div key={index} className="sidebar-section-label">
                  {item.label}
                </div>
              );
            }

            const isActive = location.pathname === item.href;

            return (
              <Link
                key={item.href}
                to={item.href}
                className={`nav-item ${isActive ? 'active' : ''}`}
                onClick={() => setMobileOpen(false)}
              >
                <span className="nav-item-icon">{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--space-2)', gap: 'var(--space-2)' }}>
            <Link to="/settings" className="nav-item" style={{ width: 'auto', flex: 1, padding: 'var(--space-2) var(--space-3)' }}>
              <span className="nav-item-icon">⚙️</span>
              <span>Settings</span>
            </Link>
            <ThemeToggle />
          </div>
          <div className="sidebar-user" onClick={logoutUser} title="Click to Log Out">
            <div className="sidebar-avatar" style={{ overflow: 'hidden', padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {(user?.avatar || localStorage.getItem('prod_ai_avatar')) ? (
                <img src={user?.avatar || localStorage.getItem('prod_ai_avatar')} alt="Profile" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                getInitials(user?.name || 'Guest')
              )}
            </div>
            <div className="sidebar-user-info">
              <div className="sidebar-user-name">{user?.name || 'Guest User'}</div>
              <div className="sidebar-user-email">{user?.email || 'Log Out ➔'}</div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
