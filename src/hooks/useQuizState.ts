import { useEffect, useState } from 'react';
import { quizService } from '../services';
import { DEFAULT_QUIZ_STATE, type QuizState } from '../types/quiz';

export function useQuizState() {
  const [quizState, setQuizState] = useState<QuizState>(DEFAULT_QUIZ_STATE);

  useEffect(() => {
    // Get current state
    quizService
      .getCurrentState()
      .then((state) => {
        setQuizState(state);
      })
      .catch((err) => {
        console.error('Failed to get quiz state:', err);
      });

    // Subscribe to state changes
    const unsubscribe = quizService.onStateChanged((state) => {
      setQuizState(state);
    });

    return unsubscribe;
  }, []);

  return { quizState };
}
