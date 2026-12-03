/**
 * AuthContext
 * Manages user authentication state and provides auth methods
 */

import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import type { User } from '../types/user';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  error: Error | null;
  signIn: (email: string) => Promise<User>;
  signOut: () => Promise<void>;
  getCurrentUser: () => Promise<User | null>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children, provider }: { children: ReactNode; provider: any }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  // Listen for auth state changes
  useEffect(() => {
    if (!provider) return;

    const unsubscribe = provider.auth.onAuthStateChanged((authUser: User | null) => {
      setUser(authUser);
      setIsLoading(false);
    });

    return unsubscribe;
  }, [provider]);

  const signIn = async (email: string) => {
    try {
      setError(null);
      const authUser = await provider.auth.signIn({ email });
      setUser(authUser);
      return authUser;
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err));
      setError(error);
      throw error;
    }
  };

  const signOut = async () => {
    try {
      setError(null);
      await provider.auth.signOut();
      setUser(null);
    } catch (err) {
      const error = err instanceof Error ? err : new Error(String(err));
      setError(error);
      throw error;
    }
  };

  const getCurrentUser = async () => {
    try {
      return await provider.auth.getCurrentUser();
    } catch (err) {
      console.error('Failed to get current user:', err);
      return null;
    }
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, error, signIn, signOut, getCurrentUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
