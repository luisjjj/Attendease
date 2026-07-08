'use client';

import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { useQuery, useMutation } from 'convex/react';
import { api } from '../../convex/_generated/api';
import { authClient } from '@/lib/convex';
import type { UserRole } from '@/types';

interface SimpleUser {
  name: string;
  role: UserRole | null;
  studentId?: string;
}

interface AuthContextType {
  currentUser: SimpleUser | null;
  loading: boolean;
  role: UserRole | null;
  login: (email: string, password: string) => Promise<boolean>;
  signup: (name: string, email: string, password: string, role: UserRole) => Promise<boolean>;
  logout: () => void;
  updateCurrentUserName: (newName: string) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function CustomAuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [hasSession, setHasSession] = useState(false);

  const convexUser = useQuery(
    api.users.getCurrentUser,
    hasSession ? {} : "skip"
  );

  const updateUserNameMutation = useMutation(api.users.updateUserName);
  const createStudentRecordMutation = useMutation(api.users.createStudentRecord);

  useEffect(() => {
    const checkSession = async () => {
      try {
        const session = await authClient.getSession();
        if (session?.data?.user) {
          setHasSession(true);
        } else {
          setHasSession(false);
        }
      } catch {
        setHasSession(false);
      } finally {
        setLoading(false);
      }
    };

    checkSession();
  }, []);

  const currentUser = convexUser
    ? {
        name: convexUser.name,
        role: convexUser.role,
        studentId: convexUser.studentId,
      }
    : hasSession
      ? null
      : null;

  const login = useCallback(async (email: string, password: string): Promise<boolean> => {
    try {
      const result = await authClient.signIn.email({
        email,
        password,
      });

      if (result?.error) {
        return false;
      }

      setHasSession(true);
      return true;
    } catch {
      return false;
    }
  }, []);

  const signup = useCallback(async (name: string, email: string, password: string, role: UserRole): Promise<boolean> => {
    try {
      const result = await authClient.signUp.email({
        name,
        email,
        password,
      });

      if (result?.error) {
        return false;
      }

      try {
        await createStudentRecordMutation({
          name,
          email,
          role,
          userId: (result as any)?.data?.user?.id,
        });
      } catch {
        // getCurrentUser auto-creates if this fails
      }

      setHasSession(true);
      return true;
    } catch {
      return false;
    }
  }, [createStudentRecordMutation]);

  const logout = useCallback(async () => {
    try {
      await authClient.signOut();
    } finally {
      setHasSession(false);
      router.push('/login');
    }
  }, [router]);

  const updateCurrentUserName = useCallback(async (newName: string): Promise<boolean> => {
    try {
      const result = await updateUserNameMutation({ name: newName });
      return !!result;
    } catch {
      return false;
    }
  }, [updateUserNameMutation]);

  const role = currentUser?.role || null;

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        loading,
        role,
        login,
        signup,
        logout,
        updateCurrentUserName,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within a CustomAuthProvider');
  }
  return context;
}
