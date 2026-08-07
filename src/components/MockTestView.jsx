import { useEffect, useState } from 'react';

function shuffleArray(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// テストタグに紐づくカード群からランダム出題する模擬テストモード。既存デッキの習得フラグは変更せず、
// 正答率だけをテストタグごとの自己ベストとして記録する。
export function MockTestView({ examName, cards, previousBest, onFinish, onExit }) {
  const [order] = useState(() => shuffleArray(cards));
  const [initialBest] = useState(previousBest);
  const [pos, setPos] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [correct, setCorrect] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [done, setDone] = useState(false);

  const isDone = done || order.length === 0;
  const current = order[pos];

  const flip = () => {
    if (isDone) return;
    setFlipped((f) => !f);
  };

  const judge = (kind) => {
    if (!flipped || isDone) return;
    const nextCorrect = kind === 'correct' ? correct + 1 : correct;
    setCorrect(nextCorrect);
    if (kind === 'wrong') setWrong((w) => w + 1);

    const nextPos = pos + 1;
    if (nextPos >= order.length) {
      onFinish(nextCorrect, order.length);
      setDone(true);
    } else {
      setPos(nextPos);
      setFlipped(false);
    }
  };

  useEffect(() => {
    function handleKey(e) {
      if (e.target && e.target.tagName === 'INPUT') return;
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); flip(); }
      else if (e.key === '1') judge('wrong');
      else if (e.key === '2') judge('correct');
    }
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  });

  const scorePct = order.length ? Math.round((correct / order.length) * 100) : 0;
  const isNewBest = initialBest === null || correct / order.length > initialBest;

  return (
    <div className="page-stack">
      <div className="flash-header">
        <button type="button" className="btn btn-secondary btn-small" onClick={onExit}>← 戻る</button>
        <span className="flash-deck-name">模擬テスト: {examName}</span>
      </div>

      {order.length === 0 ? (
        <p className="empty-message">出題できるカードがありません。同じ教科のフラッシュカードを登録してください。</p>
      ) : isDone ? (
        <div className="flash-done">
          <p className="flash-done-msg">{correct} / {order.length} 正解({scorePct}%)</p>
          <p className="flash-done-tally">
            {isNewBest
              ? '🎉 自己ベスト更新！'
              : `自己ベスト ${Math.round(initialBest * 100)}%`}
          </p>
          <div className="form-actions">
            <button type="button" className="btn btn-primary" onClick={onExit}>戻る</button>
          </div>
        </div>
      ) : (
        <>
          <div className="stats">
            <span><span className="dot got" />{correct} 正解</span>
            <span><span className="dot again" />{wrong} 不正解</span>
            <div className="progress-track">
              <div className="progress-bar-fill" style={{ width: `${Math.round((pos / order.length) * 100)}%` }} />
            </div>
            <span>残り {order.length - pos}</span>
          </div>

          <button
            type="button"
            className={`flash-card ${flipped ? 'flash-card--flipped' : ''}`}
            onClick={flip}
          >
            <div className="flash-card-inner">
              <div className="flash-card-face flash-card-front">
                <span className="flash-card-label">{pos + 1} / {order.length}</span>
                <div className="flash-card-text">{current.front}</div>
                <span className="flash-tap-hint">タップして答えを見る</span>
              </div>
              <div className="flash-card-face flash-card-back">
                <span className="flash-card-label">{pos + 1} / {order.length}</span>
                <div className="flash-card-text">{current.back}</div>
              </div>
            </div>
          </button>

          <div className={`judge-row ${flipped ? 'show' : ''}`}>
            <button type="button" className="judge-btn again" onClick={() => judge('wrong')}>不正解</button>
            <button type="button" className="judge-btn got" onClick={() => judge('correct')}>正解</button>
          </div>
        </>
      )}
    </div>
  );
}
