/**
 * Configuration Service
 * Provides access to externalized quiz configuration
 * Coordinates with ConfigContext
 */

import type { QuizConfig, Course, Seminar } from '../types/config';

class ConfigService {
  private config: QuizConfig | null = null;

  /**
   * Set configuration (called by ConfigContext)
   * @param config - Quiz configuration
   */
  setConfig(config: QuizConfig): void {
    this.config = config;
  }

  /**
   * Get full configuration
   * @returns Quiz configuration object
   * @throws Error if config not loaded
   */
  getConfig(): QuizConfig {
    if (!this.config) {
      throw new Error('Configuration not loaded. Ensure app is wrapped with ConfigProvider.');
    }
    return this.config;
  }

  /**
   * Check if configuration is loaded
   */
  isConfigLoaded(): boolean {
    return this.config !== null;
  }

  /**
   * Get specific course by ID
   * @param courseId - Course identifier
   * @returns Course or undefined if not found
   */
  getCourse(courseId: string): Course | undefined {
    if (!this.config) {
      console.warn('Config not loaded');
      return undefined;
    }

    return this.config.courses.find((course) => course.id === courseId);
  }

  /**
   * Get specific seminar within a course
   * @param courseId - Course identifier
   * @param seminarId - Seminar identifier
   * @returns Seminar or undefined if not found
   */
  getSeminar(courseId: string, seminarId: string): Seminar | undefined {
    const course = this.getCourse(courseId);
    if (!course) {
      return undefined;
    }

    return course.seminars.find((seminar) => seminar.id === seminarId);
  }

  /**
   * Get all courses
   * @returns Array of courses
   */
  getCourses(): Course[] {
    if (!this.config) {
      return [];
    }

    return this.config.courses;
  }

  /**
   * Get all seminars for a course
   * @param courseId - Course identifier
   * @returns Array of seminars
   */
  getSeminars(courseId: string): Seminar[] {
    const course = this.getCourse(courseId);
    return course?.seminars ?? [];
  }

  /**
   * Get institution information
   * @returns Institution object or undefined
   */
  getInstitution() {
    if (!this.config) {
      return undefined;
    }

    return this.config.institution;
  }

  /**
   * Get UI configuration
   * @returns UI config or empty object if not configured
   */
  getUIConfig() {
    if (!this.config) {
      return {};
    }

    return this.config.ui ?? {};
  }

  /**
   * Get authentication configuration
   * @returns Auth config
   */
  getAuthConfig() {
    if (!this.config) {
      return { adminEmails: [], allowAnonymousStudents: true };
    }

    return this.config.auth;
  }

  /**
   * Check if user email is admin
   * @param email - Email to check
   * @returns True if email is in admin list
   */
  isAdminEmail(email: string): boolean {
    if (!this.config) {
      return false;
    }

    const adminEmails = this.config.auth.adminEmails || [];
    return adminEmails.includes(email);
  }

  /**
   * Get configuration for a specific feature
   * @param featureName - Feature name
   * @returns Feature configuration value
   */
  getFeatureConfig(featureName: keyof typeof this.getUIConfig.prototype): any {
    const uiConfig = this.getUIConfig();
    const features = uiConfig.features ?? {};
    return features[featureName as keyof typeof features];
  }

  /**
   * Get academic year
   * @returns Academic year string (e.g., "2026-27")
   */
  getAcademicYear(): string {
    return this.config?.academicYear ?? new Date().getFullYear().toString();
  }

  /**
   * Get supported languages
   * @returns Array of language codes
   */
  getSupportedLanguages(): string[] {
    return this.config?.ui?.supportedLanguages ?? ['en'];
  }

  /**
   * Get default language
   * @returns Default language code
   */
  getDefaultLanguage(): string {
    return this.config?.ui?.defaultLanguage ?? 'en';
  }

  /**
   * Clear configuration (useful for testing)
   */
  clearConfig(): void {
    this.config = null;
  }
}

// Export singleton instance
export const configService = new ConfigService();
