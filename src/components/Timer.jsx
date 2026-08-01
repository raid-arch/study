import { formatTime } from '../utils/format';

export function Timer({ phase, isRunning, secondsLeft, phaseDuration, start, pause, reset, skip }) {
  const progress = 1 - secondsLeft / phaseDuration;
  const isWork = phase === 'work';

  return (
    <section className={`timer-card ${isWork ? 'timer-card--work' : 'timer-card--break'}`}>
      <p className="timer-phase">{isWork ? '集中タイム' : '休憩タイム'}</p>

      <div
        className="timer-ring"
        style={{ '--progress': progress }}
        role="timer"
        aria-live="polite"
        aria-label={`残り時間 ${formatTime(secondsLeft)}`}
      >
        <span className="timer-time">{formatTime(secondsLeft)}</span>
      </div>

      <div className="timer-controls">
        {isRunning ? (
          <button className="btn btn-primary" onClick={pause}>一時停止</button>
        ) : (
          <button className="btn btn-primary" onClick={start}>
            {secondsLeft === phaseDuration ? '開始' : '再開'}
          </button>
        )}
        <button className="btn btn-secondary" onClick={reset}>リセット</button>
        <button className="btn btn-secondary" onClick={skip}>スキップ</button>
      </div>
    </section>
  );
}
