import { useEffect, useState } from 'react';
import { useQuizLocale } from '../hooks/useQuizLocale';
import { GlassCard } from './liquid-glass';

interface QuizSessionCardProps {
  title: string;
  seminar: string;
  participantCount: number;
  studentName: string | null;
  onEditName?: () => void;
}

export function QuizSessionCard({
  title,
  seminar,
  participantCount,
  studentName,
  onEditName,
}: QuizSessionCardProps) {
  const { t } = useQuizLocale();
  const [dotCount, setDotCount] = useState(1);

  useEffect(() => {
    const id = setInterval(() => {
      setDotCount((prev) => (prev % 3) + 1);
    }, 500);
    return () => clearInterval(id);
  }, []);

  return (
    <GlassCard live className="w-full max-w-md p-6">
      {/* Title and Seminar Info */}
      <div className="mb-4">
        <h3 className="text-lg font-semibold quiz-heading">{title}</h3>
        <p className="mt-1 text-sm quiz-text-muted">{seminar}</p>
      </div>

      {/* Divider */}
      <div className="mb-4 h-px bg-gradient-to-r from-transparent via-slate-300 to-transparent" />

      {/* Info */}
      <div className="space-y-2">
        {studentName && (
          <div className="flex items-center justify-between">
            <span className="text-sm quiz-text-muted">{t('student.nameLabel')}:</span>
            <span className="text-sm font-medium quiz-text-body">
              {studentName}
              {onEditName && (
                <>
                  {' ('}
                  <button
                    type="button"
                    onClick={onEditName}
                    className="cursor-pointer font-normal text-cyan-600 underline-offset-2 hover:underline"
                  >
                    {t('student.editName')}
                  </button>
                  {')'}
                </>
              )}
            </span>
          </div>
        )}

        <div className="flex items-center justify-between">
          <span className="text-sm quiz-text-muted">{t('student.participants')}:</span>
          <span className="text-sm font-medium quiz-text-body">{participantCount}</span>
        </div>
      </div>

      <p className="mt-5 text-center text-sm quiz-text-muted">
        {t('student.waitingForInstructor')}
        <span className="inline-block w-[1.2em] text-left">{'.'.repeat(dotCount)}</span>
      </p>
    </GlassCard>
  );
}
