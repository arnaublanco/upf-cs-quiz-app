import { ANSWER_LABELS, type AnswerIndex } from '../types/quiz';

interface AnswerOptionsProps {
  options: [string, string, string, string];
  selected: AnswerIndex | null;
  onSelect: (index: AnswerIndex) => void;
  disabled?: boolean;
  showFeedback?: boolean;
  correctAnswer?: AnswerIndex;
}

export function AnswerOptions({
  options,
  selected,
  onSelect,
  disabled = false,
  showFeedback = false,
  correctAnswer,
}: AnswerOptionsProps) {
  return (
    <div className="mt-6 grid gap-3">
      {options.map((option, index) => {
        const answerIndex = index as AnswerIndex;
        const isSelected = selected === answerIndex;
        const isCorrect = showFeedback && correctAnswer === answerIndex;
        const isWrong = showFeedback && isSelected && correctAnswer !== answerIndex;

        let className =
          'flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-left transition';

        if (isCorrect) {
          className += ' border-emerald-500 bg-emerald-500/10';
        } else if (isWrong) {
          className += ' border-rose-500 bg-rose-500/10';
        } else if (isSelected) {
          className += ' border-cyan-500 bg-cyan-500/10';
        } else {
          className += ' border-neutral-950/15! bg-transparent dark:border-white/20!';
        }

        if (disabled) {
          className += ' cursor-not-allowed opacity-80';
        } else {
          className += ' cursor-pointer';
        }

        return (
          <button
            key={ANSWER_LABELS[index]}
            type="button"
            className={className}
            onClick={() => onSelect(answerIndex)}
            disabled={disabled}
          >
            <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-sm font-semibold quiz-option-label">
              {ANSWER_LABELS[index]}
            </span>
            <span className="text-sm leading-relaxed quiz-text-body sm:text-base">{option}</span>
          </button>
        );
      })}
    </div>
  );
}
