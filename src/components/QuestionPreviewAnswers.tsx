import { getCorrectAnswerLabel, getTextPrompt } from '../lib/answers';
import type { Question } from '../types/quiz';
import { isMultipleChoiceQuestion, isTextQuestion } from '../types/quiz';
import { useQuizLocale } from '../hooks/useQuizLocale';
import { AnswerOptions } from './AnswerOptions';

interface QuestionPreviewAnswersProps {
  question: Question;
}

export function QuestionPreviewAnswers({ question }: QuestionPreviewAnswersProps) {
  const { locale, t } = useQuizLocale();

  if (isMultipleChoiceQuestion(question)) {
    return (
      <AnswerOptions
        options={question.options}
        selected={null}
        onSelect={() => {}}
        disabled
        showFeedback
        correctAnswer={question.correctAnswer}
      />
    );
  }

  if (isTextQuestion(question)) {
    return (
      <div className="mt-6 space-y-3">
        <p className="text-sm quiz-text-muted">{getTextPrompt(question, locale)}</p>
        <p className="text-sm quiz-text-muted">
          {t('common.expectedAnswer')}{' '}
          <span className="font-mono font-medium quiz-accent-strong">
            {getCorrectAnswerLabel(question)}
          </span>
        </p>
      </div>
    );
  }

  return null;
}
