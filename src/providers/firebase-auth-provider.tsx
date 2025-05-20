
// This file is no longer the primary auth provider if using CustomAuthProvider.
// You can choose to delete it or keep it if you might switch back to Firebase Auth.
// For now, I'll leave its content commented out to avoid conflicts if it's still imported somewhere unexpectedly,
// but ideally, it should be removed or its imports updated if CustomAuthProvider is the sole method.

/*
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
  userProfile: UserProfile | null; 
  updateUserProfileInContext: (profile: Partial<UserProfile>) => void; 
}

export interface UserProfile {
  uid: string;
  email: string | null;
  displayName: string | null;
  role: 'student' | 'admin' | null;
  photoURL?: string | null;
  phoneNumber?: string | null; 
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
    setUserProfile(prevProfile => {
        const newProfile = prevProfile ? { ...prevProfile, ...profileUpdate } : profileUpdate as UserProfile;
        if (auth.currentUser && !newProfile.uid) {
            newProfile.uid = auth.currentUser.uid;
        }
        if (auth.currentUser?.phoneNumber && newProfile.phoneNumber === undefined) {
            newProfile.phoneNumber = auth.currentUser.phoneNumber;
        }
        return newProfile;
    });

    if (auth.currentUser) {
      const updates: { displayName?: string | null; photoURL?: string | null } = {};
      if (profileUpdate.displayName !== undefined && auth.currentUser.displayName !== profileUpdate.displayName) {
        updates.displayName = profileUpdate.displayName;
      }
      if (profileUpdate.photoURL !== undefined && auth.currentUser.photoURL !== profileUpdate.photoURL) {
        updates.photoURL = profileUpdate.photoURL;
      }
      if (Object.keys(updates).length > 0) {
        updateProfile(auth.currentUser, updates).catch(error => {
          console.error("Error updating Firebase Auth profile from context:", error);
        });
      }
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
            const profileWithPhone = {
                ...userData,
                phoneNumber: userData.phoneNumber || firebaseUser.phoneNumber
            };
            setUserProfile(profileWithPhone);
            
            const authUpdates: { displayName?: string | null; photoURL?: string | null } = {};
            if (userData.displayName && firebaseUser.displayName !== userData.displayName) {
              authUpdates.displayName = userData.displayName;
            }
            if (userData.photoURL && firebaseUser.photoURL !== userData.photoURL) {
              authUpdates.photoURL = userData.photoURL;
            }
            if (Object.keys(authUpdates).length > 0) {
              await updateProfile(firebaseUser, authUpdates);
            }

          } else {
            console.warn("User document not found in Firestore for UID:", firebaseUser.uid, "Login page should create it.");
            setRole(null); 
            setUserProfile({
                uid: firebaseUser.uid,
                email: firebaseUser.email,
                displayName: firebaseUser.displayName,
                photoURL: firebaseUser.photoURL,
                phoneNumber: firebaseUser.phoneNumber,
                role: null, 
            });
          }
        } catch (error) {
            console.error("Error fetching user data from Firestore:", error);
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
*/

// If this file is intended to be replaced by custom-auth-provider.tsx,
// ensure all imports of FirebaseAuthProvider are changed to CustomAuthProvider
// and imports of useAuth are changed to point to the one exported from custom-auth-provider.tsx.
// For now, to prevent build errors if it's still imported, export dummy values or leave it commented.
// A better approach if fully switching is to delete this file and fix imports.
export {}; // Add an empty export to make it a module if all content is commented out
