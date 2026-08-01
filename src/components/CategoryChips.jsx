import { useState } from 'react';

// 「すべて」+ カテゴリ一覧のチップ表示。選択・新規追加・削除に対応する。
export function CategoryChips({ categories, selectedId, onSelect, onAdd, onRemove, allowManage = true }) {
  const [newName, setNewName] = useState('');

  const handleAdd = () => {
    if (!newName.trim()) return;
    onAdd(newName);
    setNewName('');
  };

  return (
    <div className="category-chips">
      <div className="chip-row">
        <button
          type="button"
          className={`chip ${selectedId === 'all' ? 'chip--active' : ''}`}
          onClick={() => onSelect('all')}
        >
          すべて
        </button>
        {categories.map((c) => (
          <button
            type="button"
            key={c.id}
            className={`chip ${selectedId === c.id ? 'chip--active' : ''}`}
            onClick={() => onSelect(c.id)}
          >
            {c.name}
            {allowManage && (
              <span
                className="chip-remove"
                role="button"
                tabIndex={-1}
                aria-label={`${c.name}を削除`}
                onClick={(e) => {
                  e.stopPropagation();
                  onRemove(c.id);
                }}
              >
                ×
              </span>
            )}
          </button>
        ))}
      </div>
      {allowManage && (
        <div className="chip-add-row">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
            placeholder="新しい教科を追加"
            className="chip-add-input"
          />
          <button type="button" className="btn btn-secondary btn-small" onClick={handleAdd}>
            追加
          </button>
        </div>
      )}
    </div>
  );
}
