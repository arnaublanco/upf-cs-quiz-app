/**
 * QuizContext
 * Manages the global quiz state and provides quiz methods
 */

import { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';
import type { QuizState } from '../types/quiz';

interface QuizContextType {
  quizState: QuizState | null;
  isLoading: boolean;
  error: Error | null;
  setCurrentQuestion: (index: number) => Promise<void>;
  setShowResults: (show: boolean) => Promise<void>;
  setTeacherLed: (enabled: boolean) => Promise<void>;
  resetSession: () => Promise<void>;
  startSession: () => Promise<void>;
}

const QuizContext = createContext<QuizContextType | undefined>(undefined);

export function QuizProvider({ children, provider }: { children: ReactNode; provider: any }) {
  const [quizState, _setQuizState] = useState<QuizState | null>(null);
  const [_isLoading, _setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const setCurrentQuestion = async (index: number) => {
    try {
      setError(null);
      await provider.quizState.setCurrentQuestion(index);
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err));
      setError(error);
      throw error;
    }
  };

  const setShowResults = async (show: boolean) => {
    try {
      setError(null);
      await provider.quizState.setShowResults(show);
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err));
      setError(error);
      throw error;
    }
  };

  const setTeacherLed = async (enabled: boolean) => {
    try {
      setError(null);
      await provider.quizState.setTeacherLed(enabled);
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err));
      setError(error);
      throw error;
    }
  };

  const resetSession = async () => {
    try {
      setError(null);
      await provider.quizState.resetSession();
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err));
      setError(error);
      throw error;
    }
  };

  const startSession = async () => {
    try {
      setError(null);
      await provider.quizState.startSession();
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err));
      setError(error);
      throw error;
    }
  };

  return (
    <QuizContext.Provider
      value={{
        quizState,
        isLoading: _isLoading,
        error,
        setCurrentQuestion,
        setShowResults,
        setTeacherLed,
        resetSession,
        startSession,
      }}
    >
      {children}
    </QuizContext.Provider>
  );
}

export function useQuizState(): QuizContextType {
  const context = useContext(QuizContext);
  if (!context) {
    throw new Error('useQuizState must be used within QuizProvider');
  }
  return context;
}
