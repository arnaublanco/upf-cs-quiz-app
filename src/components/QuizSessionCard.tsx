import { GlassCard } from './liquid-glass';

interface QuizSessionCardProps {
  title: string;
  seminar: string;
  university: string;
  status: 'waiting' | 'active' | 'finished';
  participantCount: number;
  studentName: string | null;
  onEditName?: () => void;
}

export function QuizSessionCard({
  title,
  seminar,
  university,
  status,
  participantCount,
  studentName,
  onEditName,
}: QuizSessionCardProps) {
  const statusText = {
    waiting: '⏳ Waiting for Instructor',
    active: '🎯 Quiz Active',
    finished: '✅ Quiz Finished',
  }[status];

  const statusClass = {
    waiting: 'text-amber-600 dark:text-amber-400',
    active: 'text-emerald-600 dark:text-emerald-400',
    finished: 'text-blue-600 dark:text-blue-400',
  }[status];

  return (
    <GlassCard live className="w-full max-w-md p-6">
      {/* Title and Seminar Info */}
      <div className="mb-4">
        <p className="text-xs font-semibold quiz-accent">{university}</p>
        <h3 className="text-lg font-semibold quiz-heading">{title}</h3>
        <p className="mt-1 text-sm quiz-text-muted">{seminar}</p>
      </div>

      {/* Divider */}
      <div className="mb-4 h-px bg-gradient-to-r from-transparent via-slate-300 to-transparent dark:via-slate-700" />

      {/* Status */}
      <div className="mb-3 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-sm quiz-text-muted">Status:</span>
          <span className={`text-sm font-medium ${statusClass}`}>{statusText}</span>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-sm quiz-text-muted">Participants:</span>
          <span className="text-sm font-medium quiz-text-body">{participantCount}</span>
        </div>

        {studentName && (
          <div className="flex items-center justify-between">
            <span className="text-sm quiz-text-muted">Your name:</span>
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium quiz-text-body">{studentName}</span>
              {onEditName && (
                <button
                  type="button"
                  onClick={onEditName}
                  className="text-xs text-cyan-600 underline-offset-1 hover:underline dark:text-cyan-400"
                >
                  edit
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </GlassCard>
  );
}
