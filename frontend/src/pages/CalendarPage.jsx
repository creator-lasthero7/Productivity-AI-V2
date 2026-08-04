import React, { useState } from 'react';
import PageHeader from '../components/layout/PageHeader.jsx';
import EventModal from '../components/dashboard/EventModal.jsx';
import { useApp } from '../context/AppContext.jsx';

export default function CalendarPage() {
  const { events } = useApp();
  const [eventModalOpen, setEventModalOpen] = useState(false);

  const daysInMonth = Array.from({ length: 30 }, (_, i) => i + 1);

  return (
    <div className="page-content page-enter">
      <PageHeader
        title="Calendar & Events 📅"
        actions={
          <button className="btn btn-primary" onClick={() => setEventModalOpen(true)}>
            + Schedule Event
          </button>
        }
      />

      {/* Calendar Grid */}
      <div className="glass-card" style={{ marginBottom: 'var(--space-6)' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '8px', marginBottom: '12px', textAlign: 'center', fontWeight: 600, color: 'var(--text-secondary)' }}>
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => <div key={d}>{d}</div>)}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '8px' }}>
          {daysInMonth.map((day) => {
            const dateStr = `2026-06-${String(day).padStart(2, '0')}`;
            const dayEvents = events.filter(e => e.date === dateStr);

            return (
              <div
                key={day}
                style={{
                  minHeight: '80px',
                  background: 'rgba(255,255,255,0.02)',
                  border: '1px solid var(--glass-border)',
                  borderRadius: 'var(--radius-md)',
                  padding: '6px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '4px'
                }}
              >
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-tertiary)' }}>{day}</div>
                {dayEvents.map(ev => (
                  <div key={ev.id} style={{ background: 'var(--accent-orange)', color: 'white', fontSize: '0.65rem', padding: '2px 4px', borderRadius: '4px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {ev.title}
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </div>

      <EventModal isOpen={eventModalOpen} onClose={() => setEventModalOpen(false)} />
    </div>
  );
}
