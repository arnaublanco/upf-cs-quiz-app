import { useEffect, useState } from 'react';
import { GlassCard } from './liquid-glass';

interface QuizSessionCardProps {
  title: string;
  seminar: string;
  status: 'waiting' | 'active' | 'finished';
  participantCount: number;
  studentName: string | null;
  onEditName?: () => void;
}

export function QuizSessionCard({
  title,
  seminar,
  status,
  participantCount,
  studentName,
  onEditName,
}: QuizSessionCardProps) {
  const [dotCount, setDotCount] = useState(1);

  useEffect(() => {
    if (status !== 'waiting') {
      return;
    }
    const id = setInterval(() => {
      setDotCount((prev) => (prev % 3) + 1);
    }, 500);
    return () => clearInterval(id);
  }, [status]);

  const statusClass = {
    waiting: 'quiz-text-muted dark:text-neutral-300!',
    active: 'text-emerald-600 dark:text-emerald-400',
    finished: 'text-blue-600 dark:text-blue-400',
  }[status];

  return (
    <GlassCard live className="w-full max-w-md p-6">
      {/* Title and Seminar Info */}
      <div className="mb-4">
        <h3 className="text-lg font-semibold quiz-heading">{title}</h3>
        <p className="mt-1 text-sm quiz-text-muted dark:text-neutral-300!">{seminar}</p>
      </div>

      {/* Divider */}
      <div className="mb-4 h-px bg-gradient-to-r from-transparent via-slate-300 to-transparent dark:via-white/45" />

      {/* Info */}
      <div className="space-y-2">
        {studentName && (
          <div className="flex items-center justify-between">
            <span className="text-sm quiz-text-muted dark:text-neutral-300!">Your name:</span>
            <span className="text-sm font-medium quiz-text-body">
              {studentName}
              {onEditName && (
                <>
                  {' ('}
                  <button
                    type="button"
                    onClick={onEditName}
                    className="cursor-pointer font-normal text-cyan-600 underline-offset-2 hover:underline dark:text-cyan-400"
                  >
                    Change name
                  </button>
                  {')'}
                </>
              )}
            </span>
          </div>
        )}

        <div className="flex items-center justify-between">
          <span className="text-sm quiz-text-muted dark:text-neutral-300!">Participants:</span>
          <span className="text-sm font-medium quiz-text-body">{participantCount}</span>
        </div>
      </div>

      <p className={`mt-5 text-center text-sm ${statusClass}`}>
        {status === 'waiting' ? (
          <>
            Waiting for instructor
            <span className="inline-block w-[1.2em] text-left">{'.'.repeat(dotCount)}</span>
          </>
        ) : status === 'active' ? (
          'Quiz active'
        ) : (
          'Quiz finished'
        )}
      </p>
    </GlassCard>
  );
}
