/**
 * Responses Service
 * Manages student response submission and retrieval
 * Coordinates between quiz state and provider
 */

import type { Response } from '../types/quiz';
import { getQuizProvider } from '../providers/factory';

class ResponsesService {
  private provider = getQuizProvider();

  /**
   * Submit a student response
   * @param response - Student's answer to a question
   */
  async submitResponse(response: Response): Promise<void> {
    try {
      await this.provider.responses.submit(response);
    } catch (error) {
      console.error('Failed to submit response:', error);
      throw error;
    }
  }

  /**
   * Subscribe to responses for a specific question
   * @param questionId - ID of the question
   * @param callback - Called whenever responses change
   * @returns Unsubscribe function
   */
  subscribeToQuestionResponses(
    questionId: string,
    callback: (responses: Response[]) => void,
  ): () => void {
    try {
      const observable = this.provider.responses.getForQuestion(questionId);
      return observable.subscribe(callback);
    } catch (error) {
      console.error('Failed to subscribe to question responses:', error);
      return () => {}; // Return no-op unsubscribe
    }
  }

  /**
   * Submit a question response with session context
   * @param year - Academic year
   * @param courseId - Course ID
   * @param seminarId - Seminar ID
   * @param questionIndex - Index of the question
   * @param studentId - Student ID
   * @param answer - Student's answer
   */
  async submitQuestionResponse(
    year: string,
    courseId: string,
    seminarId: string,
    questionIndex: number,
    studentId: string,
    answer: any,
  ): Promise<void> {
    try {
      const response: Response = {
        studentName: studentId, // TODO: Get actual name from session
        questionId: `${courseId}-${seminarId}-${questionIndex}`,
        questionIndex,
        answer,
        timestamp: Date.now(),
        questionType: 'multiple-choice', // TODO: Get from question data
        metadata: {
          year,
          courseId,
          seminarId,
        },
      };

      await this.submitResponse(response);
    } catch (error) {
      console.error('Failed to submit question response:', error);
      throw error;
    }
  }
}

// Export singleton instance
export const responsesService = new ResponsesService();
