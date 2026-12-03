/**
 * Quiz Application Configuration
 * Defines the structure of configuration that can be provided by an institution/website
 */

export interface Institution {
  name: string;
  shortName?: string;
  logo?: string;
  url?: string;
  color?: string;
}

export interface Seminar {
  id: string;
  name: Record<string, string>; // { en: "...", ca: "..." }
  date?: string;
  questionsUrl?: string; // URL to load questions from
}

export interface Course {
  id: string;
  name: Record<string, string>;
  description?: Record<string, string>;
  instructor?: string;
  seminars: Seminar[];
}

export interface UIConfig {
  defaultLanguage?: string;
  supportedLanguages?: string[];
  theme?: {
    primaryColor?: string;
    darkMode?: boolean;
  };
  features?: {
    allowCustomStudentName?: boolean;
    showParticipantCount?: boolean;
    showTimer?: boolean;
    showResponseChart?: boolean;
    showParticipantInsights?: boolean;
  };
}

export interface AuthConfig {
  adminEmails: string[];
  allowAnonymousStudents?: boolean;
  requireStudentName?: boolean;
}

export interface FirebaseConfig {
  apiKey: string;
  authDomain: string;
  databaseURL: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
}

export interface BackendConfig {
  firebase?: FirebaseConfig;
  [key: string]: any; // Allow for other backend configs
}

export interface QuizConfig {
  // Metadata
  academicYear?: string;

  // Institution identity
  institution?: Institution;

  // Course structure
  courses: Course[];

  // UI customization
  ui?: UIConfig;

  // Authentication settings
  auth: AuthConfig;

  // Backend configuration
  backend: BackendConfig;
}

/**
 * Default/fallback configuration
 * Used when no external config is available
 */
export const DEFAULT_QUIZ_CONFIG: QuizConfig = {
  academicYear: new Date().getFullYear().toString(),
  institution: {
    name: 'Quiz App',
    shortName: 'Quiz',
  },
  courses: [],
  ui: {
    defaultLanguage: 'en',
    supportedLanguages: ['en'],
    features: {
      allowCustomStudentName: true,
      showParticipantCount: true,
      showTimer: true,
      showResponseChart: true,
      showParticipantInsights: true,
    },
  },
  auth: {
    adminEmails: [],
    allowAnonymousStudents: true,
    requireStudentName: false,
  },
  backend: {},
};
