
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
  photoURL?: string | null; // Add photoURL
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
        // Ensure uid is always present if user exists
        if (auth.currentUser && !newProfile.uid) {
            newProfile.uid = auth.currentUser.uid;
        }
        return newProfile;
    });

    // Sync displayName and photoURL with Firebase Auth if they changed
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
            setUserProfile(userData);
            
            // Sync Firebase Auth profile if Firestore has more up-to-date info or if Auth is null
            const authUpdates: { displayName?: string | null; photoURL?: string | null } = {};
            if (userData.displayName && firebaseUser.displayName !== userData.displayName) {
              authUpdates.displayName = userData.displayName;
            }
            if (userData.photoURL && firebaseUser.photoURL !== userData.photoURL) {
              authUpdates.photoURL = userData.photoURL;
            }
            if (Object.keys(authUpdates).length > 0) {
              await updateProfile(firebaseUser, authUpdates);
              // setUser(auth.currentUser); // Optionally re-set user to get the immediate update from auth
            }

          } else {
            // User signed in (e.g. via Google first time), but no Firestore doc yet.
            // The login page should handle creating this doc.
            // For now, set basic profile from firebaseUser.
            console.warn("User document not found in Firestore for UID:", firebaseUser.uid, "Login page should create it.");
            setRole(null); // Role will be determined by login flow
            setUserProfile({
                uid: firebaseUser.uid,
                email: firebaseUser.email,
                displayName: firebaseUser.displayName,
                photoURL: firebaseUser.photoURL,
                role: null, // Will be set by login flow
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
