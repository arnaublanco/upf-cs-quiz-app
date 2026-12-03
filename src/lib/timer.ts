export function formatCountdown(totalSeconds: number): string {
  const seconds = Math.max(0, totalSeconds);
  const minutes = Math.floor(seconds / 60);
  const remainder = seconds % 60;
  if (minutes > 0) {
    return `${minutes}:${remainder.toString().padStart(2, '0')}`;
  }
  return `${seconds}s`;
}

export function getRemainingSeconds(
  timeLimitSeconds: number,
  startedAt: number,
  now = Date.now(),
): number {
  if (timeLimitSeconds <= 0 || startedAt <= 0) {
    return timeLimitSeconds;
  }
  return Math.max(0, Math.ceil((startedAt + timeLimitSeconds * 1000 - now) / 1000));
}

export function isTimerExpired(
  timeLimitSeconds: number,
  startedAt: number,
  now = Date.now(),
): boolean {
  if (timeLimitSeconds <= 0 || startedAt <= 0) {
    return false;
  }
  return startedAt + timeLimitSeconds * 1000 <= now;
}

export function getTimerProgress(
  timeLimitSeconds: number,
  startedAt: number,
  now = Date.now(),
): number {
  if (timeLimitSeconds <= 0 || startedAt <= 0) {
    return 1;
  }
  const elapsed = now - startedAt;
  const total = timeLimitSeconds * 1000;
  return Math.min(1, Math.max(0, elapsed / total));
}
