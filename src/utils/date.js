export function daysUntil(dateStr) {
  if (!dateStr) return null;
  const target = new Date(`${dateStr}T00:00:00`);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffMs = target - today;
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

export function formatDaysUntil(days) {
  if (days === null) return '';
  if (days < 0) return 'テスト終了';
  if (days === 0) return '今日がテスト';
  return `テストまであと${days}日`;
}
