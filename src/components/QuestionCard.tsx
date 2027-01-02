import type { ReactNode } from 'react';
import { useQuizLocale } from '../hooks/useQuizLocale';
import { QUESTION_TYPE_KEYS } from '../lib/i18n';
import type { Question } from '../types/quiz';
import { QuestionMarkdown } from './QuestionMarkdown';

interface QuestionCardProps {
  question: Question;
  questionNumber: number;
  totalQuestions: number;
  classTitle: string;
  classSubtitle: string;
  timer: ReactNode;
  children: ReactNode;
}

export function QuestionCard({
  question,
  questionNumber,
  totalQuestions,
  classTitle,
  classSubtitle,
  timer,
  children,
}: QuestionCardProps) {
  const { t } = useQuizLocale();

  return (
    <article className="quiz-card overflow-hidden px-6 pt-6 pb-12">
      <div className="mb-4 flex items-start justify-between gap-4">
        <div>
          <p className="text-2xl font-semibold quiz-heading">{classTitle}</p>
          <p className="mt-0.5 text-base quiz-text-muted">{classSubtitle}</p>
        </div>
        {timer}
      </div>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <p className="text-sm font-medium quiz-accent">
          {t('common.questionOf', { current: questionNumber, total: totalQuestions })}
        </p>
        <span className="rounded-full border border-slate-300 px-2 py-0.5 text-xs quiz-text-muted">
          {t(QUESTION_TYPE_KEYS[question.type])}
        </span>
      </div>
      <QuestionMarkdown markdown={question.question} />
      {children}
    </article>
  );
}
