import { useCallback, useEffect, useRef, useState } from 'react';
import { usePomodoroTimer } from '../hooks/usePomodoroTimer';
import { useStudyData } from '../hooks/useStudyData';
import { Timer } from '../components/Timer';
import { ProgressPanel } from '../components/ProgressPanel';
import { RewardToast } from '../components/RewardToast';
import { playChime } from '../utils/sound';

export function TimerPage() {
  const {
    dailyGoal,
    totalPoints,
    todayCompleted,
    pointsPerSession,
    completeSession,
    adjustDailyGoal,
  } = useStudyData();

  const [showReward, setShowReward] = useState(false);
  const hideTimerRef = useRef(null);

  const handleWorkComplete = useCallback(() => {
    completeSession();
    playChime();
    setShowReward(true);
    clearTimeout(hideTimerRef.current);
    hideTimerRef.current = setTimeout(() => setShowReward(false), 2600);
  }, [completeSession]);

  useEffect(() => () => clearTimeout(hideTimerRef.current), []);

  const timer = usePomodoroTimer({ onWorkComplete: handleWorkComplete });

  return (
    <div className="page-stack">
      <Timer {...timer} />
      <ProgressPanel
        todayCompleted={todayCompleted}
        dailyGoal={dailyGoal}
        totalPoints={totalPoints}
        onAdjustGoal={adjustDailyGoal}
      />
      <RewardToast visible={showReward} points={pointsPerSession} />
    </div>
  );
}
