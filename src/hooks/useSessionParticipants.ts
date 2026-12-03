import { useEffect, useState } from 'react';
import { sessionService } from '../services';
import type { SessionParticipants } from '../lib/quizState';

export function useSessionParticipants(
  year: string,
  subjectId: string,
  seminarId: string,
  enabled = true,
) {
  const [participants, setParticipants] = useState<SessionParticipants>({});

  useEffect(() => {
    if (!enabled) {
      setParticipants({});
      return;
    }

    const unsubscribe = sessionService.subscribeToSessionParticipants(
      year,
      subjectId,
      seminarId,
      setParticipants,
    );
    return unsubscribe;
  }, [enabled, year, subjectId, seminarId]);

  return participants;
}
