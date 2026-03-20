import React, { useState, useRef, useCallback } from 'react';
import { Sparkles, RotateCcw, Check, X, Gift } from 'lucide-react';
import confetti from 'canvas-confetti';
import { getUncompletedTodos, getRandomEncouragement, getPlanTypeEmoji, getPlanTypeLabel } from '../utils/helpers';

const DRAW_STATES = {
  IDLE: 'idle',
  SHAKING: 'shaking',
  REVEALING: 'revealing',
  REVEALED: 'revealed',
};

export default function LotteryDraw({ plans, onToggleComplete }) {
  const [state, setState] = useState(DRAW_STATES.IDLE);
  const [drawnItem, setDrawnItem] = useState(null);
  const [encouragement, setEncouragement] = useState(null);
  const [history, setHistory] = useState([]);
  const containerRef = useRef(null);

  const uncompletedTodos = getUncompletedTodos(plans);

  const fireConfetti = useCallback(() => {
    const count = 200;
    const defaults = { origin: { y: 0.7 }, zIndex: 9999 };

    function fire(particleRatio, opts) {
      confetti({
        ...defaults,
        particleCount: Math.floor(count * particleRatio),
        ...opts,
      });
    }

    fire(0.25, { spread: 26, startVelocity: 55 });
    fire(0.2, { spread: 60 });
    fire(0.35, { spread: 100, decay: 0.91, scalar: 0.8 });
    fire(0.1, { spread: 120, startVelocity: 25, decay: 0.92, scalar: 1.2 });
    fire(0.1, { spread: 120, startVelocity: 45 });
  }, []);

  const drawLottery = () => {
    if (uncompletedTodos.length === 0) return;

    setState(DRAW_STATES.SHAKING);

    // Weighted random: higher priority items have more chance
    const weighted = [];
    uncompletedTodos.forEach(todo => {
      const weight = todo.priority === 'high' ? 3 : todo.priority === 'low' ? 1 : 2;
      for (let i = 0; i < weight; i++) {
        weighted.push(todo);
      }
    });

    // Simulate shaking animation
    setTimeout(() => {
      const selected = weighted[Math.floor(Math.random() * weighted.length)];
      const enc = getRandomEncouragement();
      setDrawnItem(selected);
      setEncouragement(enc);
      setState(DRAW_STATES.REVEALING);

      setTimeout(() => {
        setState(DRAW_STATES.REVEALED);
        fireConfetti();
      }, 600);
    }, 1500);
  };

  const markComplete = () => {
    if (!drawnItem) return;
    onToggleComplete(drawnItem.planType, drawnItem.id);
    setHistory(prev => [{ ...drawnItem, completedViaLottery: true, time: new Date().toISOString() }, ...prev]);
    fireConfetti();
    setTimeout(() => {
      setState(DRAW_STATES.IDLE);
      setDrawnItem(null);
    }, 1500);
  };

  const skipAndRedraw = () => {
    setState(DRAW_STATES.IDLE);
    setDrawnItem(null);
    setTimeout(drawLottery, 300);
  };

  const reset = () => {
    setState(DRAW_STATES.IDLE);
    setDrawnItem(null);
  };

  return (
    <div className="lottery-draw" ref={containerRef}>
      {/* Main Draw Area */}
      <div className="draw-area">
        {state === DRAW_STATES.IDLE && (
          <div className="draw-idle">
            <div className="fortune-box">
              <div className="fortune-stick-container">
                {[...Array(8)].map((_, i) => (
                  <div key={i} className="fortune-stick" style={{
                    transform: `rotate(${i * 22.5 - 78.75}deg)`,
                    animationDelay: `${i * 0.1}s`
                  }} />
                ))}
                <div className="fortune-center">
                  <span className="fortune-text">签</span>
                </div>
              </div>
            </div>

            {uncompletedTodos.length > 0 ? (
              <>
                <p className="draw-hint">
                  你有 <strong>{uncompletedTodos.length}</strong> 个待完成事项
                </p>
                <button className="draw-button" onClick={drawLottery}>
                  <Sparkles size={22} />
                  <span>抽一支签</span>
                </button>
              </>
            ) : (
              <div className="all-done">
                <div className="all-done-icon">🎉</div>
                <h3>太棒了！所有事项都已完成！</h3>
                <p>享受当下的成就感吧 ✨</p>
              </div>
            )}
          </div>
        )}

        {state === DRAW_STATES.SHAKING && (
          <div className="draw-shaking">
            <div className="shaking-box">
              <div className="fortune-box shaking">
                <div className="fortune-stick-container">
                  {[...Array(8)].map((_, i) => (
                    <div key={i} className="fortune-stick falling" style={{
                      transform: `rotate(${i * 22.5 - 78.75}deg)`,
                      animationDelay: `${i * 0.05}s`
                    }} />
                  ))}
                  <div className="fortune-center">
                    <span className="fortune-text shaking-text">签</span>
                  </div>
                </div>
              </div>
            </div>
            <p className="shaking-text-hint">正在摇签中...</p>
          </div>
        )}

        {(state === DRAW_STATES.REVEALING || state === DRAW_STATES.REVEALED) && drawnItem && (
          <div className={`draw-result ${state === DRAW_STATES.REVEALED ? 'revealed' : 'revealing'}`}>
            <div className="result-card">
              <div className="result-badge">
                <Gift size={20} />
                <span>今日签</span>
              </div>

              <div className="result-type">
                {getPlanTypeEmoji(drawnItem.planType)} {getPlanTypeLabel(drawnItem.planType)}
              </div>

              <div className="result-text">
                {drawnItem.text}
              </div>

              {drawnItem.priority === 'high' && (
                <div className="result-priority high">🔴 紧急任务</div>
              )}

              {encouragement && (
                <div className="encouragement-text">
                  {encouragement.text}
                </div>
              )}

              {state === DRAW_STATES.REVEALED && (
                <div className="result-actions">
                  <button className="btn btn-success result-btn" onClick={markComplete}>
                    <Check size={18} />
                    <span>立刻完成！</span>
                  </button>
                  <button className="btn btn-ghost result-btn" onClick={skipAndRedraw}>
                    <RotateCcw size={18} />
                    <span>换一个</span>
                  </button>
                  <button className="btn btn-ghost result-btn" onClick={reset}>
                    <X size={18} />
                    <span>稍后再说</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* History */}
      {history.length > 0 && (
        <div className="draw-history">
          <h3>🎯 抽签记录</h3>
          <div className="history-list">
            {history.slice(0, 10).map((item, idx) => (
              <div key={idx} className="history-item">
                <span className="history-emoji">{getPlanTypeEmoji(item.planType)}</span>
                <span className="history-text">{item.text}</span>
                <span className="history-badge completed">✓ 已完成</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
