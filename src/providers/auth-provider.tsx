'use client';

import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase';
import type { UserRole } from '@/types';
import type { User } from '@supabase/supabase-js';

interface SimpleUser {
  name: string;
  role: UserRole | null;
  studentId?: string;
  email: string;
}

interface AuthContextType {
  currentUser: SimpleUser | null;
  loading: boolean;
  role: UserRole | null;
  login: (email: string, password: string) => Promise<boolean>;
  signup: (name: string, email: string, password: string, role: UserRole) => Promise<boolean>;
  logout: () => Promise<void>;
  updateCurrentUserName: (newName: string) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<SimpleUser | null>(null);
  const supabase = createClient();

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const profile = await fetchUserProfile(user);
        setCurrentUser(profile);
      } else {
        setCurrentUser(null);
      }
      setLoading(false);
    };

    getUser();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (session?.user) {
          const profile = await fetchUserProfile(session.user);
          setCurrentUser(profile);
        } else {
          setCurrentUser(null);
        }
        setLoading(false);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const fetchUserProfile = async (user: User): Promise<SimpleUser> => {
    const { data: student } = await supabase
      .from('students')
      .select('*')
      .eq('email', user.email!)
      .single();

    if (!student) {
      const { data: newStudent } = await supabase
        .from('students')
        .insert({
          name: user.user_metadata?.name || user.email!.split('@')[0],
          email: user.email!,
          student_id: `STU-${Date.now()}`,
          role: 'student',
          user_id: user.id,
        })
        .select()
        .single();

      return {
        name: newStudent?.name || user.email!.split('@')[0],
        role: newStudent?.role || 'student',
        studentId: newStudent?.id,
        email: user.email!,
      };
    }

    return {
      name: student.name,
      role: student.role,
      studentId: student.id,
      email: user.email!,
    };
  };

  const login = useCallback(async (email: string, password: string): Promise<boolean> => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return !error;
  }, []);

  const signup = useCallback(async (name: string, email: string, password: string, role: UserRole): Promise<boolean> => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { name } },
    });

    if (error || !data.user) return false;

    await supabase.from('students').insert({
      name,
      email,
      student_id: `STU-${Date.now()}`,
      role,
      user_id: data.user.id,
    });

    return true;
  }, []);

  const logout = useCallback(async () => {
    await supabase.auth.signOut();
    setCurrentUser(null);
    router.push('/login');
  }, [router]);

  const updateCurrentUserName = useCallback(async (newName: string): Promise<boolean> => {
    if (!currentUser?.email) return false;

    const { error } = await supabase
      .from('students')
      .update({ name: newName })
      .eq('email', currentUser.email);

    if (!error) {
      setCurrentUser(prev => prev ? { ...prev, name: newName } : null);
      return true;
    }
    return false;
  }, [currentUser]);

  const role = currentUser?.role || null;

  return (
    <AuthContext.Provider value={{ currentUser, loading, role, login, signup, logout, updateCurrentUserName }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
