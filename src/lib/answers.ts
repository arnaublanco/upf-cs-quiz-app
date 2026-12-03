import type { AnswerIndex, Question, QuestionResponses, StudentResponse } from '../types/quiz';
import {
  isCodeOutputQuestion,
  isFillInTheBlankQuestion,
  isMultipleChoiceQuestion,
} from '../types/quiz';
import type { Locale } from '../types/locale';
import { DEFAULT_LOCALE } from '../types/locale';
import { translate } from './i18n';

const MAX_TEXT_LENGTH = 200;

export function normalizeTextAnswer(value: string): string {
  return value.trim().toLowerCase();
}

export function parseStudentResponse(value: unknown): StudentResponse | null {
  if (typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= 3) {
    return value as AnswerIndex;
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (trimmed.length > 0 && trimmed.length <= MAX_TEXT_LENGTH) {
      return trimmed;
    }
  }
  return null;
}

export function isCorrectResponse(question: Question, response: StudentResponse): boolean {
  if (isMultipleChoiceQuestion(question)) {
    return typeof response === 'number' && response === question.correctAnswer;
  }
  if (typeof response !== 'string') {
    return false;
  }
  return normalizeTextAnswer(response) === normalizeTextAnswer(question.correctAnswer);
}

export function getCorrectAnswerLabel(question: Question): string {
  if (isMultipleChoiceQuestion(question)) {
    const labels = ['A', 'B', 'C', 'D'] as const;
    return `${labels[question.correctAnswer]} — ${question.options[question.correctAnswer]}`;
  }
  if (isFillInTheBlankQuestion(question) || isCodeOutputQuestion(question)) {
    return question.correctAnswer;
  }
  return '';
}

export function getTextPrompt(question: Question, locale: Locale = DEFAULT_LOCALE): string {
  if (isFillInTheBlankQuestion(question)) {
    return question.answerPrompt ?? translate(locale, 'textAnswer.fillInBlankDefault');
  }
  if (isCodeOutputQuestion(question)) {
    return question.outputPrompt ?? translate(locale, 'textAnswer.enterOutputDefault');
  }
  return '';
}

export function getQuestionTitle(markdown: string, locale: Locale = DEFAULT_LOCALE): string {
  const match = markdown.match(/^##\s+(.+)$/m);
  return match?.[1]?.trim() ?? translate(locale, 'common.question');
}

export function formatStudentAnswer(
  question: Question,
  response: StudentResponse | null,
  locale: Locale = DEFAULT_LOCALE,
): string {
  if (response === null) {
    return translate(locale, 'common.notAnswered');
  }
  if (isMultipleChoiceQuestion(question) && typeof response === 'number') {
    const labels = ['A', 'B', 'C', 'D'] as const;
    return `${labels[response]} — ${question.options[response]}`;
  }
  if (typeof response === 'string') {
    return response;
  }
  return '—';
}

export function computeCorrectnessStats(question: Question, responses: QuestionResponses) {
  let total = 0;
  let correct = 0;

  for (const value of Object.values(responses)) {
    const parsed = parseStudentResponse(value);
    if (parsed === null) {
      continue;
    }
    total += 1;
    if (isCorrectResponse(question, parsed)) {
      correct += 1;
    }
  }

  return {
    total,
    correct,
    percent: total > 0 ? Math.round((correct / total) * 100) : 0,
  };
}

export function computeClassMeanCorrect(
  questions: Question[],
  sessionResponses: Record<string, QuestionResponses>,
) {
  const correctByStudent = new Map<string, number>();
  const participants = new Set<string>();

  questions.forEach((question, index) => {
    const questionResponses = sessionResponses[String(index)] ?? {};
    for (const [studentId, value] of Object.entries(questionResponses)) {
      const parsed = parseStudentResponse(value);
      if (parsed === null) {
        continue;
      }
      participants.add(studentId);
      if (isCorrectResponse(question, parsed)) {
        correctByStudent.set(studentId, (correctByStudent.get(studentId) ?? 0) + 1);
      }
    }
  });

  const participantCount = participants.size;
  if (participantCount === 0) {
    return { meanCorrect: 0, participantCount: 0 };
  }

  let totalCorrect = 0;
  for (const studentId of participants) {
    totalCorrect += correctByStudent.get(studentId) ?? 0;
  }

  return {
    meanCorrect: Math.round((totalCorrect / participantCount) * 10) / 10,
    participantCount,
  };
}

export function buildTextAnswerFrequencies(responses: QuestionResponses) {
  const counts = new Map<string, { display: string; count: number }>();

  for (const value of Object.values(responses)) {
    if (typeof value !== 'string') {
      continue;
    }
    const display = value.trim() || '(empty)';
    const key = normalizeTextAnswer(display === '(empty)' ? '' : display);
    const existing = counts.get(key);
    if (existing) {
      existing.count += 1;
    } else {
      counts.set(key, { display, count: 1 });
    }
  }

  const total = [...counts.values()].reduce((sum, entry) => sum + entry.count, 0);
  const rows = [...counts.values()]
    .sort((a, b) => b.count - a.count)
    .map((entry) => ({
      answer: entry.display,
      count: entry.count,
      percent: total > 0 ? Math.round((entry.count / total) * 100) : 0,
    }));

  return { rows, total };
}
