import type { Locale } from './locale';
import { DEFAULT_LOCALE } from './locale';

export type QuestionType = 'multiple-choice' | 'fill-in-the-blank' | 'code-output';

export interface BaseQuestion {
  id: string;
  type: QuestionType;
  question: string;
  /** Time allowed to answer this question, in seconds. */
  timeLimitSeconds: number;
}

export interface MultipleChoiceQuestion extends BaseQuestion {
  type: 'multiple-choice';
  options: [string, string, string, string];
  correctAnswer: AnswerIndex;
}

export interface FillInTheBlankQuestion extends BaseQuestion {
  type: 'fill-in-the-blank';
  correctAnswer: string;
  /** Shown above the text input */
  answerPrompt?: string;
}

export interface CodeOutputQuestion extends BaseQuestion {
  type: 'code-output';
  correctAnswer: string;
  /** Shown above the text input */
  outputPrompt?: string;
}

export type Question = MultipleChoiceQuestion | FillInTheBlankQuestion | CodeOutputQuestion;

export interface Seminar {
  id: string;
  name: string;
}

export interface Subject {
  id: string;
  name: string;
  seminars: Seminar[];
}

export interface SubjectsCatalog {
  academicYear: string;
  subjects: Subject[];
}

export interface QuizState {
  isTeacherLed: boolean;
  currentQuestionIndex: number;
  currentQuestionStartedAt: number;
  showResults: boolean;
  isSessionActive: boolean;
  academicYear: string;
  subjectId: string;
  seminarId: string;
  locale: Locale;
}

export const DEFAULT_QUIZ_STATE: QuizState = {
  isTeacherLed: false,
  currentQuestionIndex: 0,
  currentQuestionStartedAt: 0,
  showResults: false,
  isSessionActive: false,
  academicYear: '2026-27',
  subjectId: 'intro-programming',
  seminarId: 'seminar-1',
  locale: DEFAULT_LOCALE,
};

export type AnswerIndex = 0 | 1 | 2 | 3;

export const ANSWER_LABELS = ['A', 'B', 'C', 'D'] as const;

/** Multiple-choice index (0–3) or free-text answer */
export type StudentResponse = AnswerIndex | string;

export type QuestionResponses = Record<string, StudentResponse>;

export type AllResponses = Record<string, QuestionResponses>;

export interface Response {
  studentName: string;
  questionId: string;
  questionIndex: number;
  answer: StudentResponse;
  timestamp: number;
  questionType: QuestionType;
  metadata?: {
    year?: string;
    courseId?: string;
    seminarId?: string;
  };
}

export function isMultipleChoiceQuestion(question: Question): question is MultipleChoiceQuestion {
  return question.type === 'multiple-choice';
}

export function isFillInTheBlankQuestion(question: Question): question is FillInTheBlankQuestion {
  return question.type === 'fill-in-the-blank';
}

export function isCodeOutputQuestion(question: Question): question is CodeOutputQuestion {
  return question.type === 'code-output';
}

export function isTextQuestion(
  question: Question,
): question is FillInTheBlankQuestion | CodeOutputQuestion {
  return question.type === 'fill-in-the-blank' || question.type === 'code-output';
}
