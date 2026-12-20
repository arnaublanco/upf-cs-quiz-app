import { formatCountdown } from '../lib/timer';
import { useQuizLocale } from '../hooks/useQuizLocale';

interface QuestionTimerProps {
  timeLimitSeconds: number;
  remainingSeconds: number;
  expired: boolean;
  active: boolean;
}

export function QuestionTimer({
  timeLimitSeconds,
  remainingSeconds,
  expired,
  active,
}: QuestionTimerProps) {
  const { t } = useQuizLocale();

  if (!active) {
    return null;
  }

  const urgent = !expired && remainingSeconds <= 10;

  return (
    <div className="mb-4 quiz-card-muted px-4 py-3">
      <div className="flex items-center justify-end">
        <span
          className={`text-sm font-medium ${
            expired
              ? 'text-rose-500 dark:text-rose-400'
              : urgent
                ? 'text-amber-600 dark:text-amber-400'
                : 'quiz-text-body'
          }`}
        >
          {expired ? t('timer.timeUp') : formatCountdown(remainingSeconds)}
        </span>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-neutral-800">
        <div
          className={`h-full rounded-full transition-all duration-300 ${
            expired ? 'bg-rose-500' : urgent ? 'bg-amber-500' : 'bg-cyan-500'
          }`}
          style={{
            width: `${expired ? 0 : (remainingSeconds / timeLimitSeconds) * 100}%`,
          }}
        />
      </div>
    </div>
  );
}
