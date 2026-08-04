import React from 'react';

export function DashboardSkeleton() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      <div className="skeleton" style={{ height: '36px', width: '30%', borderRadius: '8px' }} />
      <div className="glass-card" style={{ height: '100px' }}>
        <div className="skeleton" style={{ height: '20px', width: '60%', margin: '10px 0' }} />
        <div className="skeleton" style={{ height: '14px', width: '80%' }} />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 'var(--space-4)' }}>
        {[1, 2, 3, 4].map(i => (
          <div key={i} className="glass-card" style={{ height: '110px' }}>
            <div className="skeleton" style={{ height: '24px', width: '40%', marginBottom: '12px' }} />
            <div className="skeleton" style={{ height: '14px', width: '70%' }} />
          </div>
        ))}
      </div>
    </div>
  );
}

export function TasksSkeleton() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
      {[1, 2, 3, 4].map(i => (
        <div key={i} className="glass-card" style={{ height: '64px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div className="skeleton" style={{ width: '24px', height: '24px', borderRadius: '50%' }} />
          <div className="skeleton" style={{ flex: 1, height: '18px', borderRadius: '6px' }} />
          <div className="skeleton" style={{ width: '60px', height: '24px', borderRadius: '12px' }} />
        </div>
      ))}
    </div>
  );
}

export function CalendarSkeleton() {
  return (
    <div className="glass-card" style={{ height: '400px' }}>
      <div className="skeleton" style={{ height: '100%', width: '100%' }} />
    </div>
  );
}
