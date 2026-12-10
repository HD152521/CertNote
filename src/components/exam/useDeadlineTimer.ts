'use client';
import { useCallback, useEffect, useState } from 'react';

const TICK_MS = 500;

/** 마감 시각까지 남은 초(올림, 0 미만 없음). 시계 기준이라 탭이 쓰로틀돼도 어긋나지 않는다. */
export function remainingSeconds(deadlineMs: number, nowMs: number): number {
  return Math.max(0, Math.ceil((deadlineMs - nowMs) / 1000));
}

/** Date.now 기준 마감 시각으로 남은 시간을 계산하는 카운트다운. 탭이 다시 보일 때 즉시 보정한다. */
export function useDeadlineTimer(): { timeLeft: number | null; start: (seconds: number | null) => void; stop: () => void } {
  const [deadline, setDeadline] = useState<number | null>(null);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);

  const start = useCallback((seconds: number | null) => {
    if (seconds === null) {
      setDeadline(null);
      setTimeLeft(null);
      return;
    }
    setDeadline(Date.now() + seconds * 1000);
    setTimeLeft(seconds);
  }, []);

  const stop = useCallback(() => {
    setDeadline(null);
    setTimeLeft(null);
  }, []);

  useEffect(() => {
    if (deadline === null) return;
    const tick = () => setTimeLeft(remainingSeconds(deadline, Date.now()));
    const id = setInterval(tick, TICK_MS);
    document.addEventListener('visibilitychange', tick);
    return () => {
      clearInterval(id);
      document.removeEventListener('visibilitychange', tick);
    };
  }, [deadline]);

  return { timeLeft, start, stop };
}
