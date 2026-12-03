/**
 * Type exports
 * Centralized export of all TypeScript types
 */

// Config types (Institution, Course, etc.)
export type { Institution, Course, UIConfig, AuthConfig, FirebaseConfig, BackendConfig, QuizConfig } from './config';
export { DEFAULT_QUIZ_CONFIG } from './config';

// Quiz types (Question, Response, etc.)
export type { QuestionType, Question, MultipleChoiceQuestion, FillInTheBlankQuestion, CodeOutputQuestion, QuizState, StudentResponse, QuestionResponses, AllResponses, Response, Subject, SubjectsCatalog } from './quiz';
export { DEFAULT_QUIZ_STATE, ANSWER_LABELS, isMultipleChoiceQuestion, isFillInTheBlankQuestion, isCodeOutputQuestion, isTextQuestion } from './quiz';

// User types
export type { User, AuthState, SignInCredentials, AuthContext } from './user';
