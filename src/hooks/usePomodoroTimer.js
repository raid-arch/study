import { useState, useRef, useEffect, useCallback } from 'react';

export const WORK_SECONDS = 25 * 60;
export const BREAK_SECONDS = 5 * 60;

// 集中フェーズと休憩フェーズを切り替えるポモドーロタイマー。
// バックグラウンドでのタイマー間引きに影響されないよう、終了時刻(endTime)基準で残り秒数を計算する。
export function usePomodoroTimer({ onWorkComplete }) {
  const [phase, setPhase] = useState('work'); // 'work' | 'break'
  const [isRunning, setIsRunning] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(WORK_SECONDS);
  const endTimeRef = useRef(null);
  const intervalRef = useRef(null);

  const phaseDuration = phase === 'work' ? WORK_SECONDS : BREAK_SECONDS;

  // setState の updater 関数内で副作用(onWorkComplete呼び出し等)を実行すると
  // StrictMode の二重呼び出しで完了が二重カウントされるため、phase を依存配列に入れて外側で分岐する。
  const finishPhase = useCallback(() => {
    setIsRunning(false);
    endTimeRef.current = null;
    if (phase === 'work') {
      onWorkComplete?.();
      setPhase('break');
      setSecondsLeft(BREAK_SECONDS);
    } else {
      setPhase('work');
      setSecondsLeft(WORK_SECONDS);
    }
  }, [phase, onWorkComplete]);

  const tick = useCallback(() => {
    if (endTimeRef.current == null) return;
    const remainingMs = endTimeRef.current - Date.now();
    const remaining = Math.max(0, Math.ceil(remainingMs / 1000));
    setSecondsLeft(remaining);
    if (remaining <= 0) {
      finishPhase();
    }
  }, [finishPhase]);

  useEffect(() => {
    if (!isRunning) return undefined;
    intervalRef.current = setInterval(tick, 250);
    return () => clearInterval(intervalRef.current);
  }, [isRunning, tick]);

  const start = useCallback(() => {
    endTimeRef.current = Date.now() + secondsLeft * 1000;
    setIsRunning(true);
  }, [secondsLeft]);

  const pause = useCallback(() => {
    setIsRunning(false);
    endTimeRef.current = null;
  }, []);

  const reset = useCallback(() => {
    setIsRunning(false);
    endTimeRef.current = null;
    setSecondsLeft(phaseDuration);
  }, [phaseDuration]);

  const skip = useCallback(() => {
    setIsRunning(false);
    endTimeRef.current = null;
    if (phase === 'work') {
      setPhase('break');
      setSecondsLeft(BREAK_SECONDS);
    } else {
      setPhase('work');
      setSecondsLeft(WORK_SECONDS);
    }
  }, [phase]);

  return { phase, isRunning, secondsLeft, phaseDuration, start, pause, reset, skip };
}
