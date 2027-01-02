import { AnswerOptions } from './AnswerOptions';
import { TextAnswerInput } from './TextAnswerInput';
import {
  isCodeOutputQuestion,
  isFillInTheBlankQuestion,
  isMultipleChoiceQuestion,
  type AnswerIndex,
  type Question,
  type StudentResponse,
} from '../types/quiz';

interface QuestionAnswerProps {
  question: Question;
  response: StudentResponse | null;
  textDraft: string;
  onSelectChoice: (index: AnswerIndex) => void;
  onTextDraftChange: (value: string) => void;
  onSubmitText: (value: string) => void;
  disabled?: boolean;
  showFeedback?: boolean;
  submitting?: boolean;
}

export function QuestionAnswer({
  question,
  response,
  textDraft,
  onSelectChoice,
  onTextDraftChange,
  onSubmitText,
  disabled = false,
  showFeedback = false,
  submitting = false,
}: QuestionAnswerProps) {
  if (isMultipleChoiceQuestion(question)) {
    const selected = typeof response === 'number' ? response : null;
    return (
      <AnswerOptions
        options={question.options}
        selected={selected}
        onSelect={onSelectChoice}
        disabled={disabled}
        showFeedback={showFeedback}
        correctAnswer={question.correctAnswer}
      />
    );
  }

  if (isFillInTheBlankQuestion(question)) {
    return (
      <TextAnswerInput
        question={question}
        value={textDraft}
        submitted={response}
        onChange={onTextDraftChange}
        onSubmit={onSubmitText}
        disabled={disabled}
        showFeedback={showFeedback}
        submitting={submitting}
        variant="blank"
      />
    );
  }

  if (isCodeOutputQuestion(question)) {
    return (
      <TextAnswerInput
        question={question}
        value={textDraft}
        submitted={response}
        onChange={onTextDraftChange}
        onSubmit={onSubmitText}
        disabled={disabled}
        showFeedback={showFeedback}
        submitting={submitting}
        variant="output"
      />
    );
  }

  return null;
}
