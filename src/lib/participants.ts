import type { SessionParticipants } from './quizState';

export const MAX_PARTICIPANT_NAME_LENGTH = 50;

export function normalizeParticipantName(name: string): string | null {
  const trimmed = name.trim().replace(/\s+/g, ' ');
  if (trimmed.length === 0 || trimmed.length > MAX_PARTICIPANT_NAME_LENGTH) {
    return null;
  }
  return trimmed;
}

export function parseParticipantName(value: unknown): string | null {
  if (typeof value !== 'string') {
    return null;
  }
  return normalizeParticipantName(value);
}

export function listParticipantEntries(
  participants: SessionParticipants,
): Array<{ studentId: string; name: string }> {
  return Object.entries(participants)
    .map(([studentId, value]) => {
      const name = parseParticipantName(value);
      return name ? { studentId, name } : null;
    })
    .filter((entry): entry is { studentId: string; name: string } => entry !== null)
    .sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }));
}

export function listParticipantNames(participants: SessionParticipants): string[] {
  return listParticipantEntries(participants).map((entry) => entry.name);
}

export function getParticipantIds(participants: SessionParticipants): string[] {
  return listParticipantEntries(participants).map((entry) => entry.studentId);
}

export function participantNameStorageKey(studentId: string): string {
  return `quiz-participant-name:${studentId}`;
}
