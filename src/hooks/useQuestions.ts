import { useEffect, useState } from 'react';
import { questionsService } from '../services';
import type { Question } from '../types/quiz';

export function useQuestions(
  courseId: string,
  seminarId: string,
): Question[] {
  const [questions, setQuestions] = useState<Question[]>([]);

  useEffect(() => {
    questionsService
      .getQuestions(courseId, seminarId)
      .then(setQuestions)
      .catch((err) => {
        console.error('Failed to load questions:', err);
        setQuestions([]);
      });
  }, [courseId, seminarId]);

  return questions;
}
