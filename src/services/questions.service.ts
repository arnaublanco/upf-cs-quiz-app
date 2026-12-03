/**
 * Questions Service
 * Loads and manages quiz questions
 * Provides caching and remote loading capabilities
 */

import type { Question } from '../types/quiz';
import { getQuizProvider } from '../providers/factory';

class QuestionsService {
  private provider = getQuizProvider();
  private cache = new Map<string, Question[]>();

  /**
   * Get questions for a course/seminar
   * Uses cache if available, otherwise loads from provider
   * @param courseId - Course ID
   * @param seminarId - Seminar/session ID
   * @returns Array of questions
   */
  async getQuestions(courseId: string, seminarId: string): Promise<Question[]> {
    const cacheKey = this.getCacheKey(courseId, seminarId);

    // Check cache first
    if (this.cache.has(cacheKey)) {
      console.debug(`Questions loaded from cache: ${cacheKey}`);
      return this.cache.get(cacheKey)!;
    }

    // Load from provider
    try {
      console.debug(`Loading questions from provider: ${cacheKey}`);
      const questions = await this.provider.questions.get(courseId, seminarId);
      
      // Store in cache
      this.cache.set(cacheKey, questions);
      
      return questions;
    } catch (error) {
      console.error(`Failed to load questions for ${cacheKey}:`, error);
      throw error;
    }
  }

  /**
   * Load questions from a remote URL
   * Useful for loading questions from website repo
   * @param url - URL to load questions from
   * @returns Array of questions
   */
  async loadQuestionsFromUrl(url: string): Promise<Question[]> {
    try {
      console.debug(`Loading questions from URL: ${url}`);
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error(`Failed to load questions: ${response.statusText}`);
      }

      const questions: Question[] = await response.json();
      
      // Validate structure
      this.validateQuestions(questions);
      
      return questions;
    } catch (error) {
      console.error(`Failed to load questions from ${url}:`, error);
      throw error;
    }
  }

  /**
   * Validate question array structure
   * Ensures all required fields are present
   */
  private validateQuestions(questions: unknown[]): asserts questions is Question[] {
    if (!Array.isArray(questions)) {
      throw new Error('Questions must be an array');
    }

    for (const question of questions) {
      if (typeof question !== 'object' || question === null) {
        throw new Error('Each question must be an object');
      }

      const q = question as Record<string, unknown>;
      
      if (!q.id || typeof q.id !== 'string') {
        throw new Error('Each question must have an id string');
      }

      if (!q.type || !['multiple-choice', 'fill-in-the-blank', 'code-output'].includes(q.type as string)) {
        throw new Error(`Invalid question type: ${q.type}`);
      }

      if (!q.question) {
        throw new Error(`Question ${q.id} is missing question text`);
      }
    }
  }

  /**
   * Clear all cached questions
   */
  clearCache(): void {
    this.cache.clear();
    console.debug('Questions cache cleared');
  }

  /**
   * Clear cache for specific course/seminar
   */
  clearCacheFor(courseId: string, seminarId: string): void {
    const cacheKey = this.getCacheKey(courseId, seminarId);
    this.cache.delete(cacheKey);
    console.debug(`Cache cleared for ${cacheKey}`);
  }

  /**
   * Get cache statistics for debugging
   */
  getCacheStats() {
    return {
      size: this.cache.size,
      keys: Array.from(this.cache.keys()),
      entries: Array.from(this.cache.entries()).map(([key, questions]) => ({
        key,
        count: questions.length,
      })),
    };
  }

  /**
   * Generate cache key from courseId and seminarId
   */
  private getCacheKey(courseId: string, seminarId: string): string {
    return `${courseId}:${seminarId}`;
  }
}

// Export singleton instance
export const questionsService = new QuestionsService();
