import { useState, useCallback } from 'react';
import { savePhoto, deletePhoto } from '../utils/imageDb';

const STORAGE_KEY = 'study-materials-v1';

function loadMaterials() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveMaterials(materials) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(materials));
  } catch {
    // ignore
  }
}

// プリント写真のメタ情報(教科・単元・テスト範囲)を管理する。画像本体は IndexedDB に保存する。
export function useMaterials() {
  const [materials, setMaterials] = useState(loadMaterials);

  const addMaterial = useCallback(async ({ categoryId, unitName, isTestRange, testDate, examId, blob }) => {
    const id = crypto.randomUUID();
    await savePhoto(id, blob);
    const record = {
      id,
      categoryId,
      unitName: unitName.trim(),
      isTestRange: !!isTestRange,
      testDate: testDate || null,
      examId: examId || null,
      createdAt: Date.now(),
    };
    setMaterials((prev) => {
      const next = [...prev, record];
      saveMaterials(next);
      return next;
    });
    return id;
  }, []);

  const updateMaterial = useCallback((id, patch) => {
    setMaterials((prev) => {
      const next = prev.map((m) => (m.id === id ? { ...m, ...patch } : m));
      saveMaterials(next);
      return next;
    });
  }, []);

  // 写真を差し替える。photoVersion を更新し、MaterialPhoto に再読み込みさせる。
  const updateMaterialPhoto = useCallback(async (id, blob) => {
    await savePhoto(id, blob);
    setMaterials((prev) => {
      const next = prev.map((m) => (m.id === id ? { ...m, photoVersion: Date.now() } : m));
      saveMaterials(next);
      return next;
    });
  }, []);

  const removeMaterial = useCallback((id) => {
    deletePhoto(id);
    setMaterials((prev) => {
      const next = prev.filter((m) => m.id !== id);
      saveMaterials(next);
      return next;
    });
  }, []);

  return { materials, addMaterial, updateMaterial, updateMaterialPhoto, removeMaterial };
}
