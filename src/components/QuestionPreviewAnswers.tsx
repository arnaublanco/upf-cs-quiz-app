import { useEffect, useState } from 'react';
import { getCorrectAnswerLabel, getTextPrompt } from '../lib/answers';
import {
  ANSWER_LABELS,
  isMultipleChoiceQuestion,
  isTextQuestion,
  type Question,
} from '../types/quiz';
import { useQuizLocale } from '../hooks/useQuizLocale';

interface QuestionPreviewAnswersProps {
  question: Question;
}

export function QuestionPreviewAnswers({ question }: QuestionPreviewAnswersProps) {
  const { locale, t } = useQuizLocale();
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    setRevealed(false);
  }, [question.id]);

  const toggleLink = (
    <button
      type="button"
      onClick={() => setRevealed((prev) => !prev)}
      className="mt-3 inline-block cursor-pointer text-sm text-cyan-700 underline-offset-2 hover:underline"
    >
      {revealed ? t('admin.hideAnswer') : t('admin.revealAnswer')}
    </button>
  );

  if (isMultipleChoiceQuestion(question)) {
    return (
      <div className="mt-4">
        <ul className="space-y-1.5 leading-relaxed quiz-text-body">
          {question.options.map((option, index) => {
            const isCorrect = revealed && index === question.correctAnswer;
            return (
              <li
                key={ANSWER_LABELS[index]}
                className={isCorrect ? 'font-semibold text-cyan-700' : undefined}
              >
                <span className="font-semibold">{ANSWER_LABELS[index]}.</span> {option}
              </li>
            );
          })}
        </ul>
        {toggleLink}
      </div>
    );
  }

  if (isTextQuestion(question)) {
    return (
      <div className="mt-4">
        <p className="text-sm quiz-text-muted">{getTextPrompt(question, locale)}</p>
        {revealed ? (
          <p className="mt-2 text-sm quiz-text-muted">
            {t('common.expectedAnswer')}{' '}
            <span className="font-mono font-semibold text-cyan-700">
              {getCorrectAnswerLabel(question)}
            </span>
          </p>
        ) : null}
        {toggleLink}
      </div>
    );
  }

  return null;
}
