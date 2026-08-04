import React, { useState } from 'react';
import { useApp } from '../../context/AppContext.jsx';

const presetColors = ['#38bdf8', '#a78bfa', '#fb7185', '#fbbf24', '#34d399', '#f472b6', '#60a5fa', '#f59e0b'];
const presetEmojis = ['📝', '🔐', '🎨', '🚀', '📚', '🧘', '🏃', '💻', '📅', '💡', '🎯', '🍕', '💪', '🔥'];

export default function TaskModal({ isOpen, onClose, taskToEdit = null }) {
  const { addTask, updateTask } = useApp();

  const [title, setTitle] = useState(taskToEdit?.title || '');
  const [category, setCategory] = useState(taskToEdit?.category || 'Work');
  const [priority, setPriority] = useState(taskToEdit?.priority || 'MEDIUM');
  const [markerType, setMarkerType] = useState(taskToEdit?.marker?.type || 'EMOJI');
  const [markerValue, setMarkerValue] = useState(taskToEdit?.marker?.value || presetEmojis[0]);
  const [dueDate, setDueDate] = useState(taskToEdit?.dueDate || new Date().toISOString().split('T')[0]);
  const [dueTime, setDueTime] = useState(taskToEdit?.dueTime || '');
  const [subtasks, setSubtasks] = useState(taskToEdit?.subtasks || []);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');
  const [isListening, setIsListening] = useState(false);

  if (!isOpen) return null;

  // Speech-to-Text Voice Dictation
  const toggleVoiceDictation = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Speech Recognition is not supported in this browser. Try Chrome/Edge!');
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onerror = () => setIsListening(false);

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setTitle((prev) => (prev ? `${prev} ${transcript}` : transcript));
    };

    recognition.start();
  };

  const handleAddSubtask = (e) => {
    e.preventDefault();
    if (!newSubtaskTitle.trim()) return;
    setSubtasks([...subtasks, { id: Date.now(), title: newSubtaskTitle.trim(), done: false }]);
    setNewSubtaskTitle('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    const taskData = {
      title: title.trim(),
      category,
      priority,
      marker: { type: markerType, value: markerValue },
      dueDate,
      dueTime,
      subtasks
    };
    if (taskToEdit) {
      updateTask(taskToEdit.id, taskData);
    } else {
      addTask(taskData);
    }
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
        style={{ width: '90%', maxWidth: '500px', maxHeight: '90vh', overflowY: 'auto' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-5)', borderBottom: '1px solid var(--glass-border)', paddingBottom: '12px' }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic', fontSize: '1.75rem', color: 'var(--text-primary)' }}>
            {taskToEdit ? 'Edit Task' : 'Create Task'}
          </h2>
          <button className="btn btn-ghost btn-sm" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          {/* Title & Speech Mic */}
          <div className="input-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label className="input-label">Task Title</label>
              <button
                type="button"
                onClick={toggleVoiceDictation}
                style={{
                  background: isListening ? 'var(--accent-rose)' : 'rgba(255,255,255,0.06)',
                  border: '1px solid var(--glass-border)',
                  borderRadius: 'var(--radius-full)',
                  padding: '2px 10px',
                  fontSize: '0.75rem',
                  color: 'white',
                  cursor: 'pointer'
                }}
              >
                {isListening ? '🎙️ Listening...' : '🎤 Dictate Voice'}
              </button>
            </div>
            <input
              type="text"
              className="input"
              placeholder="What needs to be done?"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              autoFocus
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
            <div className="input-group">
              <label className="input-label">Category</label>
              <select className="input" value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="Work">💼 Work</option>
                <option value="Study">📚 Study</option>
                <option value="Personal">🏡 Personal</option>
                <option value="Health">🧘 Health</option>
                <option value="Finance">💵 Finance</option>
              </select>
            </div>
            <div className="input-group">
              <label className="input-label">Priority</label>
              <select className="input" value={priority} onChange={(e) => setPriority(e.target.value)}>
                <option value="HIGH">🔴 High</option>
                <option value="MEDIUM">🟡 Medium</option>
                <option value="LOW">🔵 Low</option>
              </select>
            </div>
          </div>

          {/* Marker Icon Picker */}
          <div className="input-group">
            <label className="input-label">Marker Icon</label>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', background: 'rgba(0,0,0,0.2)', padding: '10px', borderRadius: 'var(--radius-md)' }}>
              {presetEmojis.map(emoji => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => { setMarkerType('EMOJI'); setMarkerValue(emoji); }}
                  style={{
                    background: markerValue === emoji ? 'var(--accent-orange)' : 'none',
                    border: 'none',
                    fontSize: '1.2rem',
                    padding: '6px',
                    borderRadius: '8px',
                    cursor: 'pointer'
                  }}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
            <div className="input-group">
              <label className="input-label">Due Date</label>
              <input type="date" className="input" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
            </div>
            <div className="input-group">
              <label className="input-label">Due Time</label>
              <input type="time" className="input" value={dueTime} onChange={(e) => setDueTime(e.target.value)} />
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Subtasks</label>
            <div style={{ display: 'flex', gap: '8px' }}>
              <input
                type="text"
                className="input"
                style={{ flex: 1 }}
                placeholder="Add subtask..."
                value={newSubtaskTitle}
                onChange={(e) => setNewSubtaskTitle(e.target.value)}
              />
              <button type="button" className="btn btn-secondary" onClick={handleAddSubtask}>+</button>
            </div>
            {subtasks.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '8px' }}>
                {subtasks.map((st) => (
                  <div key={st.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 12px', background: 'rgba(255,255,255,0.03)', borderRadius: '6px' }}>
                    <span style={{ fontSize: '0.85rem' }}>{st.title}</span>
                    <button type="button" style={{ background: 'none', border: 'none', color: 'var(--accent-rose)', cursor: 'pointer' }} onClick={() => setSubtasks(subtasks.filter(s => s.id !== st.id))}>✕</button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '12px' }}>
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary">{taskToEdit ? 'Save Changes' : 'Create Task'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
