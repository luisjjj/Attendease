
'use client';

import type { ReactNode } from 'react';
import { createContext, useContext, useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { onAuthStateChanged, updateProfile } from 'firebase/auth';
import { auth, db } from '@/lib/firebase';
import { Loader2 } from 'lucide-react';
import { doc, getDoc, setDoc } from 'firebase/firestore';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  role: 'student' | 'admin' | null;
  userProfile: UserProfile | null; // Add userProfile to context
  updateUserProfileInContext: (profile: Partial<UserProfile>) => void; // Function to update context
}

export interface UserProfile {
  uid: string;
  email: string | null;
  displayName: string | null;
  role: 'student' | 'admin' | null;
  // Add any other profile fields you might store
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  role: null,
  userProfile: null,
  updateUserProfileInContext: () => {},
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
  const [role, setRole] = useState<'student' | 'admin' | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);

  const updateUserProfileInContext = (profileUpdate: Partial<UserProfile>) => {
    setUserProfile(prevProfile => prevProfile ? { ...prevProfile, ...profileUpdate } : null);
    if (auth.currentUser && profileUpdate.displayName !== undefined && auth.currentUser.displayName !== profileUpdate.displayName) {
      updateProfile(auth.currentUser, { displayName: profileUpdate.displayName }).catch(error => {
        console.error("Error updating displayName in Firebase Auth from context update:", error);
      });
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        const userDocRef = doc(db, "users", firebaseUser.uid);
        try {
          const userDocSnap = await getDoc(userDocRef);
          if (userDocSnap.exists()) {
            const userData = userDocSnap.data() as UserProfile;
            setRole(userData.role);
            setUserProfile(userData);
             // Sync Firebase Auth display name if it's different from Firestore or null
            if (firebaseUser.displayName !== userData.displayName && userData.displayName) {
              await updateProfile(firebaseUser, { displayName: userData.displayName });
              // Refresh user to get updated Firebase Auth profile (optional, but good practice)
              // This might cause a re-render, handle carefully if it causes issues
              // setUser(auth.currentUser); // Re-fetch user with updated profile
            }
          } else {
            // This case might happen if a user exists in Auth but not in Firestore (e.g. manual deletion)
            // Or if signup process was interrupted before Firestore write.
            console.warn("User document not found in Firestore for UID:", firebaseUser.uid);
            setRole(null); // Or a default role / trigger a profile completion step
            setUserProfile(null);
          }
        } catch (error) {
            console.error("Error fetching user role from Firestore:", error);
            setRole(null);
            setUserProfile(null);
        }
      } else {
        setRole(null);
        setUserProfile(null);
      }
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
    <AuthContext.Provider value={{ user, loading, role, userProfile, updateUserProfileInContext }}>
      {children}
    </AuthContext.Provider>
  );
}
