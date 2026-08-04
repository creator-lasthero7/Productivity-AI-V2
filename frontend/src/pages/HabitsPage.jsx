import React, { useState } from 'react';
import PageHeader from '../components/layout/PageHeader.jsx';
import { useApp } from '../context/AppContext.jsx';

export default function HabitsPage() {
  const { habits, addHabit, toggleHabit } = useApp();
  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState('🔥');

  const handleCreate = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    addHabit({ name: name.trim(), emoji, target: 7 });
    setName('');
  };

  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="page-content page-enter">
      <PageHeader title="Habit Builder 🔥" />

      {/* Add Habit */}
      <div className="glass-card" style={{ marginBottom: 'var(--space-6)' }}>
        <form onSubmit={handleCreate} style={{ display: 'flex', gap: '12px' }}>
          <input
            type="text"
            className="input"
            style={{ width: '60px', textAlign: 'center', fontSize: '1.2rem' }}
            value={emoji}
            onChange={(e) => setEmoji(e.target.value)}
          />
          <input
            type="text"
            className="input"
            style={{ flex: 1 }}
            placeholder="New daily habit (e.g. Read 20 pages, Gym Workout)..."
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <button type="submit" className="btn btn-primary">+ Build Habit</button>
        </form>
      </div>

      {/* Habits Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 'var(--space-4)' }}>
        {habits.map((h) => {
          const isDoneToday = h.history?.includes(today);
          return (
            <div key={h.id} className="glass-card" style={{ borderLeft: isDoneToday ? '4px solid var(--accent-teal)' : '1px solid var(--glass-border)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{ fontSize: '1.8rem' }}>{h.emoji}</span>
                  <div>
                    <h3 style={{ fontSize: '1.05rem', color: 'var(--text-primary)' }}>{h.name}</h3>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Streak: 🔥 {h.streak} Days</div>
                  </div>
                </div>

                <button
                  className={`btn ${isDoneToday ? 'btn-secondary' : 'btn-primary'}`}
                  onClick={() => toggleHabit(h.id)}
                  style={{ background: isDoneToday ? 'hsla(172, 80%, 50%, 0.15)' : undefined, color: isDoneToday ? 'var(--accent-teal)' : undefined }}
                >
                  {isDoneToday ? '✓ Done' : 'Check In'}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
