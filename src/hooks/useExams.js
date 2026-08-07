import { useState, useCallback, useMemo, useEffect } from 'react';

const STORAGE_KEY = 'study-exams-v1';

function loadExams() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveExams(exams) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(exams));
  } catch {
    // ignore
  }
}

// テストタグ(例: 「2026年後期中間」)の一覧。教材から参照され、模擬テストの出題範囲をまとめる単位になる。
// 削除は非表示化(deleted: true)のみで、IDは残す。
// 同名で再作成した際に元のIDへ復元し、紐づいている教材が切り離されたままにならないようにする。
export function useExams() {
  const [allExams, setAllExams] = useState(loadExams);

  useEffect(() => {
    saveExams(allExams);
  }, [allExams]);

  // options: { type: 'big'|'small', startDate, days } — 大テストは startDate から days 日間の試験期間、
  // 小テストはタグ単位の日付は持たず、各教材の testDate をそのまま使う。
  const addExam = useCallback((name, options = {}) => {
    const trimmed = name.trim();
    if (!trimmed) return null;
    const type = options.type === 'big' ? 'big' : 'small';
    const startDate = type === 'big' ? (options.startDate || null) : null;
    const days = type === 'big' ? (Number(options.days) || 4) : null;
    // ランダムIDは setState の更新関数の外で1回だけ生成する(理由は useCategories.addCategory と同じ)。
    const newId = crypto.randomUUID();
    let resultId = newId;
    setAllExams((prev) => {
      const existing = prev.find((e) => e.name === trimmed);
      if (existing) {
        resultId = existing.id;
        return prev.map((e) => (e.id === existing.id ? { ...e, deleted: false, type, startDate, days } : e));
      }
      return [...prev, { id: newId, name: trimmed, deleted: false, type, startDate, days, createdAt: Date.now() }];
    });
    return resultId;
  }, []);

  const removeExam = useCallback((id) => {
    setAllExams((prev) => prev.map((e) => (e.id === id ? { ...e, deleted: true } : e)));
  }, []);

  const exams = useMemo(() => allExams.filter((e) => !e.deleted), [allExams]);

  return { exams, addExam, removeExam };
}
