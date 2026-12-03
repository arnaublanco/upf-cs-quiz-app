/**
 * QuizProvider Interface
 * Abstract interface that all backend implementations must satisfy
 * This allows swapping between Firebase, AWS, Azure, etc. without changing the app
 */

import type { User, SignInCredentials } from '../types/user';
import type { Question, QuizState, Response } from '../types/quiz';

export interface Observable<T> {
  subscribe(callback: (value: T) => void): () => void; // Returns unsubscribe function
}

export interface QuizProvider {
  /**
   * Authentication methods
   */
  auth: {
    signIn(credentials: SignInCredentials): Promise<User>;
    signOut(): Promise<void>;
    getCurrentUser(): Promise<User | null>;
    onAuthStateChanged(callback: (user: User | null) => void): () => void;
  };

  /**
   * Quiz state management (teacher controls)
   * These are write-only for teachers, read-only for students
   */
  quizState: {
    getCurrentState(): Promise<QuizState>;
    onStateChanged(callback: (state: QuizState) => void): () => void;
    setCurrentQuestion(index: number): Promise<void>;
    setShowResults(show: boolean): Promise<void>;
    setTeacherLed(enabled: boolean): Promise<void>;
    resetSession(): Promise<void>;
    startSession(): Promise<void>;
  };

  /**
   * Student response handling
   */
  responses: {
    submit(response: Response): Promise<void>;
    getForQuestion(questionId: string): Observable<Response[]>;
  };

  /**
   * Question data
   */
  questions: {
    get(courseId: string, seminarId: string): Promise<Question[]>;
  };
}
