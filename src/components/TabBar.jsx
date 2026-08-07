const TABS = [
  { id: 'timer', label: 'タイマー', icon: '⏱' },
  { id: 'materials', label: '教材ライブラリ', icon: '📚' },
  { id: 'flashcards', label: '単語帳', icon: '🗂' },
  { id: 'calendar', label: 'カレンダー', icon: '📅' },
];

export function TabBar({ active, onChange }) {
  return (
    <nav className="tab-bar" role="tablist">
      {TABS.map((t) => (
        <button
          key={t.id}
          type="button"
          role="tab"
          aria-selected={active === t.id}
          className={`tab-bar-item ${active === t.id ? 'tab-bar-item--active' : ''}`}
          onClick={() => onChange(t.id)}
        >
          <span className="tab-bar-icon">{t.icon}</span>
          <span className="tab-bar-label">{t.label}</span>
        </button>
      ))}
    </nav>
  );
}
