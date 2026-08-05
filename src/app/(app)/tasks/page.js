'use client';

import { useState } from 'react';
import PageHeader from '@/components/layout/PageHeader';
import { useApp } from '@/context/AppContext';
import TaskModal from '@/components/dashboard/TaskModal';
import EventModal from '@/components/dashboard/EventModal';
import { TasksSkeleton } from '@/components/layout/SkeletonLoader';
import styles from './tasks.module.css';

export default function TasksPage() {
  const { tasks, toggleTask, toggleSubtask, deleteTask, events, toggleEvent, loading } = useApp();
  const [modalOpen, setModalOpen] = useState(false);
  const [eventModalOpen, setEventModalOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState(null);
  const [selectedMeeting, setSelectedMeeting] = useState(null);
  
  // Active Section Tab (BOTH | TASKS | MEETINGS)
  const [activeSection, setActiveSection] = useState('BOTH');

  // Filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL'); // ALL, TODO, DONE
  const [priorityFilter, setPriorityFilter] = useState('ALL'); // ALL, HIGH, MEDIUM, LOW
  const [categoryFilter, setCategoryFilter] = useState('ALL'); // ALL, Work, Study, Personal, Health, Finance
  
  // Expanded tasks state (for subtasks list)
  const [expandedTasks, setExpandedTasks] = useState({});

  if (loading) {
    return (
      <>
        <PageHeader title="Tasks & Meetings" />
        <div className="page-content">
          <TasksSkeleton />
        </div>
      </>
    );
  }

  const toggleExpand = (id) => {
    setExpandedTasks((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handleEditTask = (task, e) => {
    e.stopPropagation();
    setTaskToEdit(task);
    setModalOpen(true);
  };

  const handleDeleteTask = (id, e) => {
    e.stopPropagation();
    if (confirm('Are you sure you want to delete this task?')) {
      deleteTask(id);
    }
  };

  const handleOpenNewTaskModal = () => {
    setTaskToEdit(null);
    setModalOpen(true);
  };

  const handleOpenNewMeetingModal = () => {
    setSelectedMeeting(null);
    setEventModalOpen(true);
  };

  // Filter logic
  const filteredTasks = tasks.filter((task) => {
    const matchesSearch = task.title.toLowerCase().includes(search.toLowerCase());
    const matchesStatus =
      statusFilter === 'ALL'
        ? true
        : statusFilter === 'TODO'
        ? !task.done
        : task.done;
    const matchesPriority =
      priorityFilter === 'ALL' ? true : task.priority === priorityFilter;
    const matchesCategory =
      categoryFilter === 'ALL' ? true : (task.category || '').toLowerCase() === categoryFilter.toLowerCase();

    return matchesSearch && matchesStatus && matchesPriority && matchesCategory;
  });

  const filteredMeetings = events.filter((ev) => {
    const matchesSearch = ev.title.toLowerCase().includes(search.toLowerCase());
    return matchesSearch;
  });

  return (
    <>
      <PageHeader
        title="Tasks & Meetings"
        actions={
          <div style={{ display: 'flex', gap: '8px' }}>
            <button className="btn btn-secondary" onClick={handleOpenNewMeetingModal}>
              + New Meeting
            </button>
            <button className="btn btn-primary" onClick={handleOpenNewTaskModal}>
              + New Task
            </button>
          </div>
        }
      />

      <div className={`page-content ${styles.tasksPage}`}>
        {/* Section Tab Switcher Bar */}
        <div className="glass-card" style={{ display: 'flex', gap: '10px', padding: '10px 14px', alignItems: 'center', borderRadius: '16px' }}>
          <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-tertiary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            View Section:
          </span>
          <button
            className={`btn btn-sm ${activeSection === 'BOTH' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveSection('BOTH')}
          >
            🌐 All Workspace Items ({tasks.length + events.length})
          </button>
          <button
            className={`btn btn-sm ${activeSection === 'TASKS' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveSection('TASKS')}
          >
            📝 Tasks ({tasks.length})
          </button>
          <button
            className={`btn btn-sm ${activeSection === 'MEETINGS' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setActiveSection('MEETINGS')}
          >
            📅 Meetings ({events.length})
          </button>
        </div>
        {/* Filters Top Bar */}
        <div className={`glass-card ${styles.filtersCard} page-enter`}>
          <div className={styles.searchRow}>
            <input
              type="text"
              placeholder="🔍 Search tasks..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className={styles.searchInput}
            />
          </div>
          
          <div className={styles.filterOptions}>
            <div className={styles.filterGroup}>
              <span className={styles.filterLabel}>Status:</span>
              <div className={styles.pillGroup}>
                {['ALL', 'TODO', 'DONE'].map((s) => (
                  <button
                    key={s}
                    className={`${styles.pill} ${statusFilter === s ? styles.pillActive : ''}`}
                    onClick={() => setStatusFilter(s)}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div className={styles.filterGroup}>
              <span className={styles.filterLabel}>Priority:</span>
              <div className={styles.pillGroup}>
                {['ALL', 'HIGH', 'MEDIUM', 'LOW'].map((p) => (
                  <button
                    key={p}
                    className={`${styles.pill} ${priorityFilter === p ? styles.pillActive : ''}`}
                    onClick={() => setPriorityFilter(p)}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <div className={styles.filterGroup}>
              <span className={styles.filterLabel}>Category:</span>
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className={styles.selectFilter}
              >
                <option value="ALL">All Categories</option>
                <option value="Work">Work</option>
                <option value="Study">Study</option>
                <option value="Personal">Personal</option>
                <option value="Health">Health</option>
                <option value="Finance">Finance</option>
              </select>
            </div>
          </div>
        </div>

        {/* Task List Section */}
        {(activeSection === 'BOTH' || activeSection === 'TASKS') && (
          <div className={`${styles.taskList} stagger-children`}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                📝 Tasks Workspace ({filteredTasks.length})
              </h3>
              <button className="btn btn-primary btn-sm" onClick={handleOpenNewTaskModal}>
                + New Task
              </button>
            </div>
            {filteredTasks.length === 0 ? (
            <div className={`glass-card ${styles.emptyState} page-enter`}>
              <div className={styles.emptyIcon}>📝</div>
              <h3>No tasks found</h3>
              <p>Try resetting your filters or create a new task.</p>
              <button className="btn btn-secondary btn-sm" onClick={handleOpenNewTaskModal}>
                Create Task
              </button>
            </div>
          ) : (
            filteredTasks.map((task, index) => {
              const totalSub = task.subtasks?.length || 0;
              const completedSub = task.subtasks?.filter((st) => st.done).length || 0;
              const isExpanded = expandedTasks[task.id];

              return (
                <div
                  key={task.id}
                  className={`glass-card ${styles.taskCard} ${task.done ? styles.taskDone : ''} page-enter`}
                  style={{ animationDelay: `${index * 50}ms` }}
                  onClick={() => toggleExpand(task.id)}
                >
                  <div className={styles.taskHeader}>
                    {/* Checkbox */}
                    <div
                      className={styles.taskCheck}
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleTask(task.id);
                      }}
                    >
                      <div className={`${styles.checkbox} ${task.done ? styles.checked : ''}`}>
                        {task.done && '✓'}
                      </div>
                    </div>

                    {/* Marker */}
                    <div className={styles.taskMarker}>
                      {(!task.marker || task.marker.type === 'EMOJI') ? (
                        <span>{task.marker?.value || '📌'}</span>
                      ) : (
                        <span
                          className={styles.colorDot}
                          style={{ background: task.marker.value || 'var(--color-primary)' }}
                        />
                      )}
                    </div>

                    {/* Info */}
                    <div className={styles.taskInfo}>
                      <h3 className={styles.taskTitle}>{task.title}</h3>
                      <div className={styles.taskMeta}>
                        <span className={styles.metaItem}>📅 {task.dueDate || 'No Date'}</span>
                        {task.dueTime && <span className={styles.metaItem}>⏰ {task.dueTime}</span>}
                        <span className={styles.metaItem}>💼 {task.category}</span>
                        {totalSub > 0 && (
                          <span className={styles.metaItem}>
                            📋 {completedSub}/{totalSub} subtasks
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Badge & Actions */}
                    <div className={styles.taskRight} onClick={(e) => e.stopPropagation()}>
                      <span className={`badge ${
                        task.priority === 'HIGH' ? 'badge-rose' :
                        task.priority === 'MEDIUM' ? 'badge-amber' : 'badge-blue'
                      }`}>
                        {task.priority}
                      </span>
                      <div className={styles.taskActions}>
                        <button
                          className={styles.actionBtn}
                          onClick={(e) => handleEditTask(task, e)}
                          title="Edit task"
                        >
                          ✏️
                        </button>
                        <button
                          className={styles.actionBtn}
                          onClick={(e) => handleDeleteTask(task.id, e)}
                          title="Delete task"
                        >
                          🗑️
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Subtask list (visible if expanded) */}
                  {totalSub > 0 && isExpanded && (
                    <div className={styles.subtaskWrapper} onClick={(e) => e.stopPropagation()}>
                      <div className={styles.subtaskTitleHeader}>Subtasks Checklist</div>
                      <div className={styles.subtaskGrid}>
                        {task.subtasks.map((st) => (
                          <div
                            key={st.id}
                            className={`${styles.subtaskItem} ${st.done ? styles.subtaskDone : ''}`}
                            onClick={() => toggleSubtask(task.id, st.id)}
                          >
                            <div className={`${styles.subCheckbox} ${st.done ? styles.subChecked : ''}`}>
                              {st.done && '✓'}
                            </div>
                            <span className={styles.subLabel}>{st.title}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Expand Indicator */}
                  {totalSub > 0 && (
                    <div className={styles.expandBar}>
                      <span>{isExpanded ? '▲ Hide subtasks' : '▼ View subtasks'}</span>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
        )}

        {/* ================= MEETINGS SECTION ================= */}
        {(activeSection === 'BOTH' || activeSection === 'MEETINGS') && (
          <div style={{ marginTop: activeSection === 'BOTH' ? '24px' : '0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                📅 Scheduled Meetings ({filteredMeetings.length})
              </h2>
              <button className="btn btn-secondary btn-sm" onClick={handleOpenNewMeetingModal}>
                + New Meeting
              </button>
            </div>

            {filteredMeetings.length === 0 ? (
              <div className={`glass-card ${styles.emptyState} page-enter`}>
                <div className={styles.emptyIcon}>📅</div>
                <h3>No meetings scheduled</h3>
                <p>Click below to schedule a new meeting for your workspace.</p>
                <button className="btn btn-primary btn-sm" onClick={handleOpenNewMeetingModal}>
                  + Schedule Meeting
                </button>
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '16px' }}>
                {filteredMeetings.map((ev) => (
                  <div
                    key={ev.id}
                    className="glass-card page-enter"
                    style={{
                      padding: '18px',
                      cursor: 'pointer',
                      borderLeft: ev.done ? '4px solid #8FBF9F' : '4px solid var(--color-primary)',
                      opacity: ev.done ? 0.6 : 1,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '12px'
                    }}
                    onClick={() => {
                      setSelectedMeeting(ev);
                      setEventModalOpen(true);
                    }}
                    title="Click to view details or toggle completion"
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span className={`badge ${ev.done ? 'badge-teal' : 'badge-amber'}`}>
                        {ev.done ? '✅ Completed' : (ev.type ? ev.type.toUpperCase() : 'MEETING')}
                      </span>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)' }}>
                        ⏰ {ev.time || '10:00 AM'}
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <button
                        type="button"
                        style={{
                          background: ev.done ? '#34c759' : 'transparent',
                          border: ev.done ? 'none' : '1px solid var(--text-tertiary)',
                          color: 'white',
                          width: '24px',
                          height: '24px',
                          borderRadius: '6px',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontWeight: 'bold',
                          fontSize: '0.8rem'
                        }}
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleEvent(ev.id);
                        }}
                        title={ev.done ? "Mark as pending" : "Mark meeting as completed"}
                      >
                        {ev.done ? '✓' : ''}
                      </button>

                      <div>
                        <h4 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 600, color: 'var(--text-primary)', textDecoration: ev.done ? 'line-through' : 'none' }}>
                          {ev.title}
                        </h4>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                          🗓️ Date: {ev.date || 'Today'}
                        </div>
                      </div>
                    </div>

                    <div style={{ borderTop: '1px solid var(--glass-border)', paddingTop: '8px', display: 'flex', justifyContent: 'flex-end' }}>
                      <span style={{ fontSize: '0.75rem', color: 'var(--color-primary)', fontWeight: 600 }}>
                        View Details ➔
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Task Modal */}
      {modalOpen && (
        <TaskModal
          isOpen={modalOpen}
          onClose={() => {
            setModalOpen(false);
            setTaskToEdit(null);
          }}
          taskToEdit={taskToEdit}
        />
      )}

      {/* Event Modal for Meetings */}
      {eventModalOpen && (
        <EventModal
          isOpen={eventModalOpen}
          onClose={() => setEventModalOpen(false)}
          initialData={selectedMeeting}
        />
      )}
    </>
  );
}
