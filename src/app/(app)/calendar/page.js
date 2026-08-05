'use client';

import { useState, useEffect } from 'react';
import PageHeader from '@/components/layout/PageHeader';
import { useApp } from '@/context/AppContext';
import TaskModal from '@/components/dashboard/TaskModal';
import { CalendarSkeleton } from '@/components/layout/SkeletonLoader';
import styles from './calendar.module.css';

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const WEEKDAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

import EventModal from '@/components/dashboard/EventModal';

export default function CalendarPage() {
  const { tasks, events, loading } = useApp();
  
  const [currentDate, setCurrentDate] = useState(new Date(2026, 5, 25));
  
  useEffect(() => {
    setCurrentDate(new Date());
  }, []);

  const [currentView, setCurrentView] = useState('MONTH');
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [modalOpen, setModalOpen] = useState(false);
  const [eventModalOpen, setEventModalOpen] = useState(false);
  const [choiceModalOpen, setChoiceModalOpen] = useState(false);
  const [modalPreFilledDate, setModalPreFilledDate] = useState('');

  if (loading) {
    return (
      <>
        <PageHeader title="Calendar" />
        <div className="page-content">
          <CalendarSkeleton />
        </div>
      </>
    );
  }

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayIndex = new Date(year, month, 1).getDay();
  
  const prevMonthDays = new Date(year, month, 0).getDate();
  const paddingDays = [];
  for (let i = firstDayIndex - 1; i >= 0; i--) {
    paddingDays.push({
      day: prevMonthDays - i,
      month: month === 0 ? 11 : month - 1,
      year: month === 0 ? year - 1 : year,
      isCurrentMonth: false,
    });
  }

  const currentDays = [];
  for (let i = 1; i <= daysInMonth; i++) {
    currentDays.push({
      day: i,
      month,
      year,
      isCurrentMonth: true,
    });
  }

  const totalSlots = 42;
  const nextMonthPaddingCount = totalSlots - (paddingDays.length + currentDays.length);
  const nextDays = [];
  for (let i = 1; i <= nextMonthPaddingCount; i++) {
    nextDays.push({
      day: i,
      month: month === 11 ? 0 : month + 1,
      year: month === 11 ? year + 1 : year,
      isCurrentMonth: false,
    });
  }

  const allCalendarDays = [...paddingDays, ...currentDays, ...nextDays];

  const formatDateKey = (y, m, d) => {
    const mm = String(m + 1).padStart(2, '0');
    const dd = String(d).padStart(2, '0');
    return `${y}-${mm}-${dd}`;
  };

  const prevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const isPastDate = (y, m, d) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const target = new Date(y, m, d, 0, 0, 0, 0);
    return target < today;
  };

  const handleDayClick = (dayObj) => {
    const selected = new Date(dayObj.year, dayObj.month, dayObj.day);
    setSelectedDate(selected);

    if (isPastDate(dayObj.year, dayObj.month, dayObj.day)) {
      alert("🔒 Cannot schedule new tasks or meetings for past dates.");
      return;
    }

    const dateStr = formatDateKey(dayObj.year, dayObj.month, dayObj.day);
    setModalPreFilledDate(dateStr);
    setChoiceModalOpen(true);
  };

  const getDayItems = (y, m, d) => {
    const dateStr = formatDateKey(y, m, d);
    const dayTasks = tasks.filter((t) => t.dueDate === dateStr);
    const dayEvents = events.filter((e) => e.date === dateStr);
    return {
      tasks: dayTasks,
      events: dayEvents,
      all: [...dayTasks.map(t => ({ ...t, itemType: 'task' })), ...dayEvents.map(e => ({ ...e, itemType: 'event' }))]
    };
  };

  const isToday = (y, m, d) => {
    const today = new Date();
    return today.getDate() === d && today.getMonth() === m && today.getFullYear() === y;
  };

  const isSelected = (y, m, d) => {
    return selectedDate.getDate() === d && selectedDate.getMonth() === m && selectedDate.getFullYear() === y;
  };

  const selectedDateKey = formatDateKey(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate());
  const selectedDayItems = getDayItems(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate());

  return (
    <>
      <PageHeader
        title="Calendar"
        actions={
          <div className={styles.headerActions}>
            <div className={styles.viewToggles}>
              {['MONTH', 'WEEK', 'DAY'].map((v) => (
                <button
                  key={v}
                  className={`${styles.viewToggle} ${currentView === v ? styles.activeView : ''}`}
                  onClick={() => setCurrentView(v)}
                >
                  {v}
                </button>
              ))}
            </div>
            <button
              className="btn btn-primary"
              onClick={() => {
                setModalPreFilledDate(selectedDateKey);
                setChoiceModalOpen(true);
              }}
            >
              + Quick Add for Selected Date
            </button>
          </div>
        }
      />

      <div className={`page-content ${styles.calendarPage}`}>
        {/* Calendar Navigation Bar */}
        <div className={`glass-card ${styles.navBar}`}>
          <div className={styles.navLeft}>
            <button className="btn btn-ghost btn-sm" onClick={prevMonth}>
              ← Prev
            </button>
            <h2 className={styles.monthTitle}>
              {MONTH_NAMES[month]} {year}
            </h2>
            <button className="btn btn-ghost btn-sm" onClick={nextMonth}>
              Next →
            </button>
          </div>

          <button
            className="btn btn-secondary btn-sm"
            onClick={() => {
              setCurrentDate(new Date());
              setSelectedDate(new Date());
            }}
          >
            Today
          </button>
        </div>

        {currentView === 'MONTH' && (
          <div className={`glass-card ${styles.monthGridCard} page-enter`}>
            <div className={styles.weekdaysHeader}>
              {WEEKDAY_NAMES.map((w) => (
                <div key={w} className={styles.weekdayCol}>
                  {w}
                </div>
              ))}
            </div>

            <div className={styles.daysGrid}>
              {allCalendarDays.map((dayObj, index) => {
                const dayItems = getDayItems(dayObj.year, dayObj.month, dayObj.day);
                const isDayToday = isToday(dayObj.year, dayObj.month, dayObj.day);
                const isDaySelected = isSelected(dayObj.year, dayObj.month, dayObj.day);
                const isPast = isPastDate(dayObj.year, dayObj.month, dayObj.day);

                return (
                  <div
                    key={index}
                    className={`${styles.dayCell} ${
                      !dayObj.isCurrentMonth ? styles.paddedCell : ''
                    } ${isDayToday ? styles.todayCell : ''} ${
                      isDaySelected ? styles.selectedCell : ''
                    }`}
                    style={isPast ? { opacity: 0.55, cursor: 'not-allowed' } : {}}
                    onClick={() => handleDayClick(dayObj)}
                  >
                    <span className={styles.dayNum}>
                      {dayObj.day} {isPast && <span style={{ fontSize: '0.65rem', opacity: 0.6, marginLeft: '2px' }} title="Past date — locked for scheduling">🔒</span>}
                    </span>
                    <div className={styles.cellItems}>
                      {dayItems.all.slice(0, 3).map((item, idx) => (
                        <div
                          key={idx}
                          className={`${styles.cellItem} ${item.done ? styles.cellItemDone : ''}`}
                        >
                          {item.itemType === 'task' ? (
                            <>
                              {(!item.marker || item.marker.type === 'EMOJI') ? (
                                <span className={styles.markerMini}>{item.marker?.value || '📌'}</span>
                              ) : (
                                <span
                                  className={styles.colorMini}
                                  style={{ backgroundColor: item.marker.value || 'var(--color-primary)' }}
                                />
                              )}
                              <span className={styles.itemTitle}>{item.title}</span>
                            </>
                          ) : (
                            <>
                              <span className={styles.markerMini}>📅</span>
                              <span className={styles.itemTitle}>{item.title}</span>
                            </>
                          )}
                        </div>
                      ))}
                      {dayItems.all.length > 3 && (
                        <div className={styles.moreItemsBadge}>
                          +{dayItems.all.length - 3} more
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {currentView === 'WEEK' && (
          <div className={`${styles.weekViewContainer} stagger-children`}>
            {Array.from({ length: 7 }).map((_, idx) => {
              const startOfWeek = new Date(selectedDate);
              const dayOfWeek = selectedDate.getDay();
              startOfWeek.setDate(selectedDate.getDate() - dayOfWeek + idx);
              
              const wY = startOfWeek.getFullYear();
              const wM = startOfWeek.getMonth();
              const wD = startOfWeek.getDate();
              const items = getDayItems(wY, wM, wD);
              const isWToday = isToday(wY, wM, wD);
              
              return (
                <div
                  key={idx}
                  className={`glass-card ${styles.weekDayCard} ${isWToday ? styles.todayWeekCard : ''} page-enter`}
                  onClick={() => handleDayClick({ year: wY, month: wM, day: wD })}
                >
                  <div className={styles.weekDayHeader}>
                    <div className={styles.weekDayName}>{WEEKDAY_NAMES[idx]}</div>
                    <div className={styles.weekDayNum}>{wD}</div>
                  </div>

                  <div className={styles.weekDayBody}>
                    {items.all.length === 0 ? (
                      <div className={styles.noWeekItems}>No tasks or events</div>
                    ) : (
                      items.all.map((item, id) => (
                        <div
                          key={id}
                          className={`${styles.weekItemCard} ${item.done ? styles.weekItemDone : ''}`}
                        >
                          <div className={styles.weekItemHeader}>
                            {item.itemType === 'task' ? (
                              <span className={`badge ${
                                item.priority === 'HIGH' ? 'badge-rose' :
                                item.priority === 'MEDIUM' ? 'badge-amber' : 'badge-blue'
                              }`}>
                                {item.priority}
                              </span>
                            ) : (
                              <span className="badge badge-amber">MEETING</span>
                            )}
                            <span className={styles.weekItemTime}>{item.time || item.dueTime || 'All day'}</span>
                          </div>
                          <div className={styles.weekItemTitle}>{item.title}</div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {currentView === 'DAY' && (
          <div className={`glass-card ${styles.dayViewCard} page-enter`}>
            <div className={styles.dayViewGrid}>
              <div className={styles.daySummary}>
                <h3>Schedule Overview</h3>
                <p>You have {selectedDayItems.tasks.length} tasks and {selectedDayItems.events.length} meetings scheduled for today.</p>
              </div>

              <div className={styles.timelineList}>
                {['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00'].map((hour) => {
                  const hourItems = selectedDayItems.all.filter(
                    item => (item.dueTime && item.dueTime.startsWith(hour.split(':')[0])) ||
                            (item.time && item.time.startsWith(hour.split(':')[0]))
                  );

                  return (
                    <div key={hour} className={styles.timelineRow}>
                      <div className={styles.timelineHour}>{hour}</div>
                      <div className={styles.timelineContent}>
                        {hourItems.length === 0 ? (
                          <div className={styles.timelineEmptySlot} />
                        ) : (
                          hourItems.map((item, idx) => (
                            <div
                              key={idx}
                              className={`${styles.timelineItem} ${item.done ? styles.timelineItemDone : ''}`}
                            >
                              <span className={styles.timelineMarker}>
                                {item.itemType === 'task' ? (
                                  item.marker?.type === 'EMOJI' ? item.marker.value : '🔵'
                                ) : '📅'}
                              </span>
                              <span className={styles.timelineTitle}>{item.title}</span>
                              <span className={styles.timelineCategory}>{item.category || item.type}</span>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Date Choice Modal */}
      {choiceModalOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)', zIndex: 99999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px' }} onClick={() => setChoiceModalOpen(false)}>
          <div className="glass-card page-enter" style={{ maxWidth: '420px', width: '100%', padding: '24px', textAlign: 'center' }} onClick={(e) => e.stopPropagation()}>
            <h3 style={{ marginBottom: '8px', color: 'var(--text-primary)' }}>🗓️ Schedule for {modalPreFilledDate}</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '20px' }}>
              Choose whether to create a new task or schedule a meeting for this date:
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <button
                className="btn btn-primary"
                style={{ padding: '12px', borderRadius: '12px' }}
                onClick={() => {
                  setChoiceModalOpen(false);
                  setModalOpen(true);
                }}
              >
                📝 Add Task for {modalPreFilledDate}
              </button>
              <button
                className="btn btn-secondary"
                style={{ padding: '12px', borderRadius: '12px' }}
                onClick={() => {
                  setChoiceModalOpen(false);
                  setEventModalOpen(true);
                }}
              >
                📅 Schedule Meeting for {modalPreFilledDate}
              </button>
              <button
                className="btn btn-ghost"
                onClick={() => setChoiceModalOpen(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {modalOpen && (
        <TaskModal
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          taskToEdit={{ dueDate: modalPreFilledDate }}
        />
      )}

      {eventModalOpen && (
        <EventModal
          isOpen={eventModalOpen}
          onClose={() => setEventModalOpen(false)}
          initialData={{ date: modalPreFilledDate, title: '', time: '10:00', type: 'meeting' }}
        />
      )}
    </>
  );
}
