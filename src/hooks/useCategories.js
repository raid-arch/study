import { useState, useCallback } from 'react';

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
export function useCategories() {
  const [categories, setCategories] = useState(loadCategories);

  const addCategory = useCallback((name) => {
    const trimmed = name.trim();
    if (!trimmed) return null;
    let newId = null;
    setCategories((prev) => {
      const existing = prev.find((c) => c.name === trimmed);
      if (existing) {
        newId = existing.id;
        return prev;
      }
      newId = crypto.randomUUID();
      const next = [...prev, { id: newId, name: trimmed }];
      saveCategories(next);
      return next;
    });
    return newId;
  }, []);

  const removeCategory = useCallback((id) => {
    setCategories((prev) => {
      const next = prev.filter((c) => c.id !== id);
      saveCategories(next);
      return next;
    });
  }, []);

  return { categories, addCategory, removeCategory };
}
