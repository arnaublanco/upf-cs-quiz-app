/**
 * Session Management Service
 * Manages participant tracking and session responses
 * Coordinates with lib/quizState for real-time updates
 */

import {
  subscribeSessionParticipants,
  subscribeSessionResponses,
  subscribeQuestionResponses,
  joinSession,
  leaveSession,
  updateParticipantName,
} from '../lib/quizState';
import type { SessionParticipants, SessionResponses } from '../lib/quizState';
import type { QuestionResponses } from '../types/quiz';

class SessionService {
  /**
   * Subscribe to participant list for a session
   * @param year - Academic year
   * @param subjectId - Subject ID
   * @param seminarId - Seminar ID
   * @param callback - Called when participants change
   * @returns Unsubscribe function
   */
  subscribeToSessionParticipants(
    year: string,
    subjectId: string,
    seminarId: string,
    callback: (participants: SessionParticipants) => void,
  ): () => void {
    try {
      return subscribeSessionParticipants(year, subjectId, seminarId, callback);
    } catch (error) {
      console.error('Failed to subscribe to session participants:', error);
      return () => {}; // Return no-op unsubscribe
    }
  }

  /**
   * Subscribe to all responses for a session
   * @param year - Academic year
   * @param subjectId - Subject ID
   * @param seminarId - Seminar ID
   * @param callback - Called when responses change
   * @returns Unsubscribe function
   */
  subscribeToSessionResponses(
    year: string,
    subjectId: string,
    seminarId: string,
    callback: (responses: SessionResponses) => void,
  ): () => void {
    try {
      return subscribeSessionResponses(year, subjectId, seminarId, callback);
    } catch (error) {
      console.error('Failed to subscribe to session responses:', error);
      return () => {}; // Return no-op unsubscribe
    }
  }

  /**
   * Subscribe to responses for a specific question
   * @param year - Academic year
   * @param subjectId - Subject ID
   * @param seminarId - Seminar ID
   * @param questionIndex - Question index
   * @param callback - Called when responses change
   * @returns Unsubscribe function
   */
  subscribeToQuestionResponses(
    year: string,
    subjectId: string,
    seminarId: string,
    questionIndex: number,
    callback: (responses: QuestionResponses) => void,
  ): () => void {
    try {
      return subscribeQuestionResponses(year, subjectId, seminarId, questionIndex, callback);
    } catch (error) {
      console.error('Failed to subscribe to question responses:', error);
      return () => {}; // Return no-op unsubscribe
    }
  }

  /**
   * Join a session (student registration)
   * @param year - Academic year
   * @param subjectId - Subject ID
   * @param seminarId - Seminar ID
   * @param studentId - Student ID
   * @param name - Student name
   */
  async joinSession(
    year: string,
    subjectId: string,
    seminarId: string,
    studentId: string,
    name: string,
  ): Promise<void> {
    try {
      await joinSession(year, subjectId, seminarId, studentId, name);
    } catch (error) {
      console.error('Failed to join session:', error);
      throw error;
    }
  }

  /**
   * Leave a session (student departure)
   * @param year - Academic year
   * @param subjectId - Subject ID
   * @param seminarId - Seminar ID
   * @param studentId - Student ID
   */
  async leaveSession(
    year: string,
    subjectId: string,
    seminarId: string,
    studentId: string,
  ): Promise<void> {
    try {
      await leaveSession(year, subjectId, seminarId, studentId);
    } catch (error) {
      console.error('Failed to leave session:', error);
      throw error;
    }
  }

  /**
   * Update participant name
   * @param year - Academic year
   * @param subjectId - Subject ID
   * @param seminarId - Seminar ID
   * @param studentId - Student ID
   * @param name - New name
   */
  async updateParticipantName(
    year: string,
    subjectId: string,
    seminarId: string,
    studentId: string,
    name: string,
  ): Promise<void> {
    try {
      await updateParticipantName(year, subjectId, seminarId, studentId, name);
    } catch (error) {
      console.error('Failed to update participant name:', error);
      throw error;
    }
  }
}

// Export singleton instance
export const sessionService = new SessionService();
