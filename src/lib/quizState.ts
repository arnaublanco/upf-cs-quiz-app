import {
  get,
  onDisconnect,
  onValue,
  ref,
  remove,
  set,
  update,
  type Unsubscribe,
  type DataSnapshot,
} from 'firebase/database';
import { signInAnonymously, signOut, type User } from 'firebase/auth';
import { auth, database, DB_PATHS } from './firebase';
import { normalizeParticipantName } from './participants';
import { academicYear as catalogAcademicYear, normalizeQuizState } from './subjects';
import {
  DEFAULT_QUIZ_STATE,
  type AllResponses,
  type QuestionResponses,
  type QuizState,
  type StudentResponse,
} from '../types/quiz';

function sessionResponsesPath(year: string, subjectId: string, seminarId: string): string {
  return `${DB_PATHS.responses}/${year}/${subjectId}/${seminarId}`;
}

function sessionParticipantsPath(year: string, subjectId: string, seminarId: string): string {
  return `${DB_PATHS.participants}/${year}/${subjectId}/${seminarId}`;
}

export function responsePath(
  year: string,
  subjectId: string,
  seminarId: string,
  questionIndex: number,
  studentId?: string,
): string {
  const base = `${sessionResponsesPath(year, subjectId, seminarId)}/${questionIndex}`;
  return studentId ? `${base}/${studentId}` : base;
}

export async function ensureAnonymousAuth(): Promise<User> {
  if (auth.currentUser?.isAnonymous) {
    return auth.currentUser;
  }

  if (auth.currentUser) {
    await signOut(auth);
  }

  const credential = await signInAnonymously(auth);
  return credential.user;
}

export function subscribeQuizState(callback: (state: QuizState) => void): Unsubscribe {
  const stateRef = ref(database, DB_PATHS.quizState);
  return onValue(stateRef, (snapshot: DataSnapshot) => {
    callback(
      snapshot.exists()
        ? normalizeQuizState(snapshot.val() as Partial<QuizState>)
        : DEFAULT_QUIZ_STATE,
    );
  });
}

export async function updateQuizState(partial: Partial<QuizState>): Promise<void> {
  const stateRef = ref(database, DB_PATHS.quizState);
  const snapshot = await get(stateRef);
  const current = snapshot.exists()
    ? normalizeQuizState(snapshot.val() as Partial<QuizState>)
    : DEFAULT_QUIZ_STATE;
  await set(stateRef, normalizeQuizState({ ...current, ...partial }));
}

export async function setCurrentQuestionIndex(index: number): Promise<void> {
  await updateQuizState({
    currentQuestionIndex: index,
    currentQuestionStartedAt: Date.now(),
  });
}

export async function submitResponse(
  year: string,
  subjectId: string,
  seminarId: string,
  questionIndex: number,
  studentId: string,
  answer: StudentResponse,
): Promise<void> {
  await set(
    ref(database, responsePath(year, subjectId, seminarId, questionIndex, studentId)),
    answer,
  );
}

export type SessionResponses = Record<string, QuestionResponses>;

export type SessionParticipants = Record<string, string>;

function participantRef(
  year: string,
  subjectId: string,
  seminarId: string,
  studentId: string,
) {
  return ref(database, `${sessionParticipantsPath(year, subjectId, seminarId)}/${studentId}`);
}

export async function joinSession(
  year: string,
  subjectId: string,
  seminarId: string,
  studentId: string,
  name: string,
): Promise<void> {
  const normalizedName = normalizeParticipantName(name);
  if (!normalizedName) {
    throw new Error('Invalid participant name');
  }

  const studentRef = participantRef(year, subjectId, seminarId, studentId);
  await set(studentRef, normalizedName);
  await onDisconnect(studentRef).remove();
}

export async function updateParticipantName(
  year: string,
  subjectId: string,
  seminarId: string,
  studentId: string,
  name: string,
): Promise<void> {
  const normalizedName = normalizeParticipantName(name);
  if (!normalizedName) {
    throw new Error('Invalid participant name');
  }

  const studentRef = participantRef(year, subjectId, seminarId, studentId);
  await set(studentRef, normalizedName);
}

export async function leaveSession(
  year: string,
  subjectId: string,
  seminarId: string,
  studentId: string,
): Promise<void> {
  const studentRef = participantRef(year, subjectId, seminarId, studentId);
  await onDisconnect(studentRef).cancel();
  await remove(studentRef);
}

export function subscribeSessionParticipants(
  year: string,
  subjectId: string,
  seminarId: string,
  callback: (participants: SessionParticipants) => void,
): Unsubscribe {
  const participantsRef = ref(database, sessionParticipantsPath(year, subjectId, seminarId));
  return onValue(participantsRef, (snapshot: DataSnapshot) => {
    callback(snapshot.exists() ? (snapshot.val() as SessionParticipants) : {});
  });
}

