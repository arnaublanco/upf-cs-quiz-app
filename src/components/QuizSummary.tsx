import {
  computeClassMeanCorrect,
  computeCorrectnessStats,
  formatStudentAnswer,
  getCorrectAnswerLabel,
  isCorrectResponse,
  parseStudentResponse,
} from '../lib/answers';
import type { SessionResponses } from '../lib/quizState';
import type { Question, StudentResponse } from '../types/quiz';
import { useQuizLocale } from '../hooks/useQuizLocale';
import { InstitutionLogo } from './InstitutionLogo';
import { GlassCard } from './liquid-glass';
import { QuestionCard } from './QuestionCard';
import { QuizAnimatedBackground } from './QuizAnimatedBackground';

const muted = 'quiz-text-muted dark:text-neutral-300!';
const scoreBox = 'rounded-2xl border border-neutral-950/15 px-4 py-3 dark:border-white/20';

interface QuizSummaryProps {
  questions: Question[];
  sessionResponses: SessionResponses;
  studentId: string;
  classTitle: string;
  classSubtitle?: string;
}

function getStudentAnswer(
  sessionResponses: SessionResponses,
  questionIndex: number,
  studentId: string,
): StudentResponse | null {
  const questionResponses = sessionResponses[String(questionIndex)];
  if (!questionResponses) {
    return null;
  }
  return parseStudentResponse(questionResponses[studentId]);
}

export function QuizSummary({
  questions,
  sessionResponses,
  studentId,
  classTitle,
  classSubtitle,
}: QuizSummaryProps) {
  const { locale, t } = useQuizLocale();

  const questionTypeLabels: Record<Question['type'], string> = {
    'multiple-choice': t('questionType.multipleChoice'),
    'fill-in-the-blank': t('questionType.fillInTheBlank'),
    'code-output': t('questionType.codeOutput'),
  };

  const rows = questions.map((question, index) => {
    const studentAnswer = getStudentAnswer(sessionResponses, index, studentId);
    const classStats = computeCorrectnessStats(
      question,
      sessionResponses[String(index)] ?? {},
    );
    const isCorrect =
      studentAnswer !== null ? isCorrectResponse(question, studentAnswer) : null;

    return {
      question,
      index,
      studentAnswer,
      classStats,
      isCorrect,
    };
  });

  const answeredCount = rows.filter((row) => row.studentAnswer !== null).length;
  const correctCount = rows.filter((row) => row.isCorrect === true).length;
  const { meanCorrect, participantCount } = computeClassMeanCorrect(questions, sessionResponses);
  const formattedClassMean = Number.isInteger(meanCorrect)
    ? String(meanCorrect)
    : meanCorrect.toFixed(1);

  return (
    <div className="overflow-x-clip pb-12">
      <section className="relative flex flex-col items-center px-4 pt-16 sm:pt-20">
        <InstitutionLogo className="relative mb-6 h-20 w-auto max-w-[min(100%,20rem)] object-contain" />
        <div className="relative flex w-full justify-center py-6">
          <div className="absolute inset-y-0 -inset-x-4">
            <QuizAnimatedBackground />
          </div>
          <GlassCard live className="relative z-10 w-full max-w-xl p-6">
            <p className={`text-sm ${muted}`}>
              {classTitle}
              {classSubtitle ? ` · ${classSubtitle}` : null}
            </p>
            <h2 className="mt-1 text-xl font-semibold quiz-heading">{t('summary.title')}</h2>
            <p className={`mt-2 text-sm ${muted}`}>{t('summary.description')}</p>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className={scoreBox}>
                <p className={`text-sm ${muted}`}>{t('summary.yourScore')}</p>
                <p className="mt-1 text-2xl font-semibold quiz-heading">
                  {correctCount}
                  <span className={`text-lg font-medium ${muted}`}> / {questions.length}</span>
                </p>
                <p className={`text-sm ${muted}`}>
                  {t('summary.answeredOf', { answered: answeredCount, total: questions.length })}
                </p>
              </div>
              <div className={scoreBox}>
                <p className={`text-sm ${muted}`}>{t('summary.classAverage')}</p>
                <p className="mt-1 text-2xl font-semibold quiz-heading">
                  {formattedClassMean}
                  <span className={`text-lg font-medium ${muted}`}> / {questions.length}</span>
                </p>
                <p className={`text-sm ${muted}`}>
                  {participantCount > 0
                    ? t('summary.meanCorrectAnswers', { count: participantCount })
                    : t('summary.noClassResponses')}
                </p>
              </div>
            </div>
          </GlassCard>
        </div>
      </section>

      <div className="mx-auto mt-8 max-w-5xl space-y-4 px-4 sm:px-6">
        {rows.map(({ question, index, studentAnswer, classStats, isCorrect }) => (
          <article key={question.id} className="quiz-card p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm font-medium quiz-accent">
                  {t('common.question')} {index + 1}
                </p>
                {question.type ? (
                  <span className="rounded-full border border-slate-300 px-2 py-0.5 text-xs quiz-text-muted dark:border-neutral-600">
                    {questionTypeLabels[question.type]}
                  </span>
                ) : null}
              </div>
              {isCorrect === null ? (
                <span className="rounded-full border border-slate-300 px-3 py-1 text-xs font-medium quiz-text-muted dark:border-neutral-600">
                  {t('common.notAnswered')}
                </span>
              ) : isCorrect ? (
                <span className="rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                  {t('common.correct')}
                </span>
              ) : (
                <span className="rounded-full border border-rose-500/40 bg-rose-500/10 px-3 py-1 text-xs font-semibold text-rose-700 dark:text-rose-300">
                  {t('common.incorrect')}
                </span>
              )}
            </div>

            <div className="mt-4 border-t border-slate-200 pt-4 dark:border-neutral-700">
              <QuestionCard
                embedded
                markdown={question.question}
                questionNumber={index + 1}
                totalQuestions={questions.length}
                questionType={question.type}
              />
            </div>

            <dl className="mt-4 space-y-3 border-t border-slate-200 pt-4 text-sm dark:border-neutral-700">
              <div>
                <dt className="font-medium quiz-text-muted">{t('summary.yourAnswer')}</dt>
                <dd
                  className={`mt-1 font-mono ${
                    isCorrect === true
                      ? 'text-emerald-700 dark:text-emerald-300'
                      : isCorrect === false
                        ? 'text-rose-700 dark:text-rose-300'
                        : 'quiz-text-body'
                  }`}
                >
                  {formatStudentAnswer(question, studentAnswer, locale)}
                </dd>
              </div>
              <div>
                <dt className="font-medium quiz-text-muted">{t('summary.correctAnswer')}</dt>
                <dd className="mt-1 font-mono quiz-text-body">
                  {getCorrectAnswerLabel(question)}
                </dd>
              </div>
              <div>
                <dt className="font-medium quiz-text-muted">{t('summary.classPerformance')}</dt>
                <dd className="mt-2">
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="quiz-text-body">
                      {t('summary.percentCorrect', { percent: classStats.percent })}
                    </span>
                    <span className="quiz-text-muted">
                      {t('summary.studentsCount', {
                        correct: classStats.correct,
                        total: classStats.total,
                      })}
                    </span>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-neutral-800">
                    <div
                      className="h-full rounded-full bg-cyan-500 transition-all duration-500"
                      style={{ width: `${classStats.percent}%` }}
                    />
                  </div>
                  {classStats.total === 0 ? (
                    <p className="mt-2 text-xs quiz-text-subtle">{t('summary.noClassResponses')}</p>
                  ) : null}
                </dd>
              </div>
            </dl>
          </article>
        ))}
      </div>
    </div>
  );
}
