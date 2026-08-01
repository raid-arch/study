import { useMemo, useState } from 'react';
import { useCategories } from '../hooks/useCategories';
import { useMaterials } from '../hooks/useMaterials';
import { CategoryChips } from '../components/CategoryChips';
import { MaterialCard } from '../components/MaterialCard';
import { MaterialDetail } from '../components/MaterialDetail';
import { AddMaterialForm } from '../components/AddMaterialForm';
import { daysUntil } from '../utils/date';

export function MaterialsPage() {
  const { categories, addCategory, removeCategory } = useCategories();
  const { materials, addMaterial, removeMaterial } = useMaterials();

  const [selectedCategory, setSelectedCategory] = useState('all');
  const [testRangeOnly, setTestRangeOnly] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [viewingId, setViewingId] = useState(null);

  const categoryName = (id) => categories.find((c) => c.id === id)?.name ?? '未分類';

  const filtered = useMemo(() => {
    let list = materials;
    if (selectedCategory !== 'all') {
      list = list.filter((m) => m.categoryId === selectedCategory);
    }
    if (testRangeOnly) {
      list = list.filter((m) => m.isTestRange);
      list = [...list].sort((a, b) => (daysUntil(a.testDate) ?? Infinity) - (daysUntil(b.testDate) ?? Infinity));
    } else {
      list = [...list].sort((a, b) => b.createdAt - a.createdAt);
    }
    return list;
  }, [materials, selectedCategory, testRangeOnly]);

  const viewingMaterial = materials.find((m) => m.id === viewingId) || null;

  const handleAddSubmit = async (payload) => {
    await addMaterial(payload);
    setShowAddForm(false);
  };

  const handleDelete = (id) => {
    removeMaterial(id);
    setViewingId(null);
  };

  return (
    <div className="page-stack">
      <CategoryChips
        categories={categories}
        selectedId={selectedCategory}
        onSelect={setSelectedCategory}
        onAdd={addCategory}
        onRemove={removeCategory}
      />

      <div className="toolbar">
        <label className="toggle">
          <input
            type="checkbox"
            checked={testRangeOnly}
            onChange={(e) => setTestRangeOnly(e.target.checked)}
          />
          テスト範囲のみ表示
        </label>
        <button type="button" className="btn btn-primary btn-small" onClick={() => setShowAddForm(true)}>
          ＋ プリントを追加
        </button>
      </div>

      {filtered.length === 0 ? (
        <p className="empty-message">
          {materials.length === 0 ? 'まだプリントが登録されていません。' : '該当するプリントがありません。'}
        </p>
      ) : (
        <div className="material-grid">
          {filtered.map((m) => (
            <MaterialCard
              key={m.id}
              material={m}
              categoryName={categoryName(m.categoryId)}
              onClick={() => setViewingId(m.id)}
            />
          ))}
        </div>
      )}

      {showAddForm && (
        <div className="detail-overlay">
          <div className="detail-panel">
            <button type="button" className="detail-close" onClick={() => setShowAddForm(false)} aria-label="閉じる">×</button>
            <AddMaterialForm
              categories={categories}
              onAddCategory={addCategory}
              onSubmit={handleAddSubmit}
              onCancel={() => setShowAddForm(false)}
            />
          </div>
        </div>
      )}

      {viewingMaterial && (
        <MaterialDetail
          material={viewingMaterial}
          categoryName={categoryName(viewingMaterial.categoryId)}
          onClose={() => setViewingId(null)}
          onDelete={handleDelete}
        />
      )}
    </div>
  );
}
