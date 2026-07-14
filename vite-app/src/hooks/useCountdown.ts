import { useEffect, useState } from "react";

export interface CountdownValue {
  minutes: number;
  seconds: number;
  totalSeconds: number;
  isExpired: boolean;
}

function getDeadline(expiresAt: string | null) {
  if (!expiresAt) {
    return null;
  }

  const deadline = Date.parse(expiresAt);
  return Number.isFinite(deadline) ? deadline : null;
}

function getTotalSeconds(expiresAt: string | null, now: number) {
  const deadline = getDeadline(expiresAt);

  if (deadline === null) {
    return 0;
  }

  return Math.max(0, Math.ceil((deadline - now) / 1000));
}

export function useCountdown(expiresAt: string | null): CountdownValue {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const deadline = getDeadline(expiresAt);

    if (deadline === null || deadline <= Date.now()) {
      return;
    }

    const intervalId = window.setInterval(() => {
      const nextTime = Date.now();
      setNow(nextTime);

      if (nextTime >= deadline) {
        window.clearInterval(intervalId);
      }
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [expiresAt]);

  const totalSeconds = getTotalSeconds(expiresAt, now);

  return {
    minutes: Math.floor(totalSeconds / 60),
    seconds: totalSeconds % 60,
    totalSeconds,
    isExpired: totalSeconds === 0,
  };
}
