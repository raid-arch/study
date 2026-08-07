import { useMemo, useState } from 'react';
import { useCategories } from '../hooks/useCategories';
import { useMaterials } from '../hooks/useMaterials';
import { useExams } from '../hooks/useExams';
import { useFlashcards } from '../hooks/useFlashcards';
import { useMockTestScores } from '../hooks/useMockTestScores';
import { CategoryChips } from '../components/CategoryChips';
import { MaterialCard } from '../components/MaterialCard';
import { MaterialDetail } from '../components/MaterialDetail';
import { AddMaterialForm } from '../components/AddMaterialForm';
import { MockTestView } from '../components/MockTestView';
import { daysUntil, formatDaysUntil } from '../utils/date';

export function MaterialsPage() {
  const { categories, addCategory, removeCategory } = useCategories();
  const { materials, addMaterial, updateMaterial, updateMaterialPhoto, removeMaterial } = useMaterials();
  const { exams, addExam } = useExams();
  const { decks, cards } = useFlashcards();
  const { addResult, getBest } = useMockTestScores();

  const [selectedCategory, setSelectedCategory] = useState('all');
  const [testRangeOnly, setTestRangeOnly] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [viewingId, setViewingId] = useState(null);
  const [mockTestExamId, setMockTestExamId] = useState(null);

  const categoryName = (id) => categories.find((c) => c.id === id)?.name ?? '未分類';
  const examName = (id) => exams.find((e) => e.id === id)?.name ?? null;

  const examGroups = useMemo(() => {
    const map = new Map();
    materials.forEach((m) => {
      if (!m.isTestRange || !m.examId) return;
      if (!map.has(m.examId)) map.set(m.examId, []);
      map.get(m.examId).push(m);
    });
    return [...map.entries()]
      .map(([examId, mats]) => {
        const exam = exams.find((e) => e.id === examId) ?? null;
        const nearestDays = mats.reduce((min, m) => {
          const d = daysUntil(m.testDate);
          if (d === null) return min;
          return min === null ? d : Math.min(min, d);
        }, null);
        // 大テストは試験期間の開始日を基準にカウントダウンする(個々の教材日ではなく期間全体)。
        const countdownDays = exam?.type === 'big' && exam.startDate ? daysUntil(exam.startDate) : nearestDays;
        const categoryIds = new Set(mats.map((m) => m.categoryId));
        const deckIds = new Set(decks.filter((d) => categoryIds.has(d.categoryId)).map((d) => d.id));
        const poolCards = cards.filter((c) => deckIds.has(c.deckId));
        return {
          examId,
          name: exam?.name ?? '(名称未設定)',
          type: exam?.type ?? 'small',
          startDate: exam?.startDate ?? null,
          days: exam?.days ?? null,
          nearestDays: countdownDays,
          materialCount: mats.length,
          poolCards,
        };
      })
      .sort((a, b) => (a.nearestDays ?? Infinity) - (b.nearestDays ?? Infinity));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [materials, exams, decks, cards]);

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

  const handleUpdate = (id, payload) => {
    const { blob, ...patch } = payload;
    updateMaterial(id, patch);
    if (blob) updateMaterialPhoto(id, blob);
  };

  const mockTestGroup = examGroups.find((g) => g.examId === mockTestExamId) || null;

  if (mockTestGroup) {
    return (
      <MockTestView
        examName={mockTestGroup.name}
        cards={mockTestGroup.poolCards}
        previousBest={getBest(mockTestGroup.examId)}
        onFinish={(correct, total) => addResult(mockTestGroup.examId, correct, total)}
        onExit={() => setMockTestExamId(null)}
      />
    );
  }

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

      {examGroups.length > 0 && (
        <div className="exam-group-list">
          {examGroups.map((g) => (
            <div key={g.examId} className="exam-group-card">
              <div className="exam-group-info">
                <span className="exam-group-name">
                  {g.name}
                  <span className="exam-group-type-badge">{g.type === 'big' ? '大テスト' : '小テスト'}</span>
                </span>
                <span className="exam-group-meta">
                  {g.nearestDays !== null ? formatDaysUntil(g.nearestDays) : ''}
                  {g.type === 'big' && g.startDate ? ` (${g.startDate}〜${g.days}日間)` : ''}
                  {' '}· 教材{g.materialCount}件 · カード{g.poolCards.length}枚
                </span>
              </div>
              <button
                type="button"
                className="btn btn-primary btn-small"
                disabled={g.poolCards.length === 0}
                onClick={() => setMockTestExamId(g.examId)}
              >
                模擬テスト
              </button>
            </div>
          ))}
        </div>
      )}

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
              examName={examName(m.examId)}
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
              exams={exams}
              onAddExam={addExam}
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
          examName={examName(viewingMaterial.examId)}
          categories={categories}
          exams={exams}
          onAddCategory={addCategory}
          onAddExam={addExam}
          onClose={() => setViewingId(null)}
          onDelete={handleDelete}
          onUpdate={handleUpdate}
        />
      )}
    </div>
  );
}
