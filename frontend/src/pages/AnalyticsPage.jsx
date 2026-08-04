import React from 'react';
import PageHeader from '../components/layout/PageHeader.jsx';
import { useApp } from '../context/AppContext.jsx';

export default function AnalyticsPage() {
  const { tasks, habits, goals, sendEmailReport } = useApp();

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.done).length;
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const downloadReport = () => {
    const reportText = `PRODUCTIVITY REPORT SUMMARY
----------------------------
Total Tasks: ${totalTasks}
Completed Tasks: ${completedTasks} (${completionRate}%)
Active Habits Tracked: ${habits.length}
Active Goals Tracked: ${goals.length}

Generated on: ${new Date().toLocaleString()}
`;
    const blob = new Blob([reportText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `productivity-report-${Date.now()}.txt`;
    link.click();
  };

  return (
    <div className="page-content page-enter">
      <PageHeader
        title="Analytics & Progress Reports 📊"
        actions={
          <>
            <button className="btn btn-secondary" onClick={sendEmailReport}>
              ✉️ Email Summary Report
            </button>
            <button className="btn btn-primary" onClick={downloadReport}>
              📥 Download Report
            </button>
          </>
        }
      />

      {/* High-level metrics */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 'var(--space-4)', marginBottom: 'var(--space-6)' }}>
        <div className="glass-card">
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Completion Rate</div>
          <div style={{ fontSize: '2.2rem', fontWeight: 800, color: 'var(--accent-teal)', margin: '4px 0' }}>{completionRate}%</div>
          <div className="progress-bar">
            <div className="progress-bar-fill" style={{ width: `${completionRate}%`, background: 'var(--accent-teal)' }} />
          </div>
        </div>

        <div className="glass-card">
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Total Tasks Logged</div>
          <div style={{ fontSize: '2.2rem', fontWeight: 800, color: 'var(--accent-orange)', margin: '4px 0' }}>{totalTasks}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>{completedTasks} completed</div>
        </div>

        <div className="glass-card">
          <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Habits Consistency</div>
          <div style={{ fontSize: '2.2rem', fontWeight: 800, color: 'var(--accent-purple)', margin: '4px 0' }}>{habits.length}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>Active streaks</div>
        </div>
      </div>

      {/* Velocity Breakdown */}
      <div className="glass-card">
        <h3 style={{ marginBottom: 'var(--space-4)' }}>Weekly Activity Summary</h3>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: 'var(--space-4)' }}>
          Your task completion rate is currently at <strong>{completionRate}%</strong>. Keep updating your daily habits to build sustained streak momentum!
        </p>

        <div style={{ display: 'flex', gap: 'var(--space-4)' }}>
          <button className="btn btn-primary" onClick={downloadReport}>
            📄 Export Text/CSV Summary
          </button>
          <button className="btn btn-secondary" onClick={sendEmailReport}>
            ✉️ Send Report to Email
          </button>
        </div>
      </div>
    </div>
  );
}
