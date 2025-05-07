'use client';

import type { ReactNode } from 'react';
import { createContext, useContext, useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { Loader2 } from 'lucide-react';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  // role: 'student' | 'admin' | null; // For future role based access
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  // role: null,
});

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within a FirebaseAuthProvider');
  }
  return context;
};

// WARNING: Setting this to true can affect how the initial loading state is handled.
// This is for development/testing when bypassing actual Firebase authentication.
const AUTH_BYPASS_ENABLED = true;

export function FirebaseAuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  // const [role, setRole] = useState<'student' | 'admin' | null>(null);
  const [isBypassSessionActive, setIsBypassSessionActive] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined' && AUTH_BYPASS_ENABLED) {
      if (sessionStorage.getItem('authBypassedRole')) {
        setIsBypassSessionActive(true);
        // If bypass is active, we might not want to wait for Firebase,
        // or we can set loading to false sooner.
        // For now, Firebase will still attempt to init, but AuthGuard will handle bypass.
      }
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      // if (firebaseUser) {
      //   const tokenResult = await firebaseUser.getIdTokenResult();
      //   setRole(tokenResult.claims.role as 'student' | 'admin' || null);
      // } else {
      //   setRole(null);
      // }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // If auth bypass is enabled and a bypass session is active,
  // we might not need to show a global loader here, as AuthGuard will let content through.
  // However, Firebase is still initializing, so `user` will be null initially.
  // The `loading` state here primarily reflects Firebase's auth state loading.
  if (loading && !isBypassSessionActive) { // Only show loader if Firebase is loading AND not in an active bypass session.
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <Loader2 className="h-16 w-16 animate-spin text-primary" />
      </div>
    );
  }
  // If loading is false, OR if bypass session is active, render children.
  // AuthGuard will then determine access based on actual `user` or `sessionStorage.getItem('authBypassedRole')`.
  return (
    <AuthContext.Provider value={{ user, loading /*, role */ }}>
      {children}
    </AuthContext.Provider>
  );
}