/**
 * User & Authentication Types
 */

export interface User {
  id: string;
  email?: string;
  displayName?: string;
  isInstructor: boolean;
  isAnonymous: boolean;
  authProvider?: 'google' | 'anonymous' | 'custom';
  createdAt?: number;
}

export interface AuthState {
  user: User | null;
  isLoading: boolean;
  error: Error | null;
  isAuthenticated: boolean;
}

export interface SignInCredentials {
  email?: string;
  password?: string;
  provider?: string;
}

export interface AuthContext {
  user: User | null;
  isLoading: boolean;
  error: Error | null;
  signIn(credentials: SignInCredentials): Promise<User>;
  signOut(): Promise<void>;
  getCurrentUser(): Promise<User | null>;
}
