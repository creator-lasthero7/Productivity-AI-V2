'use client';

import { useState, useEffect, useRef } from 'react';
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

const DEFAULT_FAST_COMMANDS = [
  'Review session notes and extract key discussion insights',
  'Generate PDF report with finished items from this week',
  'Update timeline view based on revised action items in sprint',
  'Organize email inbox and file priority action items'
];

export default function DashboardPage() {
  const { tasks, habits, events, toggleTask, toggleEvent, addTask, addHabit, addGoal, addEvent, user, preferences, loading, goals } = useApp();
  const [fabOpen, setFabOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [eventModalOpen, setEventModalOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [aiTip, setAiTip] = useState('✨ Analyzing your stats...');
  const [fastCommands, setFastCommands] = useState(DEFAULT_FAST_COMMANDS);
  const [isGeneratingCmds, setIsGeneratingCmds] = useState(false);
  const [mounted, setMounted] = useState(false);
  
  // Voice State (Directly on Dashboard)
  const [isListening, setIsListening] = useState(false);
  const [isVoiceProcessing, setIsVoiceProcessing] = useState(false);
  const [voiceStatus, setVoiceStatus] = useState('Tap 🎙️ and speak a command...');
  const [toastMsg, setToastMsg] = useState('');
  const recognitionRef = useRef(null);

  // Filter tasks for today
  const todayStr = new Date().toISOString().split('T')[0];
  const todayTasks = tasks.filter(t => t.dueDate === todayStr);
  const completedToday = todayTasks.filter(t => t.done).length;

  // Real efficiency rate
  const totalTasks = tasks.length;
  const completedCount = tasks.filter(t => t.done).length;
  const efficiencyRate = totalTasks > 0
    ? Math.round((completedCount / totalTasks) * 100)
    : 0;

  // Calculate best streak & focus hours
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

  // Dynamic AI Fast Commands Generator
  const fetchAiFastCommands = async () => {
    setIsGeneratingCmds(true);
    try {
      const pendingTaskTitles = todayTasks.filter(t => !t.done).map(t => t.title).join(', ');
      const res = await fetch('/api/ai/insight', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'fast_commands',
          stats: {
            pendingTasks: pendingTaskTitles || 'None',
            completedTasks: completedCount,
            activeGoals: goals.map(g => g.title).join(', ')
          }
        })
      });
      const data = await res.json();
      if (data.commands && Array.isArray(data.commands) && data.commands.length > 0) {
        setFastCommands(data.commands.slice(0, 4));
      }
    } catch (err) {
      console.error('Fast command AI generation error:', err);
    } finally {
      setIsGeneratingCmds(false);
    }
  };

  // AI Task click handler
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

  // ── Dashboard Voice Chat ──────────────────────────────
  const startVoiceChat = (customText) => {
    const textToProcess = typeof customText === 'string' ? customText : null;
    if (textToProcess) {
      processVoiceCommand(textToProcess);
      return;
    }

    const SpeechRecognition = typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition);
    if (!SpeechRecognition) {
      alert('Voice recognition is not supported in this browser. Try Chrome or Edge!');
      return;
    }

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognitionRef.current = recognition;

    recognition.onstart = () => {
      setIsListening(true);
      setVoiceStatus('🎙️ Listening... speak your command now');
    };

    recognition.onresult = async (e) => {
      const text = e.results[0][0].transcript;
      recognition.stop();
      setIsListening(false);
      setVoiceStatus(`💬 You said: "${text}"`);
      await processVoiceCommand(text);
    };

    recognition.onnomatch = () => {
      setIsListening(false);
      setVoiceStatus("Couldn't catch that. Please try again!");
    };

    recognition.onerror = (event) => {
      setIsListening(false);
      if (event.error === 'no-speech') {
        setVoiceStatus('No speech detected. Tap mic and try again!');
      } else if (event.error === 'not-allowed') {
        setVoiceStatus('Microphone access denied. Enable mic permission in browser settings.');
      } else {
        setVoiceStatus(`Error: ${event.error}. Please try again.`);
      }
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    try {
      recognition.start();
    } catch (err) {
      setIsListening(false);
      setVoiceStatus('Failed to start mic. Please refresh and try again.');
    }
  };

  const processVoiceCommand = async (text) => {
    const lower = text.toLowerCase().trim();
    setIsVoiceProcessing(true);

    try {
      if ((lower.includes('mark') || lower.includes('complete') || lower.includes('finish') || lower.includes('done with')) && !lower.includes('not done')) {
        const match = tasks.find(t => lower.includes(t.title.toLowerCase().trim()));
        if (match) {
          toggleTask(match.id);
          speakReply(`✅ Marked "${match.title}" as completed! Great job.`);
          return;
        }
      }

      if (lower.includes('efficiency') || lower.includes('progress') || lower.includes('how am i doing') || lower.includes('my status')) {
        const reply = `Your efficiency is ${efficiencyRate}%. You've completed ${completedCount} of ${totalTasks} total tasks.${completedToday > 0 ? ` Today you finished ${completedToday}.` : ''}`;
        speakReply(reply);
        return;
      }

      if ((lower.includes('show') || lower.includes('list') || lower.includes('what are') || lower.includes('tell me') || lower.includes('read')) && (lower.includes('task') || lower.includes('meeting') || lower.includes('habit') || lower.includes('remaining') || lower.includes('pending'))) {
        if (lower.includes('meeting') || lower.includes('event')) {
          const reply = events.length === 0 ? 'You have no meetings scheduled.' : `You have ${events.length} meeting${events.length > 1 ? 's' : ''}: ${events.slice(0, 3).map(e => e.title).join(', ')}.`;
          speakReply(reply);
        } else if (lower.includes('habit')) {
          const reply = habits.length === 0 ? 'You have no habits tracked.' : `Your habits are: ${habits.map(h => h.name).join(', ')}.`;
          speakReply(reply);
        } else {
          const pending = todayTasks.filter(t => !t.done);
          if (pending.length === 0) {
            speakReply("You're all caught up! No remaining tasks for today. Amazing work! 🎉");
          } else {
            speakReply(`You have ${pending.length} task${pending.length > 1 ? 's' : ''} remaining: ${pending.slice(0, 3).map(t => t.title).join(', ')}.`);
          }
        }
        return;
      }

      setVoiceStatus('🤖 AI is thinking...');
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, tasks, habits, goals, events })
      });

      if (!res.ok) throw new Error('AI request failed');

      const data = await res.json();
      const reply = data.reply || "I've processed your request!";
      const actionList = data.actions || [];

      let actionsExecuted = 0;
      actionList.forEach((act) => {
        if (!act || act.type === 'NONE') return;
        if (act.type === 'CREATE_TASK' && act.payload?.title) {
          addTask({
            title: act.payload.title,
            priority: act.payload.priority || 'MEDIUM',
            category: act.payload.category || 'Work',
            dueDate: act.payload.dueDate || todayStr,
            dueTime: act.payload.dueTime || '12:00 PM',
            marker: { type: 'EMOJI', value: '📝' },
            subtasks: []
          });
          actionsExecuted++;
        } else if (act.type === 'CREATE_HABIT' && act.payload?.name) {
          addHabit && addHabit({ name: act.payload.name, emoji: act.payload.emoji || '🔥', target: act.payload.target || 7 });
          actionsExecuted++;
        } else if (act.type === 'CREATE_GOAL' && act.payload?.title) {
          addGoal && addGoal({ title: act.payload.title, category: act.payload.category || 'Career', targetDate: act.payload.targetDate || new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0], milestones: [] });
          actionsExecuted++;
        } else if (act.type === 'CREATE_MEETING' && act.payload?.title) {
          addEvent && addEvent({ title: act.payload.title, date: act.payload.date || todayStr, time: act.payload.time || '10:00 AM', type: 'meeting', done: false });
          actionsExecuted++;
        } else if (act.type === 'COMPLETE_TASK' && act.payload?.id) {
          toggleTask(Number(act.payload.id));
          actionsExecuted++;
        }
      });

      speakReply(reply);
      if (actionsExecuted > 0) {
        setToastMsg(`✅ ${actionsExecuted} action${actionsExecuted > 1 ? 's' : ''} completed!`);
        setTimeout(() => setToastMsg(''), 3500);
      }
    } catch (err) {
      console.error('Voice command error:', err);
      speakReply("Sorry, I had trouble processing that. Please try again!");
    } finally {
      setIsVoiceProcessing(false);
    }
  };

  const speakReply = (replyText) => {
    setVoiceStatus(replyText);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(replyText.replace(/[📝✅🎙️💬🤖🎉]/g, ''));
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      window.speechSynthesis.speak(utterance);
    }
  };

  useEffect(() => {
    setMounted(true);
    if (!loading && preferences.aiDailyTips) {
      fetchInsight();
      fetchAiFastCommands();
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
          
          {/* ================= SECTION 1: TOP / INITIAL VIEW (FITS 100% IN VIEWPORT) ================= */}
          <div className={styles.firstSection}>
            {/* Top Row: User Greeting (Left) & AI Insights (Right - Full Remaining Width) */}
            <div className={styles.topRow}>
              <div className={styles.greetingBox}>
                <div className={styles.greetingAvatar} style={{ overflow: 'hidden' }}>
                  {user?.avatar ? (
                    <img src={user.avatar} alt="Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    user?.name ? user.name.charAt(0).toUpperCase() : 'V'
                  )}
                </div>
                <div className={styles.greetingTextGroup}>
                  <span className={styles.greetingSub}>{getGreeting()}</span>
                  <h1 className={styles.greetingTitle}>Hey, {user?.name ? user.name.split(' ')[0] : 'Vishwam'}!</h1>
                </div>
              </div>

              {/* AI Generated Insights Card */}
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
            </div>

            {/* Today's Remaining Tasks & Meetings (Inner Scrollable Agenda Grid) */}
            <div className={styles.todayAgendaGrid}>
              {/* Today's Tasks List Card */}
              <div className={styles.activeItemCard}>
                <div className={styles.itemTop}>
                  <div className={styles.itemTitleRow}>
                    <span className={styles.itemIcon}>✅</span>
                    <span className={styles.itemTitle}>Today&apos;s Task List ({todayTasks.length})</span>
                  </div>
                  <span className="badge badge-teal">{Math.max(0, todayTasks.length - completedToday)} remaining</span>
                </div>
                
                {/* Scrollable Tasks Container */}
                <div className={styles.itemListScroll}>
                  {todayTasks.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '16px', color: 'var(--text-secondary)' }}>
                      No tasks remaining for today. Click Fast Commands below to add one!
                    </div>
                  ) : (
                    todayTasks.map((task) => (
                      <div
                        key={task.id}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '8px 12px',
                          background: 'var(--bg-surface)',
                          borderRadius: '10px',
                          cursor: 'pointer',
                          opacity: task.done ? 0.5 : 1
                        }}
                        onClick={() => toggleTask(task.id)}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                          <span style={{ fontWeight: 'bold', color: task.done ? '#34c759' : '#888' }}>
                            {task.done ? '✓' : '○'}
                          </span>
                          <span style={{ textDecoration: task.done ? 'line-through' : 'none', fontWeight: 600, fontSize: '0.85rem' }} className="truncate">
                            {task.title}
                          </span>
                        </div>
                        <span className={`badge ${
                          task.priority === 'HIGH' ? 'badge-rose' :
                          task.priority === 'MEDIUM' ? 'badge-amber' : 'badge-blue'
                        }`} style={{ fontSize: '0.65rem', padding: '2px 6px' }}>
                          {task.priority}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Today's Meetings Card */}
              <div className={styles.activeItemCard}>
                <div className={styles.itemTop}>
                  <div className={styles.itemTitleRow}>
                    <span className={styles.itemIcon}>📅</span>
                    <span className={styles.itemTitle}>Today&apos;s Meetings ({events.length})</span>
                  </div>
                  <button 
                    className="btn btn-sm btn-secondary" 
                    onClick={() => { setSelectedEvent(null); setEventModalOpen(true); }}
                    style={{ borderRadius: '100px', fontSize: '0.725rem', padding: '4px 10px' }}
                  >
                    + Schedule
                  </button>
                </div>

                {/* Scrollable Meetings Container */}
                <div className={styles.itemListScroll}>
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
                          padding: '8px 12px',
                          background: 'var(--bg-surface)',
                          borderRadius: '10px',
                          borderLeft: ev.done ? '4px solid #34c759' : '4px solid var(--accent-amber)',
                          cursor: 'pointer',
                          transition: 'all 0.2s ease',
                          opacity: ev.done ? 0.6 : 1
                        }}
                        title="Click to view details or toggle completion"
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                          <button
                            type="button"
                            style={{
                              background: ev.done ? '#34c759' : 'transparent',
                              border: ev.done ? 'none' : '1px solid var(--text-tertiary)',
                              color: 'white',
                              width: '20px',
                              height: '20px',
                              borderRadius: '5px',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontWeight: 'bold',
                              fontSize: '0.75rem',
                              flexShrink: 0
                            }}
                            onClick={(e) => { e.stopPropagation(); toggleEvent(ev.id); }}
                            title={ev.done ? "Mark as pending" : "Mark meeting as completed"}
                          >
                            {ev.done ? '✓' : ''}
                          </button>
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.85rem', textDecoration: ev.done ? 'line-through' : 'none' }} className="truncate">
                              {ev.title}
                            </div>
                            <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>
                              ⏰ {ev.time || '10:00 AM'} ({ev.date || 'Today'})
                            </div>
                          </div>
                        </div>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', flexShrink: 0 }}>{ev.done ? '✅ Done' : '📅 Details'}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* AI Voice Chat Assistant Box (100% Fully Visible in Initial Viewport) */}
            {preferences?.showVoiceAssistant !== false && (
              <div className={styles.voiceAssistantSection}>
                <div className={styles.audioInputCard}>
                  {isListening && (
                    <span className={styles.audioBadge} style={{ background: 'rgba(217,4,41,0.15)', color: '#D90429', border: '1px solid rgba(217,4,41,0.35)' }}>
                      🔴 Listening...
                    </span>
                  )}
                  {isVoiceProcessing && !isListening && (
                    <span className={styles.audioBadge} style={{ background: 'rgba(255,200,87,0.15)', color: 'var(--color-primary)', border: '1px solid rgba(255,200,87,0.35)' }}>
                      🤖 Processing...
                    </span>
                  )}

                  <div className={styles.audioPromptText} style={{
                    minHeight: '2.2em',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                  }}>
                    {voiceStatus}
                  </div>

                  <div className={styles.audioWaveVisualizer} style={{
                    opacity: (isListening || isVoiceProcessing) ? 1 : 0.35,
                    transition: 'opacity 0.3s ease'
                  }}>
                    {[...Array(12)].map((_, i) => (
                      <div
                        key={i}
                        className={styles.waveBar}
                        style={{
                          animationPlayState: (isListening || isVoiceProcessing) ? 'running' : 'paused',
                          animationDelay: `${i * 0.1}s`
                        }}
                      />
                    ))}
                  </div>

                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center', justifyContent: 'center' }}>
                    <button
                      className={styles.audioMicBtn}
                      onClick={() => startVoiceChat()}
                      disabled={isVoiceProcessing}
                      style={{
                        background: isListening ? '#D90429' : isVoiceProcessing ? 'var(--color-secondary)' : 'var(--color-primary)',
                        color: '#1a1a1a',
                        border: 'none',
                        animation: isListening ? 'pulse 1s infinite' : 'none',
                        opacity: isVoiceProcessing ? 0.7 : 1,
                        cursor: isVoiceProcessing ? 'not-allowed' : 'pointer',
                        fontSize: '1.3rem',
                        transition: 'all 0.25s ease'
                      }}
                      title={isListening ? 'Click to stop recording' : 'Click to speak a command'}
                    >
                      {isListening ? '⏹️' : isVoiceProcessing ? '⏳' : '🎙️'}
                    </button>
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '10px', justifyContent: 'center' }}>
                    {[
                      { label: '📋 My tasks', text: 'show my remaining tasks' },
                      { label: '📈 Status', text: 'my status' },
                      { label: '📅 Meetings', text: 'show my meetings' },
                    ].map((p) => (
                      <button
                        key={p.text}
                        onClick={() => startVoiceChat(p.text)}
                        disabled={isListening || isVoiceProcessing}
                        style={{
                          background: 'var(--bg-surface)',
                          border: '1px solid var(--card-border)',
                          borderRadius: '20px',
                          padding: '4px 12px',
                          fontSize: '0.75rem',
                          color: 'var(--text-secondary)',
                          cursor: 'pointer',
                          opacity: (isListening || isVoiceProcessing) ? 0.5 : 1,
                          transition: 'all 0.2s ease'
                        }}
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* ================= SECTION 2: ON SCROLL VIEW ================= */}
          <div className={styles.secondSection}>
            {/* Fast Commands Card (Dynamically Generated by AI) */}
            {preferences?.showFastCommands !== false && (
              <div className={styles.fastCommandsCard}>
                <div className={styles.fastHeader}>
                  <div className={styles.fastTitle}>
                    <span>✨</span>
                    <span>AI Fast Commands</span>
                  </div>
                  <button 
                    className={styles.addItemBtn} 
                    onClick={fetchAiFastCommands}
                    disabled={isGeneratingCmds}
                    title="Generate new AI Fast Commands"
                    style={{ transform: isGeneratingCmds ? 'rotate(180deg)' : 'none' }}
                  >
                    🔄
                  </button>
                </div>
                <div className={styles.commandList}>
                  {fastCommands.map((cmd, idx) => (
                    <div 
                      key={idx} 
                      className={styles.commandItem} 
                      onClick={() => handleAddFastCommand(cmd)}
                      title="Click to add directly to your task list"
                    >
                      <span className="truncate">{cmd}</span>
                      <span className={styles.commandArrow}>▶</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Current Efficiency Card */}
            {preferences?.showEfficiencyWidget !== false && (
              <div className={styles.efficiencyCard}>
                <div className={styles.efficiencyHeader}>
                  <span className={styles.efficiencyTitle}>⚡ Productivity Score</span>
                  <span className={styles.efficiencyBadge}>Realtime</span>
                </div>
                <div>
                  <div className={styles.efficiencyNumber}>{efficiencyRate}%</div>
                  <div className={styles.efficiencyLabel}>Current Efficiency</div>
                  <div className={styles.efficiencySubtext}>
                    {completedCount} of {totalTasks} total tasks completed
                  </div>
                  <div className={styles.efficiencyProgressBar}>
                    <div className={styles.efficiencyProgressFill} style={{ width: `${Math.min(100, Math.max(0, efficiencyRate))}%` }} />
                  </div>
                </div>
              </div>
            )}

            {/* Sprint Metrics Card (Enriched Analytics Grid) */}
            {preferences?.showSprintMetrics !== false && (
              <div className={styles.metricsCard}>
                <div className={styles.metricsHeader}>
                  <span className={styles.metricsTitle}>🚀 Sprint Metrics</span>
                  <span className={styles.metricsTag}>Analytics</span>
                </div>
                <div className={styles.metricsGrid}>
                  <div className={styles.metricTile}>
                    <span className={styles.metricTileVal}>{focusToday}h</span>
                    <span className={styles.metricTileLabel}>Focus Today</span>
                  </div>
                  <div className={styles.metricTile}>
                    <span className={styles.metricTileVal}>{bestStreak}d</span>
                    <span className={styles.metricTileLabel}>Best Streak</span>
                  </div>
                  <div className={styles.metricTile}>
                    <span className={styles.metricTileVal}>{completedToday}/{todayTasks.length}</span>
                    <span className={styles.metricTileLabel}>Today Done</span>
                  </div>
                  <div className={styles.metricTile}>
                    <span className={styles.metricTileVal}>{efficiencyRate}%</span>
                    <span className={styles.metricTileLabel}>Efficiency</span>
                  </div>
                </div>
              </div>
            )}
          </div>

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
