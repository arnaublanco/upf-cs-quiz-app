import { buildTextAnswerFrequencies, getCorrectAnswerLabel, normalizeTextAnswer } from '../lib/answers';
import type { Question, QuestionResponses } from '../types/quiz';
import { isMultipleChoiceQuestion, isTextQuestion } from '../types/quiz';
import { useQuizLocale } from '../hooks/useQuizLocale';
import { ResponseChart } from './ResponseChart';

interface ResponseInsightsProps {
  question: Question;
  responses: QuestionResponses;
  showCorrectHighlight?: boolean;
}

export function ResponseInsights({
  question,
  responses,
  showCorrectHighlight = false,
}: ResponseInsightsProps) {
  if (isMultipleChoiceQuestion(question)) {
    return (
      <ResponseChart
        responses={responses}
        correctAnswer={question.correctAnswer}
        showCorrectHighlight={showCorrectHighlight}
      />
    );
  }

  if (isTextQuestion(question)) {
    return (
      <TextResponseSummary
        responses={responses}
        correctAnswer={question.correctAnswer}
        showCorrectHighlight={showCorrectHighlight}
        correctLabel={getCorrectAnswerLabel(question)}
      />
    );
  }

  return null;
}

interface TextResponseSummaryProps {
  responses: QuestionResponses;
  correctAnswer: string;
  correctLabel: string;
  showCorrectHighlight?: boolean;
}

function TextResponseSummary({
  responses,
  correctAnswer,
  correctLabel,
  showCorrectHighlight = false,
}: TextResponseSummaryProps) {
  const { t } = useQuizLocale();
  const { rows, total } = buildTextAnswerFrequencies(responses);
  const normalizedCorrect = normalizeTextAnswer(correctAnswer);

  return (
    <section className="rounded-[28px] border border-neutral-950/15 p-6 dark:border-white/20">
      <div className="mb-4">
        <h2 className="text-lg font-semibold quiz-heading">{t('responses.liveResponses')}</h2>
        <p className="text-sm quiz-text-muted">
          {t('responses.studentsAnswered', {
            count: total,
            students: total === 1 ? t('common.student') : t('common.students'),
          })}
        </p>
      </div>

      {total === 0 ? (
        <p className="text-sm quiz-text-subtle">{t('responses.waitingFirst')}</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[20rem] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-neutral-700">
                <th className="pb-2 pr-4 font-medium quiz-text-body">{t('common.answer')}</th>
                <th className="pb-2 pr-4 font-medium quiz-text-body">{t('common.count')}</th>
                <th className="pb-2 font-medium quiz-text-body">{t('common.percent')}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const isCorrect =
                  showCorrectHighlight &&
                  normalizeTextAnswer(row.answer) === normalizedCorrect;

                return (
                  <tr
                    key={row.answer}
                    className={`border-b border-slate-100 dark:border-neutral-800 ${
                      isCorrect ? 'bg-emerald-500/10' : ''
                    }`}
                  >
                    <td
                      className={`py-2.5 pr-4 font-mono ${
                        isCorrect
                          ? 'font-semibold text-emerald-600 dark:text-emerald-400'
                          : 'quiz-text-body'
                      }`}
                    >
                      {row.answer}
                      {isCorrect ? ' ✓' : ''}
                    </td>
                    <td className="py-2.5 pr-4 quiz-text-muted">{row.count}</td>
                    <td className="py-2.5 quiz-text-muted">{row.percent}%</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {showCorrectHighlight ? (
        <p className="mt-4 text-sm quiz-text-muted">
          {t('responses.expectedAnswer')}{' '}
          <span className="font-mono font-medium quiz-accent-strong">{correctLabel}</span>
        </p>
      ) : null}
    </section>
  );
}
