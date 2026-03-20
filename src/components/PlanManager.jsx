import React, { useState } from 'react';
import { Plus, Check, Trash2, Edit3, X, Save } from 'lucide-react';
import { generateId, getPlanTypeLabel, getPlanTypeEmoji, getPlanProgress } from '../utils/helpers';

const PLAN_TYPES = ['year', 'month', 'week', 'day'];

export default function PlanManager({ plans, onUpdatePlans }) {
  const [activeTab, setActiveTab] = useState('day');
  const [newTodo, setNewTodo] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState('');
  const [priority, setPriority] = useState('normal');

  const addTodo = () => {
    if (!newTodo.trim()) return;
    const updated = { ...plans };
    updated[activeTab] = [
      ...updated[activeTab],
      {
        id: generateId(),
        text: newTodo.trim(),
        completed: false,
        priority,
        createdAt: new Date().toISOString(),
      },
    ];
    onUpdatePlans(updated);
    setNewTodo('');
    setPriority('normal');
  };

  const toggleTodo = (id) => {
    const updated = { ...plans };
    updated[activeTab] = updated[activeTab].map(item =>
      item.id === id ? { ...item, completed: !item.completed, completedAt: !item.completed ? new Date().toISOString() : null } : item
    );
    onUpdatePlans(updated);
  };

  const deleteTodo = (id) => {
    const updated = { ...plans };
    updated[activeTab] = updated[activeTab].filter(item => item.id !== id);
    onUpdatePlans(updated);
  };

  const startEdit = (item) => {
    setEditingId(item.id);
    setEditText(item.text);
  };

  const saveEdit = (id) => {
    if (!editText.trim()) return;
    const updated = { ...plans };
    updated[activeTab] = updated[activeTab].map(item =>
      item.id === id ? { ...item, text: editText.trim() } : item
    );
    onUpdatePlans(updated);
    setEditingId(null);
    setEditText('');
  };

  const progress = getPlanProgress(plans[activeTab]);

  const getPriorityColor = (p) => {
    switch (p) {
      case 'high': return 'var(--color-danger)';
      case 'low': return 'var(--color-muted)';
      default: return 'var(--color-primary)';
    }
  };

  const getPriorityLabel = (p) => {
    switch (p) {
      case 'high': return '🔴 紧急';
      case 'low': return '🟢 低优';
      default: return '🟡 普通';
    }
  };

  return (
    <div className="plan-manager">
      {/* Tab Navigation */}
      <div className="plan-tabs">
        {PLAN_TYPES.map(type => {
          const p = getPlanProgress(plans[type]);
          return (
            <button
              key={type}
              className={`plan-tab ${activeTab === type ? 'active' : ''}`}
              onClick={() => setActiveTab(type)}
            >
              <span className="tab-emoji">{getPlanTypeEmoji(type)}</span>
              <span className="tab-label">{getPlanTypeLabel(type)}</span>
              {p.total > 0 && (
                <span className="tab-badge">{p.completed}/{p.total}</span>
              )}
            </button>
          );
        })}
      </div>

      {/* Progress Bar */}
      <div className="plan-progress-section">
        <div className="progress-header">
          <span>{getPlanTypeEmoji(activeTab)} {getPlanTypeLabel(activeTab)}</span>
          <span className="progress-text">{progress.completed}/{progress.total} 已完成 ({progress.percent}%)</span>
        </div>
        <div className="progress-bar-container">
          <div
            className="progress-bar-fill"
            style={{ width: `${progress.percent}%` }}
          />
        </div>
      </div>

      {/* Add Todo */}
      <div className="add-todo-section">
        <div className="add-todo-row">
          <input
            type="text"
            className="todo-input"
            placeholder={`添加${getPlanTypeLabel(activeTab)}...`}
            value={newTodo}
            onChange={e => setNewTodo(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && addTodo()}
          />
          <select
            className="priority-select"
            value={priority}
            onChange={e => setPriority(e.target.value)}
          >
            <option value="high">🔴 紧急</option>
            <option value="normal">🟡 普通</option>
            <option value="low">🟢 低优</option>
          </select>
          <button className="btn btn-primary add-btn" onClick={addTodo}>
            <Plus size={18} />
            <span>添加</span>
          </button>
        </div>
      </div>

      {/* Todo List */}
      <div className="todo-list">
        {plans[activeTab].length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">{getPlanTypeEmoji(activeTab)}</div>
            <p>还没有{getPlanTypeLabel(activeTab)}，添加一个吧！</p>
          </div>
        ) : (
          <>
            {/* Uncompleted items first */}
            {plans[activeTab]
              .filter(item => !item.completed)
              .sort((a, b) => {
                const priorityOrder = { high: 0, normal: 1, low: 2 };
                return (priorityOrder[a.priority] || 1) - (priorityOrder[b.priority] || 1);
              })
              .map(item => (
                <div key={item.id} className={`todo-item priority-${item.priority || 'normal'}`}>
                  <button
                    className="todo-checkbox"
                    onClick={() => toggleTodo(item.id)}
                  >
                    <div className="checkbox-circle" />
                  </button>
                  {editingId === item.id ? (
                    <div className="todo-edit-row">
                      <input
                        type="text"
                        className="todo-edit-input"
                        value={editText}
                        onChange={e => setEditText(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && saveEdit(item.id)}
                        autoFocus
                      />
                      <button className="icon-btn save" onClick={() => saveEdit(item.id)}><Save size={16} /></button>
                      <button className="icon-btn cancel" onClick={() => setEditingId(null)}><X size={16} /></button>
                    </div>
                  ) : (
                    <>
                      <span className="todo-text">{item.text}</span>
                      <span className="todo-priority-dot" style={{ background: getPriorityColor(item.priority) }} title={getPriorityLabel(item.priority)} />
                      <div className="todo-actions">
                        <button className="icon-btn edit" onClick={() => startEdit(item)}><Edit3 size={14} /></button>
                        <button className="icon-btn delete" onClick={() => deleteTodo(item.id)}><Trash2 size={14} /></button>
                      </div>
                    </>
                  )}
                </div>
              ))}
            {/* Completed items */}
            {plans[activeTab].filter(item => item.completed).length > 0 && (
              <div className="completed-section">
                <div className="completed-header">
                  <Check size={16} /> 已完成 ({plans[activeTab].filter(item => item.completed).length})
                </div>
                {plans[activeTab]
                  .filter(item => item.completed)
                  .map(item => (
                    <div key={item.id} className="todo-item completed">
                      <button
                        className="todo-checkbox checked"
                        onClick={() => toggleTodo(item.id)}
                      >
                        <div className="checkbox-circle"><Check size={12} /></div>
                      </button>
                      <span className="todo-text">{item.text}</span>
                      <div className="todo-actions">
                        <button className="icon-btn delete" onClick={() => deleteTodo(item.id)}><Trash2 size={14} /></button>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
