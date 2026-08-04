'use client';

import { useState } from 'react';
import PageHeader from '@/components/layout/PageHeader';
import { useApp } from '@/context/AppContext';
import styles from './goals.module.css';

const presetEmojis = ['🚀', '📖', '🏅', '💼', '🏡', '💵', '🎨', '🧠', '🎓', '✈️', '💻', '🩺'];

export default function GoalsPage() {
  const { goals, addGoal, updateGoal, toggleMilestone } = useApp();
  
  // Creation form state
  const [showCreator, setShowCreator] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Career');
  const [selectedEmoji, setSelectedEmoji] = useState(presetEmojis[0]);
  
  // Active Goal Progress Modal State
  const [activeGoal, setActiveGoal] = useState(null);
  const [goalProgressVal, setGoalProgressVal] = useState(0);

  // Milestones local state for form
  const [milestones, setMilestones] = useState([]);
  const [newMilestoneTitle, setNewMilestoneTitle] = useState('');

  const handleAddMilestone = (e) => {
    e.preventDefault();
    if (!newMilestoneTitle.trim()) return;
    setMilestones([
      ...milestones,
      { id: Date.now() + Math.random(), title: newMilestoneTitle.trim(), done: false }
    ]);
    setNewMilestoneTitle('');
  };

  const handleRemoveMilestone = (id) => {
    setMilestones(milestones.filter((m) => m.id !== id));
  };

  const handleCreateGoal = (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    addGoal({
      title: title.trim(),
      category,
      emoji: selectedEmoji,
      milestones,
    });

    setTitle('');
    setMilestones([]);
    setShowCreator(false);
  };

  const handleOpenGoalProgress = (goal) => {
    setActiveGoal(goal);
    setGoalProgressVal(goal.progress || 0);
  };

  const handleSaveGoalProgress = () => {
    if (!activeGoal) return;
    updateGoal(activeGoal.id, {
      progress: Number(goalProgressVal),
      done: Number(goalProgressVal) === 100
    });
    setActiveGoal(null);
  };

  return (
    <>
      <PageHeader
        title="Goals"
        actions={
          <button
            className="btn btn-primary"
            onClick={() => setShowCreator(!showCreator)}
          >
            {showCreator ? 'Cancel' : '+ New Goal'}
          </button>
        }
      />

      <div className={`page-content ${styles.goalsPage}`}>
        {/* Creator Panel */}
        {showCreator && (
          <div className={`glass-card ${styles.creatorCard} page-enter`}>
            <h3>Set Productivity Goal</h3>
            <form onSubmit={handleCreateGoal} className={styles.form}>
              <div className={styles.formGroup}>
                <label className={styles.label}>Goal Title</label>
                <input
                  type="text"
                  placeholder="e.g. Master React, Save $10K, Run Half Marathon..."
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className={styles.input}
                  required
                />
              </div>

              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label className={styles.label}>Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className={styles.select}
                  >
                    <option value="Career">💼 Career</option>
                    <option value="Personal">🏡 Personal</option>
                    <option value="Fitness">🏋️ Fitness</option>
                    <option value="Finance">💵 Finance</option>
                    <option value="Education">🎓 Education</option>
                  </select>
                </div>

                <div className={styles.formGroup}>
                  <label className={styles.label}>Emoji Icon</label>
                  <div className={styles.emojiList}>
                    {presetEmojis.map((emoji) => (
                      <button
                        key={emoji}
                        type="button"
                        className={`${styles.emojiBtn} ${selectedEmoji === emoji ? styles.selectedEmoji : ''}`}
                        onClick={() => setSelectedEmoji(emoji)}
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Milestones dynamic list inside goal creator */}
              <div className={styles.formGroup}>
                <label className={styles.label}>Goal Milestones (Key Results)</label>
                <div className={styles.milestoneInputRow}>
                  <input
                    type="text"
                    placeholder="Add milestone step..."
                    value={newMilestoneTitle}
                    onChange={(e) => setNewMilestoneTitle(e.target.value)}
                    className={styles.milestoneInput}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddMilestone(e);
                      }
                    }}
                  />
                  <button
                    type="button"
                    onClick={handleAddMilestone}
                    className="btn btn-secondary"
                  >
                    +
                  </button>
                </div>

                {milestones.length > 0 && (
                  <div className={styles.creatorMilestonesList}>
                    {milestones.map((m) => (
                      <div key={m.id} className={styles.creatorMilestoneItem}>
                        <span>{m.title}</span>
                        <button
                          type="button"
                          className={styles.removeMilestoneBtn}
                          onClick={() => handleRemoveMilestone(m.id)}
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className={styles.formActions}>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => setShowCreator(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary btn-sm">
                  Create Goal 🎯
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Goals Listing */}
        {goals.length === 0 ? (
          <div className={`glass-card ${styles.emptyState} page-enter`}>
            <div className={styles.emptyIcon}>🎯</div>
            <h3>No Goals set yet</h3>
            <p>Break down big ambitions! Design your first goal layout above.</p>
            <button className="btn btn-secondary btn-sm" onClick={() => setShowCreator(true)}>
              Define Goal
            </button>
          </div>
        ) : (
          <div className={`${styles.goalsGrid} stagger-children`}>
            {goals.map((goal, index) => (
              <div
                key={goal.id}
                className={`glass-card ${styles.goalCard} page-enter`}
                style={{ animationDelay: `${index * 50}ms`, cursor: 'pointer' }}
                onClick={() => handleOpenGoalProgress(goal)}
                title="Click goal to update completion progress"
              >
                <div className={styles.cardHeader}>
                  <div className={styles.goalEmojiBg}>
                    <span className={styles.goalEmoji}>{goal.emoji}</span>
                  </div>
                  <div className={styles.goalHeaderInfo}>
                    <h3 className={styles.goalTitleText}>{goal.title}</h3>
                    <span className={`badge badge-purple ${styles.goalCategory}`}>{goal.category}</span>
                  </div>
                  <div className={styles.progressCircleContainer}>
                    <div className={styles.progressPercentage}>{goal.progress}%</div>
                  </div>
                </div>

                {/* Progress bar */}
                <div className={styles.progressBarWrapper}>
                  <div className="progress-bar" style={{ height: '6px' }}>
                    <div
                      className="progress-bar-fill"
                      style={{
                        width: `${goal.progress}%`,
                        background: goal.progress === 100 ? 'var(--gradient-teal)' : 'var(--gradient-purple)',
                      }}
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '10px', fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>
                  <span>🎯 Click to adjust progress</span>
                  <span>{goal.progress === 100 ? '✅ Completed' : 'In Progress'}</span>
                </div>

                {/* Milestones Checklist */}
                {goal.milestones?.length > 0 && (
                  <div className={styles.milestonesSection} onClick={(e) => e.stopPropagation()}>
                    <div className={styles.milestonesHeader}>Milestones Tracker</div>
                    <div className={styles.milestonesList}>
                      {goal.milestones.map((m) => (
                        <div
                          key={m.id}
                          className={`${styles.milestoneItem} ${m.done ? styles.milestoneDone : ''}`}
                          onClick={() => toggleMilestone(goal.id, m.id)}
                        >
                          <div className={`${styles.milestoneCheckbox} ${m.done ? styles.milestoneChecked : ''}`}>
                            {m.done && '✓'}
                          </div>
                          <span className={styles.milestoneTitle}>{m.title}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Goal Progress Adjustment Modal */}
      {activeGoal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)', zIndex: 99999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }} onClick={() => setActiveGoal(null)}>
          <div className="glass-card page-enter" style={{ maxWidth: '440px', width: '100%', padding: '24px' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
              <span style={{ fontSize: '2rem' }}>{activeGoal.emoji}</span>
              <div>
                <h3 style={{ margin: 0, color: 'var(--text-primary)' }}>{activeGoal.title}</h3>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{activeGoal.category}</span>
              </div>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '8px' }}>
                Goal Progress: {goalProgressVal}%
              </label>
              <input
                type="range"
                min="0"
                max="100"
                step="5"
                value={goalProgressVal}
                onChange={(e) => setGoalProgressVal(Number(e.target.value))}
                style={{ width: '100%', accentColor: '#6161ff', cursor: 'pointer' }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px', marginTop: '12px' }}>
                {[25, 50, 75, 100].map((val) => (
                  <button
                    key={val}
                    type="button"
                    className="btn btn-sm btn-secondary"
                    style={{ flex: 1, fontSize: '0.75rem' }}
                    onClick={() => setGoalProgressVal(val)}
                  >
                    {val === 100 ? '🎉 100%' : `${val}%`}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
              <button className="btn btn-ghost" onClick={() => setActiveGoal(null)}>
                Cancel
              </button>
              <button className="btn btn-primary" onClick={handleSaveGoalProgress}>
                Save Progress
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
