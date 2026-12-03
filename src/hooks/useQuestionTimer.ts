import { useEffect, useState } from 'react';
import {
  getRemainingSeconds,
  getTimerProgress,
  isTimerExpired,
} from '../lib/timer';

export function useQuestionTimer(timeLimitSeconds: number, startedAt: number, enabled: boolean) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!enabled || timeLimitSeconds <= 0 || startedAt <= 0) {
      return;
    }

    const interval = window.setInterval(() => {
      setNow(Date.now());
    }, 250);

    return () => {
      window.clearInterval(interval);
    };
  }, [enabled, timeLimitSeconds, startedAt]);

  if (!enabled || timeLimitSeconds <= 0) {
    return {
      remainingSeconds: timeLimitSeconds,
      expired: false,
      progress: 0,
      active: false,
    };
  }

  if (startedAt <= 0) {
    return {
      remainingSeconds: timeLimitSeconds,
      expired: false,
      progress: 0,
      active: false,
    };
  }

  return {
    remainingSeconds: getRemainingSeconds(timeLimitSeconds, startedAt, now),
    expired: isTimerExpired(timeLimitSeconds, startedAt, now),
    progress: getTimerProgress(timeLimitSeconds, startedAt, now),
    active: true,
  };
}
