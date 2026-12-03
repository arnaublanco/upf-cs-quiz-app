/**
 * Provider Factory
 * Creates and returns the active QuizProvider based on configuration
 */

import type { QuizProvider } from './types';
import { FirebaseProvider } from './firebase/FirebaseProvider';

/**
 * Get the active quiz provider
 * Currently only supports Firebase, but architecture allows for other backends
 */
export function getQuizProvider(): QuizProvider {
  const provider = import.meta.env.VITE_PROVIDER || 'firebase';

  switch (provider) {
    case 'firebase':
      return FirebaseProvider.getInstance();

    // Future backends would go here:
    // case 'aws':
    //   return AWSQuizProvider.getInstance();
    // case 'azure':
    //   return AzureQuizProvider.getInstance();

    default:
      console.warn(`Unknown provider: ${provider}, defaulting to Firebase`);
      return FirebaseProvider.getInstance();
  }
}
