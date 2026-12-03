import { useEffect, useState } from 'react';
import { quizService } from '../services';
import { DEFAULT_QUIZ_STATE, type QuizState } from '../types/quiz';

export function useQuizState() {
  const [quizState, setQuizState] = useState<QuizState>(DEFAULT_QUIZ_STATE);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    // Get current state
    quizService
      .getCurrentState()
      .then((state) => {
        setQuizState(state);
        setConnected(true);
      })
      .catch((err) => {
        console.error('Failed to get quiz state:', err);
        setConnected(false);
      });

    // Subscribe to state changes
    const unsubscribe = quizService.onStateChanged((state) => {
      setQuizState(state);
      setConnected(true);
    });

    return unsubscribe;
  }, []);

  return { quizState, connected };
}
