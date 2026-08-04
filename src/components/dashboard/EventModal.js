'use client';

import { useState } from 'react';
import { useApp } from '@/context/AppContext';
import styles from './TaskModal.module.css';

export default function EventModal({ isOpen, onClose, initialData = null }) {
  const { addEvent, toggleEvent } = useApp();

  const [title, setTitle] = useState(initialData?.title || '');
  const [date, setDate] = useState(initialData?.date || new Date().toISOString().split('T')[0]);
  const [time, setTime] = useState(initialData?.time || '12:00');
  const [type, setType] = useState(initialData?.type || 'meeting');

  if (!isOpen) return null;

  const isExisting = Boolean(initialData && initialData.id);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isExisting) {
      onClose();
      return;
    }

    if (!title.trim()) return;

    const eventData = {
      id: Date.now(),
      title: title.trim(),
      date,
      time,
      type,
      done: false,
    };

    addEvent(eventData);
    onClose();
  };

  const handleToggleComplete = () => {
    if (initialData?.id) {
      toggleEvent(initialData.id);
      onClose();
    }
  };

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div
        className={`glass-card animate-pop-in ${styles.modal}`}
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: '440px', width: '100%' }}
      >
        <div className={styles.header}>
          <h2 className={styles.title}>
            {isExisting ? '📅 Meeting Details' : 'Schedule New Meeting'}
          </h2>
          <button className={styles.closeBtn} onClick={onClose} aria-label="Close">✕</button>
        </div>

        {isExisting ? (
          /* READ-ONLY EXISTING MEETING VIEW */
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '12px' }}>
            <div style={{ background: 'var(--bg-surface)', padding: '16px', borderRadius: '14px', border: '1px solid var(--card-border)' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>
                Meeting Title
              </div>
              <div style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                {initialData.title}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div style={{ background: 'var(--bg-surface)', padding: '12px 14px', borderRadius: '12px', border: '1px solid var(--card-border)' }}>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-tertiary)', textTransform: 'uppercase', marginBottom: '2px' }}>
                  Date
                </div>
                <div style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                  🗓️ {initialData.date || 'Today'}
                </div>
              </div>

              <div style={{ background: 'var(--bg-surface)', padding: '12px 14px', borderRadius: '12px', border: '1px solid var(--card-border)' }}>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-tertiary)', textTransform: 'uppercase', marginBottom: '2px' }}>
                  Time
                </div>
                <div style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                  ⏰ {initialData.time || '12:00 PM'}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--bg-surface)', padding: '12px 16px', borderRadius: '12px', border: '1px solid var(--card-border)' }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Status:</span>
              <span className={`badge ${initialData.done ? 'badge-teal' : 'badge-amber'}`}>
                {initialData.done ? '✅ Completed' : '⏳ Scheduled'}
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '12px' }}>
              <button
                type="button"
                className={`btn ${initialData.done ? 'btn-secondary' : 'btn-primary'}`}
                style={{ padding: '12px', borderRadius: '12px', fontWeight: 700 }}
                onClick={handleToggleComplete}
              >
                {initialData.done ? '↩️ Mark as Pending' : '✓ Mark Meeting as Completed'}
              </button>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={onClose}
              >
                Close
              </button>
            </div>
          </div>
        ) : (
          /* CREATE NEW MEETING FORM */
          <form onSubmit={handleSubmit} className={styles.form}>
            <div className={styles.formGroup}>
              <label htmlFor="event-title" className={styles.label}>Meeting Title</label>
              <input
                id="event-title"
                type="text"
                placeholder="E.g., Client sync, Team standup..."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className={styles.input}
                required
                autoFocus
              />
            </div>

            <div className={styles.row}>
              <div className={styles.formGroup}>
                <label htmlFor="event-date" className={styles.label}>Date</label>
                <input
                  id="event-date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className={styles.input}
                  required
                />
              </div>
              <div className={styles.formGroup}>
                <label htmlFor="event-time" className={styles.label}>Time</label>
                <input
                  id="event-time"
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className={styles.input}
                  required
                />
              </div>
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="event-type" className={styles.label}>Type</label>
              <select
                id="event-type"
                value={type}
                onChange={(e) => setType(e.target.value)}
                className={styles.select}
              >
                <option value="meeting">Meeting</option>
                <option value="work">Work Event</option>
                <option value="personal">Personal Event</option>
              </select>
            </div>

            <div className={styles.actions}>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={onClose}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary"
              >
                Schedule Meeting
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
