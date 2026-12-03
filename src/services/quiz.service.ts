/**
 * Quiz Service
 * Manages quiz session state and flow
 * Coordinates between quiz state management and provider
 */

import type { QuizState } from '../types/quiz';
import { getQuizProvider } from '../providers/factory';

class QuizService {
  private provider = getQuizProvider();
  private currentState: QuizState | null = null;
  private courseId: string | null = null;
  private seminarId: string | null = null;
  private listeners: Array<(state: QuizState) => void> = [];

  /**
   * Initialize quiz state listener
   * Should be called once when app starts
   */
  initialize() {
    this.provider.quizState.onStateChanged((state) => {
      this.currentState = state;
      this.notifyListeners(state);
    });
  }

  /**
   * Start a new quiz session
   * @param courseId - Course ID
   * @param seminarId - Seminar/session ID
   */
  async startSession(courseId: string, seminarId: string): Promise<void> {
    try {
      this.courseId = courseId;
      this.seminarId = seminarId;
      await this.provider.quizState.startSession();
    } catch (error) {
      console.error('Failed to start session:', error);
      throw error;
    }
  }

  /**
   * Get current quiz state
   * @returns Current quiz state
   */
  async getCurrentState(): Promise<QuizState> {
    if (this.currentState) {
      return this.currentState;
    }

    try {
      this.currentState = await this.provider.quizState.getCurrentState();
      return this.currentState;
    } catch (error) {
      console.error('Failed to get quiz state:', error);
      throw error;
    }
  }

  /**
   * Get cached quiz state (synchronous)
   */
  getCurrentStateSync(): QuizState | null {
    return this.currentState;
  }

  /**
   * Move to next question
   * @param questionIndex - Index of question to display
   */
  async setCurrentQuestion(questionIndex: number): Promise<void> {
    try {
      await this.provider.quizState.setCurrentQuestion(questionIndex);
    } catch (error) {
      console.error('Failed to set current question:', error);
      throw error;
    }
  }

  /**
   * Show/hide answer results
   * @param show - Whether to show results
   */
  async setShowResults(show: boolean): Promise<void> {
    try {
      await this.provider.quizState.setShowResults(show);
    } catch (error) {
      console.error('Failed to set show results:', error);
      throw error;
    }
  }

  /**
   * Enable/disable teacher-led mode
   * In teacher-led mode, teacher controls question flow
   * @param enabled - Whether teacher-led is enabled
   */
  async setTeacherLed(enabled: boolean): Promise<void> {
    try {
      await this.provider.quizState.setTeacherLed(enabled);
    } catch (error) {
      console.error('Failed to set teacher-led mode:', error);
      throw error;
    }
  }

  /**
   * Reset quiz to beginning
   */
  async resetSession(): Promise<void> {
    try {
      await this.provider.quizState.resetSession();
    } catch (error) {
      console.error('Failed to reset session:', error);
      throw error;
    }
  }

  /**
   * Check if session is active
   */
  isSessionActive(): boolean {
    return this.currentState?.isSessionActive ?? false;
  }

  /**
   * Check if results are being shown
   */
  areResultsShown(): boolean {
    return this.currentState?.showResults ?? false;
  }

  /**
   * Check if in teacher-led mode
   */
  isTeacherLed(): boolean {
    return this.currentState?.isTeacherLed ?? false;
  }

  /**
   * Get current question index
   */
  getCurrentQuestionIndex(): number {
    return this.currentState?.currentQuestionIndex ?? 0;
  }

  /**
   * Get current course ID
   */
  getCurrentCourseId(): string | null {
    return this.courseId;
  }

  /**
   * Get current seminar ID
   */
  getCurrentSeminarId(): string | null {
    return this.seminarId;
  }

  /**
   * Listen to quiz state changes
   * @param callback - Called whenever quiz state changes
   * @returns Unsubscribe function
   */
  onStateChanged(callback: (state: QuizState) => void): () => void {
    this.listeners.push(callback);

    // Immediately call with current state if available
    if (this.currentState) {
      callback(this.currentState);
    }

    // Return unsubscribe function
    return () => {
      this.listeners = this.listeners.filter((listener) => listener !== callback);
    };
  }

  /**
   * Notify all listeners of state change
   */
  private notifyListeners(state: QuizState) {
    this.listeners.forEach((listener) => listener(state));
  }
}

// Export singleton instance
export const quizService = new QuizService();
