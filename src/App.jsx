import React, { useState, useEffect } from 'react';
import { Sparkles, ListTodo, BarChart3, Heart, Menu, X } from 'lucide-react';
import PlanManager from './components/PlanManager';
import HabitTracker from './components/HabitTracker';
import DailyProgress from './components/DailyProgress';
import LotteryDraw from './components/LotteryDraw';
import { loadPlans, savePlans, loadHabits, saveHabits } from './utils/storage';
import './App.css';

const TABS = [
  { id: 'draw', label: '抽签', icon: Sparkles, emoji: '🎋' },
  { id: 'plans', label: '计划', icon: ListTodo, emoji: '📝' },
  { id: 'habits', label: '习惯', icon: Heart, emoji: '💪' },
  { id: 'progress', label: '进展', icon: BarChart3, emoji: '📊' },
];

function App() {
  const [activeTab, setActiveTab] = useState('draw');
  const [plans, setPlans] = useState(() => loadPlans());
  const [habits, setHabits] = useState(() => loadHabits());
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    savePlans(plans);
  }, [plans]);

  useEffect(() => {
    saveHabits(habits);
  }, [habits]);

  const handleToggleComplete = (planType, itemId) => {
    const updated = { ...plans };
    updated[planType] = updated[planType].map(item =>
      item.id === itemId
        ? { ...item, completed: !item.completed, completedAt: !item.completed ? new Date().toISOString() : null }
        : item
    );
    setPlans(updated);
  };

  return (
    <div className="app">
      {/* Header */}
      <header className="app-header">
        <div className="header-content">
          <div className="logo">
            <span className="logo-icon">🎋</span>
            <h1 className="logo-text">抽签 Todo</h1>
            <span className="logo-sub">让命运推你一把</span>
          </div>
          <button className="mobile-menu-btn" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </header>

      {/* Navigation */}
      <nav className={`app-nav ${mobileMenuOpen ? 'open' : ''}`}>
        <div className="nav-content">
          {TABS.map(tab => (
            <button
              key={tab.id}
              className={`nav-item ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => {
                setActiveTab(tab.id);
                setMobileMenuOpen(false);
              }}
            >
              <span className="nav-emoji">{tab.emoji}</span>
              <span className="nav-label">{tab.label}</span>
              {tab.id === 'draw' && (
                <span className="nav-highlight-dot" />
              )}
            </button>
          ))}
        </div>
      </nav>

      {/* Main Content */}
      <main className="app-main">
        <div className="main-content">
          {activeTab === 'draw' && (
            <LotteryDraw plans={plans} onToggleComplete={handleToggleComplete} />
          )}
          {activeTab === 'plans' && (
            <PlanManager plans={plans} onUpdatePlans={setPlans} />
          )}
          {activeTab === 'habits' && (
            <HabitTracker habits={habits} onUpdateHabits={setHabits} />
          )}
          {activeTab === 'progress' && (
            <DailyProgress plans={plans} habits={habits} />
          )}
        </div>
      </main>

      {/* Bottom Nav for Mobile */}
      <nav className="bottom-nav">
        {TABS.map(tab => (
          <button
            key={tab.id}
            className={`bottom-nav-item ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            <span className="bottom-nav-emoji">{tab.emoji}</span>
            <span className="bottom-nav-label">{tab.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}

export default App;
