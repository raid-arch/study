import { useEffect, useState } from 'react';

function shuffleArray(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function FlashcardStudyView({ deckName, cards, gotIds, againIds, onJudge, onExit }) {
  const [shuffled, setShuffled] = useState(false);
  const [hideMastered, setHideMastered] = useState(false);
  const [reviewPool, setReviewPool] = useState(null);
  const [restartToken, setRestartToken] = useState(0);

  const [order, setOrder] = useState([]);
  const [pos, setPos] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [sessionGot, setSessionGot] = useState(0);
  const [sessionAgain, setSessionAgain] = useState(0);
  const [sessionAgainCards, setSessionAgainCards] = useState([]);

  useEffect(() => {
    let list = reviewPool ? reviewPool : cards;
    if (!reviewPool && hideMastered) list = list.filter((c) => !gotIds.has(c.id));
    if (shuffled) list = shuffleArray(list);
    setOrder(list);
    setPos(0);
    setFlipped(false);
    setSessionGot(0);
    setSessionAgain(0);
    setSessionAgainCards([]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hideMastered, shuffled, reviewPool, cards, restartToken]);

  const isDone = order.length === 0 || pos >= order.length;
  const current = order[pos];

  const flip = () => {
    if (isDone) return;
    setFlipped((f) => !f);
  };

  const goTo = (newPos) => {
    if (newPos < 0 || newPos >= order.length) return;
    setPos(newPos);
    setFlipped(false);
  };

  const judgeCurrent = (kind) => {
    if (!flipped || isDone) return;
    onJudge(current.id, kind);
    if (kind === 'got') {
      setSessionGot((n) => n + 1);
      setSessionAgainCards((prev) => prev.filter((c) => c.id !== current.id));
    } else {
      setSessionAgain((n) => n + 1);
      setSessionAgainCards((prev) => [...prev, current]);
    }
    setPos((p) => p + 1);
    setFlipped(false);
  };

  const restart = () => {
    setReviewPool(null);
    setRestartToken((t) => t + 1);
  };

  const reviewAgainOnly = () => {
    setReviewPool(sessionAgainCards);
  };

  useEffect(() => {
    function handleKey(e) {
      if (e.target && e.target.tagName === 'INPUT') return;
      if (e.key === 'ArrowRight') goTo(pos + 1);
      else if (e.key === 'ArrowLeft') goTo(pos - 1);
      else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); flip(); }
      else if (e.key === '1') judgeCurrent('again');
      else if (e.key === '2') judgeCurrent('got');
    }
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  });

  const gotInOrder = order.filter((c) => gotIds.has(c.id)).length;
  const againInOrder = order.filter((c) => againIds.has(c.id)).length;

  return (
    <div className="page-stack">
      <div className="flash-header">
        <button type="button" className="btn btn-secondary btn-small" onClick={onExit}>← デッキ一覧</button>
        <span className="flash-deck-name">{deckName}</span>
      </div>

      <div className="toolbar">
        <label className="toggle">
          <input
            type="checkbox"
            checked={hideMastered}
            onChange={(e) => { setReviewPool(null); setHideMastered(e.target.checked); }}
          />
          習得済みを除く
        </label>
        <button
          type="button"
          className={`icon-btn ${shuffled ? 'icon-btn--active' : ''}`}
          aria-pressed={shuffled}
          title="シャッフル"
          onClick={() => { setReviewPool(null); setShuffled((s) => !s); }}
        >
          ⤨
        </button>
      </div>

      <div className="stats">
        <span><span className="dot got" />{gotInOrder} 覚えた</span>
        <span><span className="dot again" />{againInOrder} もう一度</span>
        <div className="progress-track">
          <div
            className="progress-bar-fill"
            style={{ width: `${order.length ? Math.round((Math.min(pos, order.length) / order.length) * 100) : 0}%` }}
          />
        </div>
        <span>残り {Math.max(order.length - pos, 0)}</span>
      </div>

      {isDone ? (
        <div className="flash-done">
          <p className="flash-done-msg">
            {order.length === 0 ? 'このデッキにはカードがありません' : 'このセットは終わりです'}
          </p>
          <div className="flash-done-tally">
            <span>覚えた {sessionGot}</span>
            <span>もう一度 {sessionAgain}</span>
          </div>
          <div className="form-actions">
            {sessionAgainCards.length > 0 && (
              <button type="button" className="btn btn-secondary" onClick={reviewAgainOnly}>もう一度だけ復習</button>
            )}
            <button type="button" className="btn btn-primary" onClick={restart}>最初から</button>
          </div>
        </div>
      ) : (
        <>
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
            <button type="button" className="judge-btn again" onClick={() => judgeCurrent('again')}>もう一度</button>
            <button type="button" className="judge-btn got" onClick={() => judgeCurrent('got')}>覚えた</button>
          </div>

          <div className="nav-row">
            <button type="button" className="nav-btn" onClick={() => goTo(pos - 1)} disabled={pos === 0}>←</button>
            <span className="nav-index">{pos + 1} / {order.length}</span>
            <button type="button" className="nav-btn" onClick={() => goTo(pos + 1)} disabled={pos >= order.length - 1}>→</button>
          </div>
        </>
      )}
    </div>
  );
}
