import { useEffect, useState } from 'react';
import { authService } from '../services';
import type { User } from '../types/user';

let pendingSignIn: Promise<User> | null = null;

/** Keeps an existing login (an instructor's too); otherwise signs the student in anonymously, once. */
async function getOrCreateStudent(): Promise<User> {
  const currentUser = await authService.getCurrentUser();
  if (currentUser) {
    return currentUser;
  }
  pendingSignIn ??= authService.signIn({}).finally(() => {
    pendingSignIn = null;
  });
  return pendingSignIn;
}

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getOrCreateStudent()
      .then((currentUser) => {
        setUser(currentUser);
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : 'Failed to sign in');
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

  return { user, loading, error, studentId: user?.id ?? null };
}
