import React, { useState } from 'react';
import PageHeader from '../components/layout/PageHeader.jsx';
import TaskModal from '../components/dashboard/TaskModal.jsx';
import { useApp } from '../context/AppContext.jsx';

export default function TasksPage() {
  const { tasks, toggleTask, toggleSubtask, deleteTask } = useApp();
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [filterCategory, setFilterCategory] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredTasks = tasks.filter((t) => {
    const matchesCategory = filterCategory === 'ALL' || (t.category || '').toLowerCase() === filterCategory.toLowerCase();
    const matchesSearch = t.title.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="page-content page-enter">
      <PageHeader
        title="Task Management 📝"
        actions={
          <button className="btn btn-primary" onClick={() => setTaskModalOpen(true)}>
            + Create New Task
          </button>
        }
      />

      {/* Filters & Search */}
      <div className="glass-card" style={{ marginBottom: 'var(--space-6)', display: 'flex', gap: 'var(--space-4)', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
        <input
          type="text"
          className="input"
          style={{ width: '280px' }}
          placeholder="🔍 Search tasks..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />

        <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
          {['ALL', 'Work', 'Study', 'Personal', 'Health'].map((cat) => (
            <button
              key={cat}
              className={`btn btn-sm ${filterCategory === cat ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setFilterCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Task List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
        {filteredTasks.length === 0 ? (
          <div className="glass-card" style={{ textAlign: 'center', padding: 'var(--space-12) 0' }}>
            <div style={{ fontSize: '3rem', marginBottom: 'var(--space-2)' }}>📌</div>
            <h3>No tasks found</h3>
            <p>Create a task or clear filters to view your work items.</p>
          </div>
        ) : (
          filteredTasks.map((task) => (
            <div
              key={task.id}
              className="glass-card"
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 'var(--space-2)',
                opacity: task.done ? 0.6 : 1,
                transition: 'all 0.2s ease'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                  <input
                    type="checkbox"
                    checked={task.done}
                    onChange={() => toggleTask(task.id)}
                    style={{ width: '20px', height: '20px', cursor: 'pointer', accentColor: 'var(--accent-orange)' }}
                  />
                  <span style={{ fontSize: '1.2rem' }}>{task.marker?.value || '📝'}</span>
                  <span style={{ fontWeight: 600, fontSize: '1rem', textDecoration: task.done ? 'line-through' : 'none', color: 'var(--text-primary)' }}>
                    {task.title}
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                  <span className={`badge ${task.priority === 'HIGH' ? 'badge-rose' : task.priority === 'MEDIUM' ? 'badge-amber' : 'badge-blue'}`}>
                    {task.priority}
                  </span>
                  <button className="btn btn-ghost btn-sm" onClick={() => deleteTask(task.id)} style={{ color: 'var(--accent-rose)' }}>
                    🗑️
                  </button>
                </div>
              </div>

              {/* Subtasks */}
              {task.subtasks && task.subtasks.length > 0 && (
                <div style={{ marginLeft: '36px', marginTop: '4px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  {task.subtasks.map((st) => (
                    <label key={st.id} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.825rem', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={st.done}
                        onChange={() => toggleSubtask(task.id, st.id)}
                        style={{ accentColor: 'var(--accent-teal)' }}
                      />
                      <span style={{ textDecoration: st.done ? 'line-through' : 'none' }}>{st.title}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>
          ))
        )}
      </div>

      <TaskModal isOpen={taskModalOpen} onClose={() => setTaskModalOpen(false)} />
    </div>
  );
}
