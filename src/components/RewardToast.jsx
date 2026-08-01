export function RewardToast({ visible, points }) {
  if (!visible) return null;

  return (
    <div className="reward-toast" role="status">
      <span className="reward-toast-emoji">🎉</span>
      <span>1本完了！ +{points}pt</span>
    </div>
  );
}
