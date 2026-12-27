import { ANSWER_LABELS, type AnswerIndex } from '../types/quiz';
import { GlassSlideToConfirm } from './liquid-glass';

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
    <div className="mt-6 grid justify-center gap-3 sm:grid-cols-[repeat(2,18rem)]">
      {options.map((option, index) => {
        const answerIndex = index as AnswerIndex;
        const letter = ANSWER_LABELS[index];
        const isSelected = selected === answerIndex;
        const isCorrect = showFeedback && correctAnswer === answerIndex;
        const isWrong = showFeedback && isSelected && correctAnswer !== answerIndex;

        const trackBg = isCorrect
          ? 'bg-blue-500/20! dark:bg-blue-500/25!'
          : isWrong
            ? 'bg-rose-500/20! dark:bg-rose-500/25!'
            : '';

        return (
          <div key={letter} className="rounded-full">
            <GlassSlideToConfirm
              size="lg"
              hint={false}
              fill={false}
              disabled={disabled && !isSelected}
              icon={<span className="text-base font-semibold">{letter}</span>}
              fillClassName="bg-[#007AFF] text-white dark:bg-white dark:text-neutral-900"
              successLabel={option}
              onConfirm={() => onSelect(answerIndex)}
              className={`w-full ${trackBg}`}
            >
              {option}
            </GlassSlideToConfirm>
          </div>
        );
      })}
    </div>
  );
}
