import { useState } from 'react';
import { MaterialPhoto } from './MaterialPhoto';
import { AddMaterialForm } from './AddMaterialForm';
import { daysUntil, formatDaysUntil } from '../utils/date';

export function MaterialDetail({
  material, categoryName, examName, categories, exams, onAddCategory, onAddExam,
  onClose, onDelete, onUpdate,
}) {
  const [isEditing, setIsEditing] = useState(false);
  const days = material.isTestRange ? daysUntil(material.testDate) : null;

  if (isEditing) {
    return (
      <div className="detail-overlay" role="dialog" aria-modal="true">
        <div className="detail-panel">
          <button type="button" className="detail-close" onClick={() => setIsEditing(false)} aria-label="閉じる">×</button>
          <AddMaterialForm
            categories={categories}
            onAddCategory={onAddCategory}
            exams={exams}
            onAddExam={onAddExam}
            initialValues={material}
            submitLabel="保存する"
            onSubmit={(payload) => {
              onUpdate(material.id, payload);
              setIsEditing(false);
            }}
            onCancel={() => setIsEditing(false)}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="detail-overlay" role="dialog" aria-modal="true">
      <div className="detail-panel">
        <button type="button" className="detail-close" onClick={onClose} aria-label="閉じる">×</button>
        <MaterialPhoto id={material.id} alt={material.unitName} className="detail-photo" version={material.photoVersion} />
        <div className="detail-info">
          <span className="material-card-category">{categoryName}</span>
          <h3>{material.unitName}</h3>
          {material.isTestRange && (
            <p className="material-card-badge">
              {days !== null ? formatDaysUntil(days) : 'テスト範囲'}
              {material.testDate ? `(${material.testDate})` : ''}
              {examName ? ` · ${examName}` : ''}
            </p>
          )}
        </div>
        <div className="form-actions">
          <button type="button" className="btn btn-secondary" onClick={() => setIsEditing(true)}>編集する</button>
          <button type="button" className="btn btn-secondary" onClick={() => onDelete(material.id)}>削除する</button>
        </div>
      </div>
    </div>
  );
}
