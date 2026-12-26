import type { FormEvent } from 'react';
import { Field, FieldLabel } from '@ui-sdk/react/field';
import { getTextPrompt, isCorrectResponse } from '../lib/answers';
import type { Question, StudentResponse } from '../types/quiz';
import { useQuizLocale } from '../hooks/useQuizLocale';
import { GlassButton } from './liquid-glass';
import { GlassInput, GlassInputError } from './liquid-glass/glass-input';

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
  const label = getTextPrompt(question, locale);

  const hasSubmitted = submitted !== null && typeof submitted === 'string';
  const isCorrect = hasSubmitted && showFeedback && isCorrectResponse(question, submitted);
  const locked = disabled || (showSubmitButton && hasSubmitted && !showFeedback);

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
      <Field name="answer">
        <FieldLabel className="mb-2 block text-sm font-medium quiz-text-body">{label}</FieldLabel>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start">
          <div className={variant === 'output' ? 'min-w-0 sm:w-72 sm:shrink-0' : 'min-w-0 sm:flex-1'}>
            <GlassInput
              size="lg"
              required
              maxLength={200}
              autoComplete="off"
              clearable={false}
              value={value}
              onValueChange={(next) => onChange(next)}
              disabled={locked}
              placeholder={
                variant === 'output' ? t('textAnswer.placeholderOutput') : t('textAnswer.placeholderBlank')
              }
              optics={{shadow: 0}}
              className="w-full shadow-none"
              inputClassName="font-mono"
            />
            <div className="mt-2">
              <GlassInputError match="valueMissing">{t('common.answerCannotBeEmpty')}</GlassInputError>
            </div>
          </div>
          {showSubmitButton ? (
            <GlassButton
              type="submit"
              size="lg"
              material="tinted"
              className={`bg-[#007AFF] text-white dark:bg-[#0A84FF] max-sm:self-center ${hasSubmitted ? 'disabled:opacity-100!' : ''}`}
              disabled={disabled || submitting || (hasSubmitted && !showFeedback)}
            >
              {submitting
                ? t('textAnswer.submitting')
                : hasSubmitted
                  ? t('common.answerRecorded')
                  : t('textAnswer.submitAnswer')}
            </GlassButton>
          ) : null}
        </div>
      </Field>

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
    </form>
  );
}
