import { useState } from 'react';
import { MaterialPhoto } from './MaterialPhoto';

export function AddMaterialForm({
  categories, onAddCategory, exams, onAddExam, onSubmit, onCancel,
  initialValues = null, submitLabel = '追加する',
}) {
  const isEditing = !!initialValues;
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [categoryId, setCategoryId] = useState(initialValues?.categoryId ?? categories[0]?.id ?? '');
  const [unitName, setUnitName] = useState(initialValues?.unitName ?? '');
  const [isTestRange, setIsTestRange] = useState(initialValues?.isTestRange ?? false);
  const [testDate, setTestDate] = useState(initialValues?.testDate ?? '');
  const [examId, setExamId] = useState(initialValues?.examId ?? '');
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newExamName, setNewExamName] = useState('');
  const [newExamType, setNewExamType] = useState('small');
  const [newExamStartDate, setNewExamStartDate] = useState('');
  const [newExamDays, setNewExamDays] = useState(4);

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

  const handleAddExam = () => {
    if (!newExamName.trim()) return;
    const id = onAddExam(newExamName, {
      type: newExamType,
      startDate: newExamType === 'big' ? newExamStartDate : null,
      days: newExamType === 'big' ? newExamDays : null,
    });
    setNewExamName('');
    if (id) setExamId(id);
  };

  const canSubmit = (isEditing || file) && categoryId && unitName.trim();

  const handleSubmit = () => {
    if (!canSubmit) return;
    onSubmit({
      blob: file,
      categoryId,
      unitName,
      isTestRange,
      testDate: isTestRange ? testDate : null,
      examId: isTestRange ? (examId || null) : null,
    });
  };

  return (
    <div className="material-form">
      <label className="photo-picker">
        {previewUrl ? (
          <img src={previewUrl} alt="プレビュー" className="photo-preview" />
        ) : isEditing ? (
          <MaterialPhoto
            id={initialValues.id}
            alt={unitName}
            className="photo-preview"
            version={initialValues.photoVersion}
          />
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
      {isEditing && <p className="form-hint">タップすると写真を差し替えられます</p>}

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
        <>
          <div className="form-field">
            <label htmlFor="material-test-date">テスト実施日</label>
            <input
              id="material-test-date"
              type="date"
              value={testDate}
              onChange={(e) => setTestDate(e.target.value)}
            />
          </div>

          <div className="form-field">
            <label htmlFor="material-exam">テストタグ</label>
            <select id="material-exam" value={examId} onChange={(e) => setExamId(e.target.value)}>
              <option value="">(なし)</option>
              {exams.map((ex) => (
                <option key={ex.id} value={ex.id}>{ex.name}</option>
              ))}
            </select>
          </div>

          <div className="form-field form-field-row">
            <input
              type="text"
              value={newExamName}
              onChange={(e) => setNewExamName(e.target.value)}
              placeholder="新しいテストタグ(例: 2026年後期中間)"
              className="chip-add-input"
            />
            <button type="button" className="btn btn-secondary btn-small" onClick={handleAddExam}>
              追加
            </button>
          </div>

          <div className="form-field">
            <label>新しいタグの種類</label>
            <div className="exam-type-toggle">
              <button
                type="button"
                className={`chip ${newExamType === 'small' ? 'chip--active' : ''}`}
                onClick={() => setNewExamType('small')}
              >
                小テスト(単発)
              </button>
              <button
                type="button"
                className={`chip ${newExamType === 'big' ? 'chip--active' : ''}`}
                onClick={() => setNewExamType('big')}
              >
                大テスト(複数日)
              </button>
            </div>
          </div>

          {newExamType === 'big' && (
            <div className="form-field-row">
              <div className="form-field">
                <label htmlFor="exam-start-date">試験開始日</label>
                <input
                  id="exam-start-date"
                  type="date"
                  value={newExamStartDate}
                  onChange={(e) => setNewExamStartDate(e.target.value)}
                />
              </div>
              <div className="form-field">
                <label htmlFor="exam-days">日数</label>
                <input
                  id="exam-days"
                  type="number"
                  min="1"
                  max="14"
                  value={newExamDays}
                  onChange={(e) => setNewExamDays(e.target.value)}
                />
              </div>
            </div>
          )}
        </>
      )}

      <div className="form-actions">
        <button type="button" className="btn btn-secondary" onClick={onCancel}>キャンセル</button>
        <button type="button" className="btn btn-primary" onClick={handleSubmit} disabled={!canSubmit}>
          {submitLabel}
        </button>
      </div>
    </div>
  );
}
