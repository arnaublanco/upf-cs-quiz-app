import { ANSWER_LABELS, type AnswerIndex, type QuestionResponses } from '../types/quiz';
import { useQuizLocale } from '../hooks/useQuizLocale';

interface ResponseChartProps {
  responses: QuestionResponses;
  correctAnswer?: AnswerIndex;
  showCorrectHighlight?: boolean;
}

function buildDistribution(responses: QuestionResponses) {
  const counts: Record<AnswerIndex, number> = { 0: 0, 1: 0, 2: 0, 3: 0 };

  for (const value of Object.values(responses)) {
    if (typeof value === 'number' && value >= 0 && value <= 3) {
      counts[value as AnswerIndex] += 1;
    }
  }

  const total = Object.values(counts).reduce((sum, count) => sum + count, 0);
  return { counts, total };
}

export function ResponseChart({
  responses,
  correctAnswer,
  showCorrectHighlight = false,
}: ResponseChartProps) {
  const { t } = useQuizLocale();
  const { counts, total } = buildDistribution(responses);

  return (
    <section className="rounded-[28px] border border-neutral-950/15 p-6 dark:border-white/20">
      <div className="mb-4 flex items-end justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold quiz-heading">{t('responses.liveResponses')}</h2>
          <p className="text-sm quiz-text-muted">
            {t('responses.studentsAnswered', {
              count: total,
              students: total === 1 ? t('common.student') : t('common.students'),
            })}
          </p>
        </div>
      </div>

      {total === 0 ? (
        <p className="text-sm quiz-text-subtle">{t('responses.waitingFirst')}</p>
      ) : (
        <div className="space-y-4">
          {ANSWER_LABELS.map((label, index) => {
            const answerIndex = index as AnswerIndex;
            const count = counts[answerIndex];
            const percent = total > 0 ? Math.round((count / total) * 100) : 0;
            const isCorrect = showCorrectHighlight && correctAnswer === answerIndex;

            return (
              <div key={label}>
                <div className="mb-1 flex items-center justify-between text-sm">
                  <span
                    className={
                      isCorrect ? 'font-semibold text-emerald-600 dark:text-emerald-400' : 'quiz-text-body'
                    }
                  >
                    {label}
                    {isCorrect ? ' ✓' : ''}
                  </span>
                  <span className="quiz-text-muted">
                    {count} ({percent}%)
                  </span>
                </div>
                <div className="h-3 overflow-hidden rounded-full bg-slate-200 dark:bg-neutral-800">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      isCorrect ? 'bg-emerald-500' : 'bg-cyan-500'
                    }`}
                    style={{ width: `${percent}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
