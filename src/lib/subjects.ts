import subjectsCatalog from '../data/subjects.json';
import { resolveLocalized } from './localize';
import type { Locale } from '../types/locale';
import { DEFAULT_LOCALE, normalizeLocale } from '../types/locale';
import type { QuizState, Subject } from '../types/quiz';

interface RawSeminar {
  id: string;
  name: string | Partial<Record<Locale, string>>;
}

interface RawSubject {
  id: string;
  name: string | Partial<Record<Locale, string>>;
  seminars: RawSeminar[];
}

interface RawSubjectsCatalog {
  academicYear: string;
  subjects: RawSubject[];
}

const rawCatalog = subjectsCatalog as RawSubjectsCatalog;

export const academicYear = rawCatalog.academicYear;

function resolveSubject(raw: RawSubject, locale: Locale): Subject {
  return {
    id: raw.id,
    name: resolveLocalized(raw.name, locale),
    seminars: raw.seminars.map((seminar) => ({
      id: seminar.id,
      name: resolveLocalized(seminar.name, locale),
    })),
  };
}

export function getSubjects(locale: Locale = DEFAULT_LOCALE): Subject[] {
  return rawCatalog.subjects.map((subject) => resolveSubject(subject, locale));
}

export const subjects = getSubjects();

const defaultSubject = subjects[0];
const defaultSeminar = defaultSubject.seminars[0];

export const DEFAULT_SUBJECT_ID = defaultSubject.id;
export const DEFAULT_SEMINAR_ID = defaultSeminar.id;

export function getSubject(subjectId: string, locale: Locale = DEFAULT_LOCALE): Subject | undefined {
  return getSubjects(locale).find((subject) => subject.id === subjectId);
}

export function getSeminar(subjectId: string, seminarId: string, locale: Locale = DEFAULT_LOCALE) {
  return getSubject(subjectId, locale)?.seminars.find((seminar) => seminar.id === seminarId);
}

export function getSubjectName(subjectId: string, locale: Locale = DEFAULT_LOCALE): string {
  return getSubject(subjectId, locale)?.name ?? subjectId;
}

export function getSeminarName(
  subjectId: string,
  seminarId: string,
  locale: Locale = DEFAULT_LOCALE,
): string {
  return getSeminar(subjectId, seminarId, locale)?.name ?? seminarId;
}

export function getSubjectWithYearLabel(subjectId: string, locale: Locale = DEFAULT_LOCALE): string {
  return `${getSubjectName(subjectId, locale)} (${academicYear})`;
}

export function getClassHeader(subjectId: string, seminarId: string, locale: Locale = DEFAULT_LOCALE) {
  return {
    title: getSeminarName(subjectId, seminarId, locale),
    subtitle: getSubjectWithYearLabel(subjectId, locale),
  };
}

export function getSessionLabel(
  subjectId: string,
  seminarId: string,
  locale: Locale = DEFAULT_LOCALE,
): string {
  const { title, subtitle } = getClassHeader(subjectId, seminarId, locale);
  return `${title} — ${subtitle}`;
}

export function normalizeQuizState(raw: Partial<QuizState> | null | undefined): QuizState {
  const subjectId = raw?.subjectId && getSubject(raw.subjectId) ? raw.subjectId : DEFAULT_SUBJECT_ID;
  const seminar =
    raw?.seminarId && getSeminar(subjectId, raw.seminarId)
      ? raw.seminarId
      : getSubject(subjectId)!.seminars[0].id;

  return {
    isTeacherLed: raw?.isTeacherLed ?? false,
    currentQuestionIndex: raw?.currentQuestionIndex ?? 0,
    currentQuestionStartedAt: raw?.currentQuestionStartedAt ?? 0,
    showResults: raw?.showResults ?? false,
    isSessionActive: raw?.isSessionActive ?? false,
    academicYear: raw?.academicYear ?? academicYear,
    subjectId,
    seminarId: seminar,
    locale: normalizeLocale(raw?.locale),
  };
}

export function isValidSession(subjectId: string, seminarId: string): boolean {
  return Boolean(getSeminar(subjectId, seminarId));
}
