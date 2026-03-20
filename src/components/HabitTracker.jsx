import React, { useState, useMemo } from 'react';
import { Plus, Trash2, Flame, Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import { generateId, getDateStr, getStreakEmoji } from '../utils/helpers';
import { format, subDays, addDays, isToday, isBefore, startOfDay } from 'date-fns';

export default function HabitTracker({ habits, onUpdateHabits }) {
  const [newHabit, setNewHabit] = useState('');
  const [newColor, setNewColor] = useState('#6C5CE7');
  const [weekOffset, setWeekOffset] = useState(0);

  const colors = ['#6C5CE7', '#00B894', '#E17055', '#FDCB6E', '#E84393', '#0984E3', '#00CEC9', '#FF7675'];

  const addHabit = () => {
    if (!newHabit.trim()) return;
    onUpdateHabits([
      ...habits,
      {
        id: generateId(),
        name: newHabit.trim(),
        color: newColor,
        checkins: {},
        createdAt: new Date().toISOString(),
      },
    ]);
    setNewHabit('');
  };

  const toggleCheckin = (habitId, dateStr) => {
    onUpdateHabits(
      habits.map(h => {
        if (h.id !== habitId) return h;
        const checkins = { ...h.checkins };
        if (checkins[dateStr]) {
          delete checkins[dateStr];
        } else {
          checkins[dateStr] = true;
        }
        return { ...h, checkins };
      })
    );
  };

  const deleteHabit = (id) => {
    onUpdateHabits(habits.filter(h => h.id !== id));
  };

  const getStreak = (habit) => {
    let streak = 0;
    let date = new Date();
    // If today is not checked, start from yesterday
    if (!habit.checkins[getDateStr(date)]) {
      date = subDays(date, 1);
    }
    while (habit.checkins[getDateStr(date)]) {
      streak++;
      date = subDays(date, 1);
    }
    return streak;
  };

  const getTotalCheckins = (habit) => {
    return Object.keys(habit.checkins).length;
  };

  // Generate 7-day columns
  const weekDays = useMemo(() => {
    const days = [];
    const baseDate = addDays(new Date(), weekOffset * 7);
    // Start from Monday of that week
    const dayOfWeek = baseDate.getDay();
    const monday = subDays(baseDate, dayOfWeek === 0 ? 6 : dayOfWeek - 1);
    for (let i = 0; i < 7; i++) {
      const d = addDays(monday, i);
      days.push({
        date: d,
        dateStr: getDateStr(d),
        label: format(d, 'EEE'),
        dayNum: format(d, 'd'),
        isToday: isToday(d),
        isFuture: isBefore(startOfDay(new Date()), startOfDay(d)),
      });
    }
    return days;
  }, [weekOffset]);

  return (
    <div className="habit-tracker">
      {/* Add Habit */}
      <div className="add-habit-section">
        <div className="add-habit-row">
          <input
            type="text"
            className="todo-input"
            placeholder="添加新习惯，如：每日阅读30分钟..."
            value={newHabit}
            onChange={e => setNewHabit(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && addHabit()}
          />
          <div className="color-picker">
            {colors.map(c => (
              <button
                key={c}
                className={`color-dot ${newColor === c ? 'selected' : ''}`}
                style={{ background: c }}
                onClick={() => setNewColor(c)}
              />
            ))}
          </div>
          <button className="btn btn-primary add-btn" onClick={addHabit}>
            <Plus size={18} />
            <span>添加</span>
          </button>
        </div>
      </div>

      {/* Week Navigation */}
      <div className="week-nav">
        <button className="icon-btn" onClick={() => setWeekOffset(w => w - 1)}>
          <ChevronLeft size={18} />
        </button>
        <span className="week-label">
          {weekOffset === 0 ? '本周' : weekOffset === -1 ? '上周' : weekOffset === 1 ? '下周' : `${format(weekDays[0].date, 'M/d')} - ${format(weekDays[6].date, 'M/d')}`}
        </span>
        <button className="icon-btn" onClick={() => setWeekOffset(w => w + 1)} disabled={weekOffset >= 0}>
          <ChevronRight size={18} />
        </button>
        {weekOffset !== 0 && (
          <button className="btn btn-ghost btn-sm" onClick={() => setWeekOffset(0)}>回到本周</button>
        )}
      </div>

      {/* Habit Grid */}
      {habits.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">🌱</div>
          <p>还没有习惯，添加一个开始打卡吧！</p>
        </div>
      ) : (
        <div className="habit-grid">
          {/* Header */}
          <div className="habit-grid-header">
            <div className="habit-name-col">习惯</div>
            {weekDays.map(d => (
              <div key={d.dateStr} className={`habit-day-col ${d.isToday ? 'today' : ''}`}>
                <span className="day-label">{d.label}</span>
                <span className="day-num">{d.dayNum}</span>
              </div>
            ))}
            <div className="habit-streak-col">
              <Flame size={14} /> 连续
            </div>
          </div>

          {/* Rows */}
          {habits.map(habit => {
            const streak = getStreak(habit);
            return (
              <div key={habit.id} className="habit-grid-row">
                <div className="habit-name-col">
                  <span className="habit-color-dot" style={{ background: habit.color }} />
                  <span className="habit-name">{habit.name}</span>
                  <button className="icon-btn delete-habit" onClick={() => deleteHabit(habit.id)}>
                    <Trash2 size={12} />
                  </button>
                </div>
                {weekDays.map(d => {
                  const checked = !!habit.checkins[d.dateStr];
                  return (
                    <div key={d.dateStr} className={`habit-day-col ${d.isToday ? 'today' : ''}`}>
                      <button
                        className={`habit-check-btn ${checked ? 'checked' : ''} ${d.isFuture ? 'future' : ''}`}
                        style={checked ? { background: habit.color, borderColor: habit.color } : {}}
                        onClick={() => !d.isFuture && toggleCheckin(habit.id, d.dateStr)}
                        disabled={d.isFuture}
                      >
                        {checked && '✓'}
                      </button>
                    </div>
                  );
                })}
                <div className="habit-streak-col">
                  <span className="streak-value">{getStreakEmoji(streak)} {streak}天</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Stats */}
      {habits.length > 0 && (
        <div className="habit-stats">
          {habits.map(habit => (
            <div key={habit.id} className="habit-stat-card" style={{ borderLeft: `4px solid ${habit.color}` }}>
              <div className="stat-name">{habit.name}</div>
              <div className="stat-details">
                <span>{getStreakEmoji(getStreak(habit))} 连续 {getStreak(habit)} 天</span>
                <span>📊 总计 {getTotalCheckins(habit)} 次</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
