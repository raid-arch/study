import { useState, useCallback } from 'react';

const STORAGE_KEY = 'study-mock-test-scores-v1';

function loadScores() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveScores(scores) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(scores));
  } catch {
    // ignore
  }
}

// テストタグごとの模擬テスト結果履歴(自己ベスト比較用)。
export function useMockTestScores() {
  const [scores, setScores] = useState(loadScores);

  const addResult = useCallback((examId, correct, total) => {
    setScores((prev) => {
      const history = prev[examId] || [];
      const next = {
        ...prev,
        [examId]: [...history, { ts: Date.now(), correct, total }],
      };
      saveScores(next);
      return next;
    });
  }, []);

  const getBest = useCallback(
    (examId) => {
      const history = scores[examId] || [];
      if (history.length === 0) return null;
      return history.reduce((best, r) => {
        const pct = r.total ? r.correct / r.total : 0;
        return pct > best ? pct : best;
      }, 0);
    },
    [scores],
  );

  return { addResult, getBest };
}
