import { parseStudentResponse } from './answers';
import { getParticipantIds } from './participants';
import type { SessionParticipants, SessionResponses } from './quizState';

export function hasStudentAnsweredAllQuestions(
  studentId: string,
  questionCount: number,
  sessionResponses: SessionResponses,
): boolean {
  if (questionCount === 0) {
    return false;
  }

  for (let index = 0; index < questionCount; index += 1) {
    const questionResponses = sessionResponses[String(index)];
    if (!questionResponses) {
      return false;
    }
    if (parseStudentResponse(questionResponses[studentId]) === null) {
      return false;
    }
  }

  return true;
}

export function haveAllParticipantsFinished(
  participants: SessionParticipants,
  questionCount: number,
  sessionResponses: SessionResponses,
): boolean {
  const participantIds = getParticipantIds(participants);
  if (participantIds.length === 0 || questionCount === 0) {
    return false;
  }

  return participantIds.every((studentId) =>
    hasStudentAnsweredAllQuestions(studentId, questionCount, sessionResponses),
  );
}
