/**
 * Firebase Provider Implementation
 * Implements the QuizProvider interface using Firebase backend
 * Delegates to existing lib/ functions for Firebase operations
 */

import type { QuizProvider } from '../types';
import type { User, SignInCredentials } from '../../types/user';
import type { Question, QuizState, Response } from '../../types/quiz';
import { initializeFirebase } from './config';

// Import existing Firebase functions from lib
import { signInWithGoogle, signOutInstructor } from '../../lib/instructorAuth';
import { ensureAnonymousAuth } from '../../lib/quizState';
import {
  subscribeQuizState,
  updateQuizState,
  setCurrentQuestionIndex,
  submitResponse,
} from '../../lib/quizState';
import { getQuestions } from '../../lib/questions';
import { isAdminUser } from '../../lib/admin';
import { auth } from '../../lib/firebase';
import type { Unsubscribe, User as FirebaseUser } from 'firebase/auth';

/**
 * Map Firebase User to our User type
 */
function mapFirebaseUserToUser(fbUser: FirebaseUser | null): User | null {
  if (!fbUser) {
    return null;
  }

  return {
    id: fbUser.uid,
    email: fbUser.email ?? undefined,
    displayName: fbUser.displayName ?? undefined,
    isInstructor: isAdminUser(fbUser.email, fbUser.emailVerified),
    isAnonymous: fbUser.isAnonymous,
    authProvider: fbUser.isAnonymous ? 'anonymous' : 'google',
    createdAt: fbUser.metadata.creationTime ? new Date(fbUser.metadata.creationTime).getTime() : undefined,
  };
}

export class FirebaseProvider implements QuizProvider {
  private static instance: FirebaseProvider;
  private authStateListeners: Array<(user: User | null) => void> = [];
  private authUnsubscribe: Unsubscribe | null = null;

  private constructor() {
    // Initialize Firebase
    initializeFirebase();
    this.setupAuthListener();
  }

  /**
   * Singleton pattern - get or create the Firebase provider
   */
  static getInstance(): FirebaseProvider {
    if (!FirebaseProvider.instance) {
      FirebaseProvider.instance = new FirebaseProvider();
    }
    return FirebaseProvider.instance;
  }

  /**
   * Setup Firebase auth state listener
   */
  private setupAuthListener(): void {
    if (this.authUnsubscribe) {
      return; // Already set up
    }

    this.authUnsubscribe = auth.onAuthStateChanged((fbUser) => {
      const user = mapFirebaseUserToUser(fbUser);
      this.notifyAuthListeners(user);
    });
  }

  /**
   * Notify all auth listeners of state change
   */
  private notifyAuthListeners(user: User | null): void {
    this.authStateListeners.forEach((callback) => callback(user));
  }

  auth = {
    signIn: async (credentials: SignInCredentials): Promise<User> => {
      try {
        // If provider is specified, use it
        if (credentials.provider === 'google') {
          const fbUser = await signInWithGoogle();
          const user = mapFirebaseUserToUser(fbUser);
          if (!user) {
            throw new Error('Failed to sign in');
          }
          return user;
        }

        // If no provider specified, default to anonymous
        const fbUser = await ensureAnonymousAuth();
        const user = mapFirebaseUserToUser(fbUser);
        if (!user) {
          throw new Error('Failed to sign in anonymously');
        }
        return user;
      } catch (error) {
        console.error('Firebase sign-in error:', error);
        throw error;
      }
    },

    signOut: async (): Promise<void> => {
      try {
        await signOutInstructor();
      } catch (error) {
        console.error('Firebase sign-out error:', error);
        throw error;
      }
    },

    getCurrentUser: async (): Promise<User | null> => {
      // Wait for a saved login to be restored before saying nobody is signed in
      await auth.authStateReady();
      return mapFirebaseUserToUser(auth.currentUser);
    },

    onAuthStateChanged: (callback: (user: User | null) => void): (() => void) => {
      // Add callback to listeners
      this.authStateListeners.push(callback);

      // Call immediately with current user
      callback(mapFirebaseUserToUser(auth.currentUser));

      // Return unsubscribe function
      return () => {
        this.authStateListeners = this.authStateListeners.filter((cb) => cb !== callback);
      };
    },
  };

  quizState = {
    getCurrentState: async (): Promise<QuizState> => {
      return new Promise((resolve, reject) => {
        const unsubscribe = subscribeQuizState((state) => {
          unsubscribe();
          resolve(state);
        });

        // Add timeout to prevent hanging
        setTimeout(() => {
          unsubscribe();
          reject(new Error('Timeout getting quiz state'));
        }, 5000);
      });
    },

    onStateChanged: (callback: (state: QuizState) => void): (() => void) => {
      return subscribeQuizState(callback);
    },

    setCurrentQuestion: async (index: number): Promise<void> => {
      await setCurrentQuestionIndex(index);
    },

    setShowResults: async (show: boolean): Promise<void> => {
      await updateQuizState({ showResults: show });
    },

    setTeacherLed: async (enabled: boolean): Promise<void> => {
      await updateQuizState({ isTeacherLed: enabled });
    },

    resetSession: async (): Promise<void> => {
      await updateQuizState({
        currentQuestionIndex: 0,
        currentQuestionStartedAt: 0,
        showResults: false,
        isTeacherLed: false,
      });
    },

    startSession: async (): Promise<void> => {
      await updateQuizState({
        isSessionActive: true,
        currentQuestionIndex: 0,
        currentQuestionStartedAt: Date.now(),
        showResults: false,
        isTeacherLed: false,
      });
    },
  };

  responses = {
    submit: async (response: Response): Promise<void> => {
      try {
        const currentUser = auth.currentUser;
        if (!currentUser) {
          throw new Error('User not authenticated');
        }

        // Extract session context from response metadata
        const year = response.metadata?.year ?? new Date().getFullYear().toString();
        const courseId = response.metadata?.courseId ?? '';
        const seminarId = response.metadata?.seminarId ?? '';

        await submitResponse(
          year,
          courseId,
          seminarId,
          response.questionIndex,
          currentUser.uid,
          response.answer,
        );
      } catch (error) {
        console.error('Failed to submit response:', error);
        throw error;
      }
    },

    getForQuestion: (_questionId: string) => {
      return {
        subscribe: (callback: (value: Response[]) => void): (() => void) => {
          // For now, return empty unsubscribe
          // TODO: Implement Firebase listener for responses
          callback([]);
          return () => {};
        },
      };
    },
  };

  questions = {
    get: async (courseId: string, seminarId: string): Promise<Question[]> => {
      try {
        // Get questions from local JSON files using the existing function
        // Note: getQuestions needs locale parameter - will use 'en' by default
        // TODO: Pass actual locale from config/context
        return getQuestions(courseId, seminarId, 'en');
      } catch (error) {
        console.error('Failed to get questions:', error);
        throw error;
      }
    },
  };
}

