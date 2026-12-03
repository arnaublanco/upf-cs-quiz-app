/**
 * Authentication Service
 * Coordinates user authentication across the application
 * Delegates to the active QuizProvider backend
 */

import type { User, SignInCredentials } from '../types/user';
import { getQuizProvider } from '../providers/factory';

class AuthService {
  private provider = getQuizProvider();
  private currentUser: User | null = null;
  private listeners: Array<(user: User | null) => void> = [];

  /**
   * Initialize authentication state listener
   * Should be called once when app starts
   */
  initialize() {
    this.provider.auth.onAuthStateChanged((user) => {
      this.currentUser = user;
      this.notifyListeners(user);
    });
  }

  /**
   * Sign in user with provided credentials
   * @param credentials - Email, password, or other auth data
   * @returns Authenticated user
   */
  async signIn(credentials: SignInCredentials): Promise<User> {
    try {
      const user = await this.provider.auth.signIn(credentials);
      this.currentUser = user;
      this.notifyListeners(user);
      return user;
    } catch (error) {
      console.error('Sign in failed:', error);
      throw error;
    }
  }

  /**
   * Sign out current user
   */
  async signOut(): Promise<void> {
    try {
      await this.provider.auth.signOut();
      this.currentUser = null;
      this.notifyListeners(null);
    } catch (error) {
      console.error('Sign out failed:', error);
      throw error;
    }
  }

  /**
   * Get currently authenticated user
   * @returns Current user or null if not authenticated
   */
  async getCurrentUser(): Promise<User | null> {
    if (this.currentUser) {
      return this.currentUser;
    }

    try {
      this.currentUser = await this.provider.auth.getCurrentUser();
      return this.currentUser;
    } catch (error) {
      console.error('Failed to get current user:', error);
      return null;
    }
  }

  /**
   * Get cached current user (synchronous)
   * Returns the last known user without fetching
   */
  getCurrentUserSync(): User | null {
    return this.currentUser;
  }

  /**
   * Listen to authentication state changes
   * @param callback - Called whenever auth state changes
   * @returns Unsubscribe function
   */
  onAuthStateChanged(callback: (user: User | null) => void): () => void {
    this.listeners.push(callback);

    // Immediately call with current state
    callback(this.currentUser);

    // Return unsubscribe function
    return () => {
      this.listeners = this.listeners.filter((listener) => listener !== callback);
    };
  }

  /**
   * Check if user is an instructor/admin
   */
  isInstructor(): boolean {
    return this.currentUser?.isInstructor ?? false;
  }

  /**
   * Check if user is authenticated
   */
  isAuthenticated(): boolean {
    return this.currentUser !== null;
  }

  /**
   * Notify all listeners of auth state change
   */
  private notifyListeners(user: User | null) {
    this.listeners.forEach((listener) => listener(user));
  }
}

// Export singleton instance
export const authService = new AuthService();
