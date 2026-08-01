import { MaterialPhoto } from './MaterialPhoto';
import { daysUntil, formatDaysUntil } from '../utils/date';

export function MaterialDetail({ material, categoryName, onClose, onDelete }) {
  const days = material.isTestRange ? daysUntil(material.testDate) : null;

  return (
    <div className="detail-overlay" role="dialog" aria-modal="true">
      <div className="detail-panel">
        <button type="button" className="detail-close" onClick={onClose} aria-label="閉じる">×</button>
        <MaterialPhoto id={material.id} alt={material.unitName} className="detail-photo" />
        <div className="detail-info">
          <span className="material-card-category">{categoryName}</span>
          <h3>{material.unitName}</h3>
          {material.isTestRange && (
            <p className="material-card-badge">
              {days !== null ? formatDaysUntil(days) : 'テスト範囲'}
              {material.testDate ? `(${material.testDate})` : ''}
            </p>
          )}
        </div>
        <button type="button" className="btn btn-secondary" onClick={() => onDelete(material.id)}>
          削除する
        </button>
      </div>
    </div>
  );
}
