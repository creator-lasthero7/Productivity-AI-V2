import React, { useState } from 'react';
import PageHeader from '../components/layout/PageHeader.jsx';
import { useApp } from '../context/AppContext.jsx';

export default function GoalsPage() {
  const { goals, addGoal, toggleMilestone } = useApp();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Career');

  const handleCreate = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    addGoal({
      title: title.trim(),
      category,
      emoji: '🎯',
      milestones: [
        { id: 1, title: 'Initial Planning & Setup', done: false },
        { id: 2, title: 'Execution Phase 1', done: false },
      ]
    });
    setTitle('');
  };

  return (
    <div className="page-content page-enter">
      <PageHeader title="Goal Tracking 🎯" />

      {/* Add Goal */}
      <div className="glass-card" style={{ marginBottom: 'var(--space-6)' }}>
        <form onSubmit={handleCreate} style={{ display: 'flex', gap: '12px' }}>
          <input
            type="text"
            className="input"
            style={{ flex: 1 }}
            placeholder="New long-term goal..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <select className="input" value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="Career">💼 Career</option>
            <option value="Personal">🏡 Personal</option>
            <option value="Health">🧘 Health</option>
          </select>
          <button type="submit" className="btn btn-primary">+ Add Goal</button>
        </form>
      </div>

      {/* Goals List */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 'var(--space-4)' }}>
        {goals.map((g) => (
          <div key={g.id} className="glass-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '1.5rem' }}>{g.emoji}</span>
                <h3 style={{ fontSize: '1.1rem', color: 'var(--text-primary)' }}>{g.title}</h3>
              </div>
              <span className="badge badge-purple">{g.category}</span>
            </div>

            {/* Progress Bar */}
            <div className="progress-bar" style={{ marginBottom: '12px' }}>
              <div className="progress-bar-fill" style={{ width: `${g.progress}%` }} />
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '12px', textAlign: 'right' }}>
              {g.progress}% Completed
            </div>

            {/* Milestones */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              {g.milestones?.map((m) => (
                <label key={m.id} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={m.done}
                    onChange={() => toggleMilestone(g.id, m.id)}
                    style={{ accentColor: 'var(--accent-purple)' }}
                  />
                  <span style={{ textDecoration: m.done ? 'line-through' : 'none', color: m.done ? 'var(--text-tertiary)' : 'var(--text-secondary)' }}>
                    {m.title}
                  </span>
                </label>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
