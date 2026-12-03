import { useEffect, useState } from 'react';
import { sessionService } from '../services';
import type { SessionResponses } from '../lib/quizState';

export function useSessionResponses(
  year: string,
  subjectId: string,
  seminarId: string,
  enabled = true,
) {
  const [responses, setResponses] = useState<SessionResponses>({});

  useEffect(() => {
    if (!enabled) {
      setResponses({});
      return;
    }

    const unsubscribe = sessionService.subscribeToSessionResponses(
      year,
      subjectId,
      seminarId,
      setResponses,
    );
    return unsubscribe;
  }, [enabled, year, subjectId, seminarId]);

  return responses;
}
