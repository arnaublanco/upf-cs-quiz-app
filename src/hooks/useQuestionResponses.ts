import { useEffect, useState } from 'react';
import { sessionService } from '../services';
import type { QuestionResponses } from '../types/quiz';

export function useQuestionResponses(
  year: string,
  subjectId: string,
  seminarId: string,
  questionIndex: number,
) {
  const [responses, setResponses] = useState<QuestionResponses>({});

  useEffect(() => {
    const unsubscribe = sessionService.subscribeToQuestionResponses(
      year,
      subjectId,
      seminarId,
      questionIndex,
      setResponses,
    );
    return unsubscribe;
  }, [year, questionIndex, subjectId, seminarId]);

  return responses;
}
