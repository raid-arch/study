import { useState, useCallback } from 'react';
import { getTodayKey, loadData, saveData } from '../utils/storage';

const POINTS_PER_SESSION = 10;

// 学習記録(目標・完了本数・ポイント)を localStorage と同期して管理するフック。
export function useStudyData() {
  const [data, setData] = useState(loadData);

  const todayKey = getTodayKey();
  const todayRecord = data.records[todayKey] || { completed: 0, points: 0 };

  const completeSession = useCallback(() => {
    setData((prev) => {
      const key = getTodayKey();
      const prevRecord = prev.records[key] || { completed: 0, points: 0 };
      const nextRecord = {
        completed: prevRecord.completed + 1,
        points: prevRecord.points + POINTS_PER_SESSION,
      };
      const next = {
        ...prev,
        totalPoints: prev.totalPoints + POINTS_PER_SESSION,
        records: { ...prev.records, [key]: nextRecord },
      };
      saveData(next);
      return next;
    });
  }, []);

  const adjustDailyGoal = useCallback((delta) => {
    setData((prev) => {
      const next = { ...prev, dailyGoal: Math.max(1, prev.dailyGoal + delta) };
      saveData(next);
      return next;
    });
  }, []);

  return {
    dailyGoal: data.dailyGoal,
    totalPoints: data.totalPoints,
    todayCompleted: todayRecord.completed,
    pointsPerSession: POINTS_PER_SESSION,
    records: data.records,
    completeSession,
    adjustDailyGoal,
  };
}
