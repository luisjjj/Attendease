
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
  // TODO: Add role management in the future if needed
  // role: 'student' | 'admin' | null; 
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

export function FirebaseAuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  // const [role, setRole] = useState<'student' | 'admin' | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      // if (firebaseUser) {
      //   // Example: Fetch custom claims for role
      //   // const tokenResult = await firebaseUser.getIdTokenResult();
      //   // setRole(tokenResult.claims.role as 'student' | 'admin' || null);
      // } else {
      //   // setRole(null);
      // }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <Loader2 className="h-16 w-16 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{ user, loading /*, role */ }}>
      {children}
    </AuthContext.Provider>
  );
}