export function subscribeSessionResponses(
  year: string,
  subjectId: string,
  seminarId: string,
  callback: (responses: SessionResponses) => void,
): Unsubscribe {
  const responsesRef = ref(database, sessionResponsesPath(year, subjectId, seminarId));
  return onValue(responsesRef, (snapshot: DataSnapshot) => {
    callback(snapshot.exists() ? (snapshot.val() as SessionResponses) : {});
  });
}

export function subscribeQuestionResponses(
  year: string,
  subjectId: string,
  seminarId: string,
  questionIndex: number,
  callback: (responses: QuestionResponses) => void,
): Unsubscribe {
  const responsesRef = ref(database, responsePath(year, subjectId, seminarId, questionIndex));
  return onValue(responsesRef, (snapshot: DataSnapshot) => {
    callback(snapshot.exists() ? (snapshot.val() as QuestionResponses) : {});
  });
}

export function subscribeAllResponses(callback: (responses: AllResponses) => void): Unsubscribe {
  const responsesRef = ref(database, DB_PATHS.responses);
  return onValue(responsesRef, (snapshot: DataSnapshot) => {
    callback(snapshot.exists() ? (snapshot.val() as AllResponses) : {});
  });
}

export async function clearSessionParticipants(
  year: string,
  subjectId: string,
  seminarId: string,
): Promise<void> {
  const path = sessionParticipantsPath(year, subjectId, seminarId);
  const snapshot = await get(ref(database, path));
  if (!snapshot.exists()) {
    return;
  }

  const updates: Record<string, null> = {};
  for (const studentId of Object.keys(snapshot.val() as SessionParticipants)) {
    updates[`${path}/${studentId}`] = null;
  }

  if (Object.keys(updates).length > 0) {
    await update(ref(database), updates);
  }

  try {
    await remove(ref(database, path));
  } catch {
    // Parent cleanup is best-effort after leaf deletes.
  }
}

export async function clearSessionResponses(
  year: string,
  subjectId: string,
  seminarId: string,
): Promise<void> {
  const path = sessionResponsesPath(year, subjectId, seminarId);
  const snapshot = await get(ref(database, path));
  if (!snapshot.exists()) {
    return;
  }

  const updates: Record<string, null> = {};
  const data = snapshot.val() as SessionResponses;
  for (const [questionIndex, questionResponses] of Object.entries(data)) {
    for (const studentId of Object.keys(questionResponses)) {
      updates[`${path}/${questionIndex}/${studentId}`] = null;
    }
  }

  if (Object.keys(updates).length > 0) {
    await update(ref(database), updates);
  }

  try {
    await remove(ref(database, path));
  } catch {
    // Parent cleanup is best-effort after leaf deletes.
  }
}

export async function resetSession(year: string, subjectId: string, seminarId: string): Promise<void> {
  await clearSessionParticipants(year, subjectId, seminarId);
  await clearSessionResponses(year, subjectId, seminarId);

  const stateRef = ref(database, DB_PATHS.quizState);
  const snapshot = await get(stateRef);
  const current = snapshot.exists()
    ? normalizeQuizState(snapshot.val() as Partial<QuizState>)
    : DEFAULT_QUIZ_STATE;

  await set(
    stateRef,
    normalizeQuizState({
      ...DEFAULT_QUIZ_STATE,
      academicYear: current.academicYear || catalogAcademicYear,
      subjectId: current.subjectId,
      seminarId: current.seminarId,
      locale: current.locale,
      currentQuestionIndex: 0,
      currentQuestionStartedAt: 0,
      isSessionActive: false,
    }),
  );
}

export async function startFreshSession(
  year: string,
  subjectId: string,
  seminarId: string,
): Promise<void> {
  await clearSessionResponses(year, subjectId, seminarId);

  const stateRef = ref(database, DB_PATHS.quizState);
  const snapshot = await get(stateRef);
  const current = snapshot.exists()
    ? normalizeQuizState(snapshot.val() as Partial<QuizState>)
    : DEFAULT_QUIZ_STATE;

  await set(
    stateRef,
    normalizeQuizState({
      ...DEFAULT_QUIZ_STATE,
      academicYear: current.academicYear || catalogAcademicYear,
      subjectId: current.subjectId,
      seminarId: current.seminarId,
      locale: current.locale,
      currentQuestionIndex: 0,
      currentQuestionStartedAt: Date.now(),
      isSessionActive: true,
    }),
  );
}
