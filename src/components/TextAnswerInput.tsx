import { useState, type FormEvent } from 'react';
import { getTextPrompt, isCorrectResponse } from '../lib/answers';
import type { Question, StudentResponse } from '../types/quiz';
import { useQuizLocale } from '../hooks/useQuizLocale';
import { GlassButton } from './liquid-glass';

interface TextAnswerInputProps {
  question: Question;
  value: string;
  submitted: StudentResponse | null;
  onChange: (value: string) => void;
  onSubmit: (value: string) => void;
  disabled?: boolean;
  showFeedback?: boolean;
  submitting?: boolean;
  showSubmitButton?: boolean;
  variant?: 'blank' | 'output';
}

export function TextAnswerInput({
  question,
  value,
  submitted,
  onChange,
  onSubmit,
  disabled = false,
  showFeedback = false,
  submitting = false,
  showSubmitButton = true,
  variant = 'blank',
}: TextAnswerInputProps) {
  const { locale, t } = useQuizLocale();
  const [touched, setTouched] = useState(false);
  const label = getTextPrompt(question, locale);

  const hasSubmitted = submitted !== null && typeof submitted === 'string';
  const isCorrect = hasSubmitted && showFeedback && isCorrectResponse(question, submitted);
  const isWrong = hasSubmitted && showFeedback && !isCorrect;

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const trimmed = value.trim();
    if (!trimmed || disabled || submitting) {
      return;
    }
    onSubmit(trimmed);
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-3">
      <label className="block">
        <span className="mb-2 block text-sm font-medium quiz-text-body">{label}</span>
        <input
          type="text"
          value={value}
          onChange={(event) => {
            setTouched(true);
            onChange(event.target.value);
          }}
          disabled={disabled || (showSubmitButton && hasSubmitted && !showFeedback)}
          maxLength={200}
          className={`quiz-input px-4 py-3 font-mono text-sm ${
            variant === 'output' ? 'max-w-md' : 'w-full'
          } ${
            isCorrect
              ? 'border-emerald-500 ring-1 ring-emerald-500/30'
              : isWrong
                ? 'border-rose-500 ring-1 ring-rose-500/30'
                : ''
          }`}
          placeholder={
            variant === 'output' ? t('textAnswer.placeholderOutput') : t('textAnswer.placeholderBlank')
          }
          autoComplete="off"
        />
      </label>

      {showSubmitButton && (!hasSubmitted || showFeedback) ? (
        <GlassButton
          type="submit"
          size="lg"
          material="tinted"
          className="bg-blue-600 text-white"
          disabled={disabled || submitting || !value.trim() || (hasSubmitted && !showFeedback)}
        >
          {submitting
            ? t('textAnswer.submitting')
            : hasSubmitted
              ? t('textAnswer.submitted')
              : t('textAnswer.submitAnswer')}
        </GlassButton>
      ) : null}

      {showSubmitButton && hasSubmitted && !showFeedback ? (
        <p className="text-sm text-emerald-500 dark:text-emerald-400">{t('common.answerRecorded')}</p>
      ) : null}

      {showFeedback && hasSubmitted ? (
        <div
          className={`rounded-xl border px-4 py-3 text-sm ${
            isCorrect
              ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
              : 'border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300'
          }`}
        >
          {isCorrect ? (
            <p>{t('textAnswer.correct')}</p>
          ) : (
            <p>
              {t('textAnswer.notQuite')}{' '}
              <span className="font-mono font-semibold">
                {question.type !== 'multiple-choice' ? question.correctAnswer : ''}
              </span>
            </p>
          )}
        </div>
      ) : null}

      {showSubmitButton && touched && !value.trim() ? (
        <p className="text-xs quiz-text-subtle">{t('common.answerCannotBeEmpty')}</p>
      ) : null}
    </form>
  );
}
