import React from 'react';
import { TrendingUp, Target, CheckCircle, Clock, Star } from 'lucide-react';
import { getPlanProgress, getOverallProgress, getProgressEncouragement, getPlanTypeEmoji, getPlanTypeLabel } from '../utils/helpers';

export default function DailyProgress({ plans, habits }) {
  const overall = getOverallProgress(plans);
  const planTypes = ['day', 'week', 'month', 'year'];

  const todayHabitCount = habits.reduce((count, h) => {
    const today = new Date().toISOString().split('T')[0];
    return count + (h.checkins[today] ? 1 : 0);
  }, 0);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 6) return '🌙 深夜了，注意休息';
    if (hour < 9) return '🌅 早上好，新的一天';
    if (hour < 12) return '☀️ 上午好，精力充沛';
    if (hour < 14) return '🌤️ 中午好，适当休息';
    if (hour < 18) return '🌇 下午好，继续加油';
    if (hour < 21) return '🌆 傍晚好，收获满满';
    return '🌙 晚上好，回顾一天';
  };

  return (
    <div className="daily-progress">
      {/* Greeting */}
      <div className="greeting-card">
        <h2 className="greeting-text">{getGreeting()}</h2>
        <p className="greeting-sub">{getProgressEncouragement(overall.percent)}</p>
      </div>

      {/* Overall Progress Ring */}
      <div className="overall-progress-card">
        <div className="progress-ring-container">
          <svg className="progress-ring" viewBox="0 0 120 120">
            <circle
              className="progress-ring-bg"
              cx="60"
              cy="60"
              r="52"
              fill="none"
              stroke="var(--color-border)"
              strokeWidth="8"
            />
            <circle
              className="progress-ring-fill"
              cx="60"
              cy="60"
              r="52"
              fill="none"
              stroke="var(--color-primary)"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={`${2 * Math.PI * 52}`}
              strokeDashoffset={`${2 * Math.PI * 52 * (1 - overall.percent / 100)}`}
              transform="rotate(-90 60 60)"
            />
          </svg>
          <div className="progress-ring-text">
            <span className="ring-percent">{overall.percent}%</span>
            <span className="ring-label">总体进度</span>
          </div>
        </div>
        <div className="progress-detail">
          <div className="detail-item">
            <Target size={18} />
            <span>总任务: {overall.total}</span>
          </div>
          <div className="detail-item">
            <CheckCircle size={18} />
            <span>已完成: {overall.completed}</span>
          </div>
          <div className="detail-item">
            <Clock size={18} />
            <span>待完成: {overall.total - overall.completed}</span>
          </div>
          <div className="detail-item">
            <Star size={18} />
            <span>今日打卡: {todayHabitCount}/{habits.length}</span>
          </div>
        </div>
      </div>

      {/* Plan Type Progress */}
      <div className="plan-type-progress">
        {planTypes.map(type => {
          const p = getPlanProgress(plans[type]);
          return (
            <div key={type} className="type-progress-card">
              <div className="type-header">
                <span>{getPlanTypeEmoji(type)} {getPlanTypeLabel(type)}</span>
                <span className="type-count">{p.completed}/{p.total}</span>
              </div>
              <div className="progress-bar-container small">
                <div
                  className="progress-bar-fill"
                  style={{ width: `${p.percent}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Today's uncompleted */}
      {plans.day.filter(p => !p.completed).length > 0 && (
        <div className="today-remaining">
          <h3>📋 今日待完成</h3>
          <div className="remaining-list">
            {plans.day.filter(p => !p.completed).map(item => (
              <div key={item.id} className="remaining-item">
                <span className={`priority-indicator priority-${item.priority || 'normal'}`} />
                <span>{item.text}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
