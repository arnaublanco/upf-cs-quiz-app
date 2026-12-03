import { useEffect, useState } from 'react';
import { authService } from '../services';
import type { User } from '../types/user';

export function useAdminAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Get current user
    authService
      .getCurrentUser()
      .then((currentUser) => {
        setUser(currentUser);
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : 'Failed to get current user');
      })
      .finally(() => {
        setLoading(false);
      });

    // Subscribe to auth state changes
    const unsubscribe = authService.onAuthStateChanged((currentUser) => {
      setUser(currentUser);
    });

    return unsubscribe;
  }, []);

  const isAdmin = user?.isInstructor ?? false;

  return { user, loading, error, setError, isAdmin };
}
