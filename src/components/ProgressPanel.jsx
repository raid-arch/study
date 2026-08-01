export function ProgressPanel({ todayCompleted, dailyGoal, totalPoints, onAdjustGoal }) {
  const remaining = Math.max(0, dailyGoal - todayCompleted);
  const ratio = Math.min(1, dailyGoal === 0 ? 0 : todayCompleted / dailyGoal);
  const achieved = todayCompleted >= dailyGoal;

  return (
    <section className="progress-card">
      <div className="progress-header">
        <span>今日の進捗</span>
        <span className="progress-points">🪙 {totalPoints} pt</span>
      </div>

      <div className="progress-bar-track">
        <div className="progress-bar-fill" style={{ width: `${ratio * 100}%` }} />
      </div>

      <p className="progress-message">
        {achieved
          ? '今日の目標達成です！お疲れさまでした 🎉'
          : `あと ${remaining} 本で今日の目標達成`}
      </p>

      <div className="goal-setting">
        <label htmlFor="daily-goal">1日の目標(本)</label>
        <div className="goal-stepper">
          <button
            className="btn btn-secondary btn-small"
            onClick={() => onAdjustGoal(-1)}
            disabled={dailyGoal <= 1}
            aria-label="目標を減らす"
          >
            −
          </button>
          <span id="daily-goal" className="goal-value">{dailyGoal}</span>
          <button
            className="btn btn-secondary btn-small"
            onClick={() => onAdjustGoal(1)}
            aria-label="目標を増やす"
          >
            ＋
          </button>
        </div>
      </div>
    </section>
  );
}
