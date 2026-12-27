import { formatCountdown } from '../lib/timer';
import { useQuizLocale } from '../hooks/useQuizLocale';

interface QuestionTimerProps {
  timeLimitSeconds: number;
  remainingSeconds: number;
  expired: boolean;
  active: boolean;
  progress?: number;
}

const SIZE = 52;
const STROKE = 4;
const RADIUS = (SIZE - STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function QuestionTimer({
  timeLimitSeconds,
  remainingSeconds,
  expired,
  active,
  progress,
}: QuestionTimerProps) {
  const { t } = useQuizLocale();

  if (!active) {
    return null;
  }

  const urgent = !expired && remainingSeconds <= 10;
  const remainingRatio = expired
    ? 0
    : progress !== undefined
      ? Math.max(0, Math.min(1, 1 - progress))
      : timeLimitSeconds > 0
        ? Math.max(0, Math.min(1, remainingSeconds / timeLimitSeconds))
        : 0;
  const dashOffset = CIRCUMFERENCE * (1 - remainingRatio);

  const ringColor = expired
    ? 'text-rose-500'
    : urgent
      ? 'text-amber-500'
      : 'text-cyan-500';

  const textColor = expired
    ? 'text-rose-500'
    : urgent
      ? 'text-amber-600'
      : 'quiz-text-body';

  return (
    <div
      className="relative inline-flex shrink-0 items-center justify-center"
      style={{ width: SIZE, height: SIZE }}
      aria-label={expired ? t('timer.timeUp') : formatCountdown(remainingSeconds)}
    >
      <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`} className="-rotate-90" aria-hidden>
        <circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          fill="none"
          stroke="currentColor"
          strokeWidth={STROKE}
          className="text-slate-200"
        />
        <circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          fill="none"
          stroke="currentColor"
          strokeWidth={STROKE}
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={dashOffset}
          className={`transition-[stroke-dashoffset,color] duration-300 ease-linear ${ringColor}`}
        />
      </svg>
      <span className={`absolute text-xs font-semibold tabular-nums ${textColor}`}>
        {expired ? '0s' : formatCountdown(remainingSeconds)}
      </span>
    </div>
  );
}
