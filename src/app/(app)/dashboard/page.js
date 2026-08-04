'use client';

import { useState, useEffect } from 'react';
import PageHeader from '@/components/layout/PageHeader';
import { useApp } from '@/context/AppContext';
import TaskModal from '@/components/dashboard/TaskModal';
import { DashboardSkeleton } from '@/components/layout/SkeletonLoader';
import EventModal from '@/components/dashboard/EventModal';
import styles from './dashboard.module.css';

/* ---- Helpers ---- */
function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

const FAST_COMMANDS = [
  'Review session notes and extract key discussion insights',
  'Generate PDF report with finished items from this week',
  'Update timeline view based on revised action items in sprint',
  'Organize email inbox and file priority action items'
];

export default function DashboardPage() {
  const { tasks, habits, events, toggleTask, toggleEvent, addTask, user, preferences, loading, goals } = useApp();
  const [fabOpen, setFabOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [eventModalOpen, setEventModalOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [aiTip, setAiTip] = useState('✨ Analyzing your stats...');
  const [mounted, setMounted] = useState(false);
  
  // Voice State (Directly on Dashboard)
  const [isListening, setIsListening] = useState(false);
  const [voiceStatus, setVoiceStatus] = useState('Speak now to ProductivityAI!');
  const [toastMsg, setToastMsg] = useState('');

  // Filter tasks for today (only tasks with today's date, not undated ones)
  const todayStr = new Date().toISOString().split('T')[0];
  const todayTasks = tasks.filter(t => t.dueDate === todayStr);
  const completedToday = todayTasks.filter(t => t.done).length;

  // Dynamic active items from actual data
  const nextMeeting = events.find(e => e.date === todayStr) || events[0];
  const activeTask = todayTasks.find(t => !t.done) || tasks.find(t => !t.done);

  // Real efficiency rate: completed tasks / total tasks (all time, not just today)
  // Falls back to today's tasks if available, otherwise use all tasks
  const totalTasks = tasks.length;
  const completedCount = tasks.filter(t => t.done).length;
  const efficiencyRate = totalTasks > 0
    ? Math.round((completedCount / totalTasks) * 100)
    : 0;

  // Calculate best streak & focus hours (Consistent math)
  const bestStreak = habits.length > 0 ? Math.max(...habits.map(h => h.streak)) : 0;
  const focusToday = (completedToday * 1.2).toFixed(1);

  const fetchInsight = async () => {
    setAiTip('✨ Analyzing your stats...');
    try {
      const res = await fetch('/api/ai/insight', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'dashboard',
          stats: {
            completedTasks: completedCount,
            activeGoals: goals.length,
            bestStreak,
            focusHours: focusToday
          }
        })
      });
      const data = await res.json();
      setAiTip(data.insight);
    } catch (err) {
      setAiTip('✨ Keep up the great work! You are making steady progress.');
    }
  };

  // Pre-built AI task click handler
  const handleAddFastCommand = (cmdText) => {
    addTask({
      title: cmdText,
      priority: 'HIGH',
      category: 'WORK',
      dueDate: todayStr,
      dueTime: '12:00 PM',
      done: false
    });
    setToastMsg(`Added task: "${cmdText.slice(0, 30)}..."`);
    setTimeout(() => setToastMsg(''), 3500);
  };

  // In-Dashboard AI Voice Chat Handler
  const startVoiceChat = (customText) => {
    const textToProcess = typeof customText === 'string' ? customText : null;
    
    if (textToProcess) {
      processVoiceCommand(textToProcess);
      return;
    }

    const SpeechRecognition = typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition);
    if (!SpeechRecognition) {
      alert('Voice recognition is not supported in this browser. Click one of the quick voice prompts below to ask AI!');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = false;

    setIsListening(true);
    setVoiceStatus('Listening to your voice command...');

    recognition.onresult = async (e) => {
      const text = e.results[0][0].transcript;
      setIsListening(false);
      processVoiceCommand(text);
    };

    recognition.onerror = () => {
      setIsListening(false);
      setVoiceStatus('Speak now or click a prompt below!');
    };

    recognition.start();
  };

  const processVoiceCommand = async (text) => {
    setVoiceStatus(`"${text}"`);
    const lower = text.toLowerCase();

    // Command 1: Mark / Complete Task
    if (lower.includes('mark') || lower.includes('complete') || lower.includes('done') || lower.includes('finish')) {
      const match = tasks.find(t => lower.includes(t.title.toLowerCase()));
      if (match) {
        toggleTask(match.id);
        speakReply(`Marked task "${match.title}" as completed! Great job.`);
        return;
      }
    }

    // Command 2: See / View / Show Items
    if (lower.includes('see') || lower.includes('view') || lower.includes('show') || lower.includes('remaining') || lower.includes('pending')) {
      if (lower.includes('meeting')) {
        const reply = events.length === 0 ? "You have no meetings scheduled for today." : `You have ${events.length} meeting${events.length > 1 ? 's' : ''} today: ${events.map(e => e.title).join(', ')}.`;
        speakReply(reply);
        return;
      } else if (lower.includes('habit')) {
        const reply = habits.length === 0 ? "You have no habits tracked." : `Your active habits are: ${habits.map(h => h.name).join(', ')}.`;
        speakReply(reply);
        return;
      } else {
        const pending = todayTasks.filter(t => !t.done);
        if (pending.length === 0) {
          speakReply("You have zero remaining tasks for today! Great job staying ahead.");
        } else {
          const titles = pending.slice(0, 3).map(t => t.title).join(', ');
          speakReply(`You have ${pending.length} task${pending.length > 1 ? 's' : ''} remaining today: ${titles}.`);
        }
        return;
      }
    }

    // Command 3: Create / Add Task or Habit
    if (lower.includes('add') || lower.includes('create') || lower.includes('remind')) {
      const cleanTitle = text.replace(/add task|create task|add|create|remind me to/gi, '').trim() || text;
      addTask({
        title: cleanTitle,
        priority: 'HIGH',
        category: 'WORK',
        dueDate: todayStr,
        done: false
      });
      speakReply(`Created task: ${cleanTitle}`);
      return;
    }

    // Command 4: Common Greetings / Small Talk
    if (lower.includes('how are you') || lower.includes('how r u') || lower.includes('hello') || lower.includes('hi ai') || lower.includes('who are you')) {
      const reply = "I'm doing fantastic, thank you! I'm your Productivity AI assistant, ready to help you organize your tasks, habits, and calendar today.";
      speakReply(reply);
      return;
    }

    // Command 5: Efficiency / Status Check
    if (lower.includes('efficiency') || lower.includes('status') || lower.includes('how am i doing') || lower.includes('progress')) {
      const reply = `Your overall efficiency rate is ${efficiencyRate}%. You have completed ${completedCount} out of ${totalTasks} total tasks.${completedToday > 0 ? ` Today you've completed ${completedToday} tasks.` : ''}`;
      speakReply(reply);
      return;
    }

    // Default: Answer ANY Voice Question via AI
    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          tasks,
          habits
        })
      });
      const data = await res.json();
      const reply = data.reply || "I'm here to help you get work done!";
      speakReply(reply);
    } catch (err) {
      speakReply(`I received your message: "${text}". Ready to assist!`);
    }
  };

  const speakReply = (replyText) => {
    setVoiceStatus(replyText);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(replyText);
      utterance.rate = 1.0;
      window.speechSynthesis.speak(utterance);
    }
  };

  useEffect(() => {
    setMounted(true);
    if (!loading && preferences.aiDailyTips) {
      fetchInsight();
    }
  }, [loading, preferences.aiDailyTips]);

  if (!mounted) return null;

  if (loading) {
    return (
      <>
        <PageHeader title="Workspace" />
        <div className="page-content">
          <DashboardSkeleton />
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeader title="Workspace" />

      {/* Instant Toast Feedback */}
      {toastMsg && (
        <div style={{
          position: 'fixed',
          top: '80px',
          right: '24px',
          background: '#34c759',
          color: 'white',
          padding: '12px 20px',
          borderRadius: '100px',
          fontWeight: 600,
          boxShadow: '0 8px 24px rgba(52, 199, 89, 0.4)',
          zIndex: 1000,
          animation: 'fadeIn 0.3s ease'
        }}>
          ✓ {toastMsg}
        </div>
      )}

      <div className="page-content">
        <div className={styles.dashboardContainer}>
          {/* ================= LEFT COLUMN ================= */}
          <div className={styles.leftCol}>
            {/* Greeting */}
            <div className={styles.greetingHeader}>
              <div className={styles.greetingAvatar} style={{ overflow: 'hidden' }}>
                {user?.avatar ? (
                  <img src={user.avatar} alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  user?.name ? user.name.charAt(0).toUpperCase() : 'V'
                )}
              </div>
              <h1 className={styles.greetingTitle}>Hey, {user?.name ? user.name.split(' ')[0] : 'Vishwam'}!</h1>
            </div>

            {/* AI Generated Insights Box */}
            {preferences?.aiDailyTips !== false && (
              <div className={styles.aiInsightsCard}>
                <div className={styles.aiInsightsHeader}>
                  <div className={styles.aiInsightsTitleRow}>
                    <span className={styles.aiSparkle}>✨</span>
                    <span className={styles.aiInsightsTitle}>AI Generated Insights</span>
                  </div>
                  <button 
                    className={styles.aiRefreshBtn} 
                    onClick={fetchInsight}
                    title="Refresh AI Insights"
                  >
                    🔄
                  </button>
                </div>
                <p className={styles.aiInsightsText}>{aiTip}</p>
              </div>
            )}

            {/* Big Efficiency Counter */}
            {preferences?.showEfficiencyWidget !== false && (
              <div className={styles.efficiencyBox}>
                <div className={styles.efficiencyNumber}>{efficiencyRate}%</div>
                <div className={styles.efficiencyLabel}>Current efficiency</div>
              </div>
            )}

            {/* Golden Sprint Metrics Card (Single Metric) */}
            {preferences?.showSprintMetrics !== false && (
              <div className={styles.metricsCard}>
                <div className={styles.metricsHeader}>
                  <span className={styles.metricsTitle}>Sprint Metrics</span>
                  <span className={styles.metricsTag}>Analytics</span>
                </div>
                <div className={styles.singleMetricValue}>{focusToday}h</div>
                <div className={styles.singleMetricLabel}>Focus Tracked Today</div>
              </div>
            )}
          </div>

          {/* ================= CENTER COLUMN ================= */}
          <div className={styles.centerCol}>
            <div className={styles.centerHeader}>
              <h2 className={styles.centerTitle}>Active Items</h2>
            </div>

            {/* Today's Tasks List Row */}
            <div className={styles.activeItemCard}>
              <div className={styles.itemTop}>
                <div className={styles.itemTitleRow}>
                  <span className={styles.itemIcon}>✅</span>
                  <span className={styles.itemTitle}>Today&apos;s Task List ({todayTasks.length})</span>
                </div>
                <span className="badge badge-teal">{todayTasks.length - completedCount} remaining</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {todayTasks.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '16px', color: 'var(--text-secondary)' }}>
                    No tasks remaining for today. Click Fast Commands to add one!
                  </div>
                ) : (
                  todayTasks.map((task) => (
                    <div
                      key={task.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '10px 14px',
                        background: 'var(--bg-surface)',
                        borderRadius: '12px',
                        cursor: 'pointer',
                        opacity: task.done ? 0.5 : 1
                      }}
                      onClick={() => toggleTask(task.id)}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span style={{ fontWeight: 'bold', color: task.done ? '#34c759' : '#888' }}>
                          {task.done ? '✓' : '○'}
                        </span>
                        <span style={{ textDecoration: task.done ? 'line-through' : 'none', fontWeight: 600 }}>
                          {task.title}
                        </span>
                      </div>
                      <span className={`badge ${
                        task.priority === 'HIGH' ? 'badge-rose' :
                        task.priority === 'MEDIUM' ? 'badge-amber' : 'badge-blue'
                      }`}>
                        {task.priority}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Today's Meetings Section */}
            <div className={styles.activeItemCard}>
              <div className={styles.itemTop}>
                <div className={styles.itemTitleRow}>
                  <span className={styles.itemIcon}>📅</span>
                  <span className={styles.itemTitle}>Today&apos;s Meetings ({events.length})</span>
                </div>
                <button 
                  className="btn btn-sm btn-secondary" 
                  onClick={() => { setSelectedEvent(null); setEventModalOpen(true); }}
                  style={{ borderRadius: '100px', fontSize: '0.75rem' }}
                >
                  + Schedule
                </button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {events.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '16px', color: 'var(--text-secondary)' }}>
                    No meetings scheduled for today.
                  </div>
                ) : (
                  events.map((ev) => (
                    <div
                      key={ev.id}
                      onClick={() => { setSelectedEvent(ev); setEventModalOpen(true); }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '12px 16px',
                        background: 'var(--bg-surface)',
                        borderRadius: '12px',
                        borderLeft: ev.done ? '4px solid #34c759' : '4px solid var(--accent-amber)',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                        opacity: ev.done ? 0.6 : 1
                      }}
                      title="Click to view details or toggle completion"
                    >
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
                          onClick={(e) => { e.stopPropagation(); toggleEvent(ev.id); }}
                          title={ev.done ? "Mark as pending" : "Mark meeting as completed"}
                        >
                          {ev.done ? '✓' : ''}
                        </button>
                        <div>
                          <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.9rem', textDecoration: ev.done ? 'line-through' : 'none' }}>
                            {ev.title}
                          </div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                            ⏰ {ev.time || '10:00 AM'} ({ev.date || 'Today'})
                          </div>
                        </div>
                      </div>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)' }}>{ev.done ? '✅ Done' : '📅 Details'}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* ================= RIGHT COLUMN ================= */}
          {(preferences?.showFastCommands !== false || preferences?.showVoiceAssistant !== false) && (
            <div className={styles.rightCol}>
              {/* Fast Commands Widget (Pre-built AI Tasks) */}
              {preferences?.showFastCommands !== false && (
                <div className={styles.fastCommandsCard}>
                  <div className={styles.fastHeader}>
                    <div className={styles.fastTitle}>
                      <span>⭐</span>
                      <span>Fast commands</span>
                    </div>
                    <button 
                      className={styles.addItemBtn} 
                      onClick={() => setModalOpen(true)}
                    >
                      + Add Item
                    </button>
                  </div>
                  <div className={styles.commandList}>
                    {FAST_COMMANDS.map((cmd, idx) => (
                      <div 
                        key={idx} 
                        className={styles.commandItem} 
                        onClick={() => handleAddFastCommand(cmd)}
                        title="Click to add directly to your task list"
                      >
                        <span>{cmd}</span>
                        <span className={styles.commandArrow}>▶</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Audio / AI Input Voice Box (Direct In-Dashboard Voice Chat) */}
              {preferences?.showVoiceAssistant !== false && (
                <div className={styles.audioInputCard}>
                  {isListening && (
                    <span className={styles.audioBadge}>
                      🔴 Recording...
                    </span>
                  )}
                  <div className={styles.audioPromptText}>
                    {voiceStatus}
                  </div>

                  {/* Audio Wave Visualizer */}
                  <div className={styles.audioWaveVisualizer}>
                    <div className={styles.waveBar} />
                    <div className={styles.waveBar} />
                    <div className={styles.waveBar} />
                    <div className={styles.waveBar} />
                    <div className={styles.waveBar} />
                    <div className={styles.waveBar} />
                    <div className={styles.waveBar} />
                    <div className={styles.waveBar} />
                    <div className={styles.waveBar} />
                  </div>

                  <button 
                    className={styles.audioMicBtn} 
                    onClick={() => startVoiceChat()}
                    style={{
                      background: isListening ? '#ff3b5c' : '#6161ff',
                      color: 'white',
                      border: 'none',
                      animation: isListening ? 'pulse 1s infinite' : 'none'
                    }}
                    title="Click to speak command directly on Dashboard"
                  >
                    🎙️
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Floating Action Button (FAB) */}
      <button
        className="fab"
        onClick={() => setFabOpen(!fabOpen)}
        aria-label="Quick add"
      >
        {fabOpen ? '✕' : '+'}
      </button>
      <div className={`fab-menu ${fabOpen ? 'open' : ''}`}>
        <div className="fab-menu-item">
          <span className="fab-menu-label" onClick={() => { setEventModalOpen(true); setFabOpen(false); }}>Add Meeting</span>
        </div>
        <div className="fab-menu-item">
          <span className="fab-menu-label" onClick={() => { setModalOpen(true); setFabOpen(false); }}>Add Task</span>
        </div>
      </div>

      {/* Modals */}
      {modalOpen && (
        <TaskModal isOpen={modalOpen} onClose={() => setModalOpen(false)} />
      )}
      {eventModalOpen && (
        <EventModal isOpen={eventModalOpen} onClose={() => setEventModalOpen(false)} initialData={selectedEvent} />
      )}
    </>
  );
}
