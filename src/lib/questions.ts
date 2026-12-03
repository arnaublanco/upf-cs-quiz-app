import type { Locale, LocalizedOptions, LocalizedString } from '../types/locale';
import type {
  CodeOutputQuestion,
  FillInTheBlankQuestion,
  MultipleChoiceQuestion,
  Question,
  QuestionType,
} from '../types/quiz';
import { resolveLocalized, resolveLocalizedOptions } from './localize';

export interface RawBaseQuestion {
  id: string;
  type: QuestionType;
  question: LocalizedString;
  timeLimitSeconds: number;
}

export interface RawMultipleChoiceQuestion extends RawBaseQuestion {
  type: 'multiple-choice';
  options: LocalizedOptions;
  correctAnswer: 0 | 1 | 2 | 3;
}

export interface RawFillInTheBlankQuestion extends RawBaseQuestion {
  type: 'fill-in-the-blank';
  correctAnswer: LocalizedString;
  answerPrompt?: LocalizedString;
}

export interface RawCodeOutputQuestion extends RawBaseQuestion {
  type: 'code-output';
  correctAnswer: LocalizedString;
  outputPrompt?: LocalizedString;
}

export type RawQuestion =
  | RawMultipleChoiceQuestion
  | RawFillInTheBlankQuestion
  | RawCodeOutputQuestion;

const questionModules = import.meta.glob('../../../quiz-questions/*/*.json', {
  eager: true,
}) as Record<string, { default: RawQuestion[] }>;

function questionsPath(subjectId: string, seminarId: string): string {
  return `../../../quiz-questions/${subjectId}/${seminarId}.json`;
}

function resolveQuestion(raw: RawQuestion, locale: Locale): Question {
  const question = resolveLocalized(raw.question, locale);
  const timeLimitSeconds = raw.timeLimitSeconds > 0 ? raw.timeLimitSeconds : 90;

  if (raw.type === 'multiple-choice') {
    return {
      id: raw.id,
      type: 'multiple-choice',
      question,
      timeLimitSeconds,
      options: resolveLocalizedOptions(raw.options, locale),
      correctAnswer: raw.correctAnswer,
    } satisfies MultipleChoiceQuestion;
  }

  if (raw.type === 'fill-in-the-blank') {
    return {
      id: raw.id,
      type: 'fill-in-the-blank',
      question,
      timeLimitSeconds,
      correctAnswer: resolveLocalized(raw.correctAnswer, locale),
      answerPrompt: raw.answerPrompt ? resolveLocalized(raw.answerPrompt, locale) : undefined,
    } satisfies FillInTheBlankQuestion;
  }

  return {
    id: raw.id,
    type: 'code-output',
    question,
    timeLimitSeconds,
    correctAnswer: resolveLocalized(raw.correctAnswer, locale),
    outputPrompt: raw.outputPrompt ? resolveLocalized(raw.outputPrompt, locale) : undefined,
  } satisfies CodeOutputQuestion;
}

export function getQuestions(
  subjectId: string,
  seminarId: string,
  locale: Locale,
): Question[] {
  const module = questionModules[questionsPath(subjectId, seminarId)];
  return (module?.default ?? []).map((raw) => resolveQuestion(raw, locale));
}

export function hasQuestions(subjectId: string, seminarId: string): boolean {
  const module = questionModules[questionsPath(subjectId, seminarId)];
  return (module?.default ?? []).length > 0;
}

export function listQuestionSets(): Array<{ subjectId: string; seminarId: string; count: number }> {
  return Object.entries(questionModules).map(([path, module]) => {
    const match = path.match(/quiz-questions\/([^/]+)\/([^/]+)\.json$/);
    return {
      subjectId: match?.[1] ?? '',
      seminarId: match?.[2] ?? '',
      count: module.default.length,
    };
  });
}
