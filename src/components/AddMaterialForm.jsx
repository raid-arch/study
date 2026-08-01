import { useState } from 'react';

export function AddMaterialForm({ categories, onAddCategory, onSubmit, onCancel }) {
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [categoryId, setCategoryId] = useState(categories[0]?.id ?? '');
  const [unitName, setUnitName] = useState('');
  const [isTestRange, setIsTestRange] = useState(false);
  const [testDate, setTestDate] = useState('');
  const [newCategoryName, setNewCategoryName] = useState('');

  const handleFileChange = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    setPreviewUrl(URL.createObjectURL(f));
  };

  const handleAddCategory = () => {
    if (!newCategoryName.trim()) return;
    const id = onAddCategory(newCategoryName);
    setNewCategoryName('');
    if (id) setCategoryId(id);
  };

  const canSubmit = file && categoryId && unitName.trim();

  const handleSubmit = () => {
    if (!canSubmit) return;
    onSubmit({ blob: file, categoryId, unitName, isTestRange, testDate: isTestRange ? testDate : null });
  };

  return (
    <div className="material-form">
      <label className="photo-picker">
        {previewUrl ? (
          <img src={previewUrl} alt="プレビュー" className="photo-preview" />
        ) : (
          <span className="photo-picker-placeholder">📷 タップして撮影 / 選択</span>
        )}
        <input
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleFileChange}
          hidden
        />
      </label>

      {categories.length > 0 ? (
        <div className="form-field">
          <label htmlFor="material-category">教科</label>
          <select id="material-category" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
      ) : (
        <p className="form-hint">まず教科を追加してください</p>
      )}

      <div className="form-field form-field-row">
        <input
          type="text"
          value={newCategoryName}
          onChange={(e) => setNewCategoryName(e.target.value)}
          placeholder="新しい教科名"
          className="chip-add-input"
        />
        <button type="button" className="btn btn-secondary btn-small" onClick={handleAddCategory}>
          追加
        </button>
      </div>

      <div className="form-field">
        <label htmlFor="material-unit">単元名</label>
        <input
          id="material-unit"
          type="text"
          value={unitName}
          onChange={(e) => setUnitName(e.target.value)}
          placeholder="例: 二次関数"
        />
      </div>

      <label className="toggle-row">
        <input
          type="checkbox"
          checked={isTestRange}
          onChange={(e) => setIsTestRange(e.target.checked)}
        />
        テスト範囲に指定する
      </label>

      {isTestRange && (
        <div className="form-field">
          <label htmlFor="material-test-date">テスト実施日</label>
          <input
            id="material-test-date"
            type="date"
            value={testDate}
            onChange={(e) => setTestDate(e.target.value)}
          />
        </div>
      )}

      <div className="form-actions">
        <button type="button" className="btn btn-secondary" onClick={onCancel}>キャンセル</button>
        <button type="button" className="btn btn-primary" onClick={handleSubmit} disabled={!canSubmit}>
          追加する
        </button>
      </div>
    </div>
  );
}
