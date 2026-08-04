import React, { useState } from 'react';
import { useApp } from '../../context/AppContext.jsx';

export default function EventModal({ isOpen, onClose }) {
  const { addEvent } = useApp();

  const [title, setTitle] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [time, setTime] = useState('10:00 AM');
  const [type, setType] = useState('work');

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    addEvent({ title: title.trim(), date, time, type });
    onClose();
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0, 0, 0, 0.65)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000
      }}
      onClick={onClose}
    >
      <div
        className="glass-card animate-pop-in"
        style={{ width: '90%', maxWidth: '440px' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-5)', borderBottom: '1px solid var(--glass-border)', paddingBottom: '12px' }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic', fontSize: '1.75rem', color: 'var(--text-primary)' }}>Schedule Event</h2>
          <button className="btn btn-ghost btn-sm" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <div className="input-group">
            <label className="input-label">Event Title</label>
            <input type="text" className="input" placeholder="Sprint Review / Gym Session..." value={title} onChange={(e) => setTitle(e.target.value)} required autoFocus />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
            <div className="input-group">
              <label className="input-label">Date</label>
              <input type="date" className="input" value={date} onChange={(e) => setDate(e.target.value)} required />
            </div>
            <div className="input-group">
              <label className="input-label">Time</label>
              <input type="text" className="input" placeholder="10:00 AM" value={time} onChange={(e) => setTime(e.target.value)} required />
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Event Type</label>
            <select className="input" value={type} onChange={(e) => setType(e.target.value)}>
              <option value="work">💼 Work / Meeting</option>
              <option value="personal">🧘 Personal / Fitness</option>
              <option value="study">📚 Study / Research</option>
            </select>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '12px' }}>
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary">Schedule Meeting</button>
          </div>
        </form>
      </div>
    </div>
  );
}
