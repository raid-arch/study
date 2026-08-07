import { MaterialPhoto } from './MaterialPhoto';
import { daysUntil, formatDaysUntil } from '../utils/date';

export function MaterialCard({ material, categoryName, examName, onClick }) {
  const days = material.isTestRange ? daysUntil(material.testDate) : null;

  return (
    <button type="button" className="material-card" onClick={onClick}>
      <MaterialPhoto id={material.id} alt={material.unitName} className="material-card-photo" version={material.photoVersion} />
      <div className="material-card-body">
        <span className="material-card-category">{categoryName}</span>
        <span className="material-card-unit">{material.unitName}</span>
        {material.isTestRange && (
          <span className="material-card-badge">
            {days !== null ? formatDaysUntil(days) : 'テスト範囲'}
            {examName ? ` · ${examName}` : ''}
          </span>
        )}
      </div>
    </button>
  );
}
