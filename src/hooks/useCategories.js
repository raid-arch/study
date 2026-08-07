import { useState, useCallback, useMemo, useEffect } from 'react';

const STORAGE_KEY = 'study-categories-v1';

function loadCategories() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveCategories(categories) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(categories));
  } catch {
    // ignore
  }
}

// 教材ライブラリと単語帳で共有する科目カテゴリ。
// 削除は非表示化(deleted: true)のみで、IDは残す。
// 同名で再作成した際に元のIDへ復元し、既存の教材・デッキが「未分類」に切り離されたままにならないようにする。
export function useCategories() {
  const [allCategories, setAllCategories] = useState(loadCategories);

  useEffect(() => {
    saveCategories(allCategories);
  }, [allCategories]);

  const addCategory = useCallback((name) => {
    const trimmed = name.trim();
    if (!trimmed) return null;
    // ランダムIDは setState の更新関数の外で1回だけ生成する。
    // 更新関数の中で生成すると、StrictModeの二重呼び出しで呼び出しごとに違うIDが作られ、
    // 画面上のID(この関数の戻り値)と実際に保存されるIDがズレてしまう。
    const newId = crypto.randomUUID();
    let resultId = newId;
    setAllCategories((prev) => {
      const existing = prev.find((c) => c.name === trimmed);
      if (existing) {
        resultId = existing.id;
        if (!existing.deleted) return prev;
        return prev.map((c) => (c.id === existing.id ? { ...c, deleted: false } : c));
      }
      return [...prev, { id: newId, name: trimmed, deleted: false }];
    });
    return resultId;
  }, []);

  const removeCategory = useCallback((id) => {
    setAllCategories((prev) => prev.map((c) => (c.id === id ? { ...c, deleted: true } : c)));
  }, []);

  const categories = useMemo(() => allCategories.filter((c) => !c.deleted), [allCategories]);

  return { categories, addCategory, removeCategory };
}
