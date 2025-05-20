
'use client';

import type { ReactNode } from 'react';
import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import type { SimpleUser, StoredUser, UserRole } from '@/types';
import { Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const LOCAL_STORAGE_KEY = 'attendeaseUsers';
const SESSION_STORAGE_USER_KEY = 'attendeaseActiveUser'; // For session-only active user

interface AuthContextType {
  currentUser: SimpleUser | null;
  loading: boolean;
  role: UserRole | null;
  login: (name: string, pin: string) => Promise<boolean>;
  signup: (name: string, pin: string, role: UserRole) => Promise<boolean>;
  logout: () => void;
  updateCurrentUserName: (newName: string) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within a CustomAuthProvider');
  }
  return context;
};

// IMPORTANT: This localStorage-based PIN system is NOT SECURE for production.
// PINs are stored in plain text. This is for demonstration purposes only.

const getStoredUsers = (): StoredUser[] => {
  if (typeof window === 'undefined') return [];
  const usersJson = localStorage.getItem(LOCAL_STORAGE_KEY);
  return usersJson ? JSON.parse(usersJson) : [];
};

const saveStoredUsers = (users: StoredUser[]) => {
  if (typeof window === 'undefined') return;
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(users));
};

export function CustomAuthProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<SimpleUser | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();
  const { toast } = useToast();

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const activeUserJson = sessionStorage.getItem(SESSION_STORAGE_USER_KEY);
      if (activeUserJson) {
        const activeUser: SimpleUser = JSON.parse(activeUserJson);
        // Verify this user still exists in main storage, in case of tampering or clearing localStorage
        const users = getStoredUsers();
        if (users.some(u => u.name === activeUser.name && u.role === activeUser.role)) {
          setCurrentUser(activeUser);
        } else {
          sessionStorage.removeItem(SESSION_STORAGE_USER_KEY); // Clean up invalid session
        }
      }
    }
    setLoading(false);
  }, []);

  const login = useCallback(async (name: string, pin: string): Promise<boolean> => {
    setLoading(true);
    const users = getStoredUsers();
    const foundUser = users.find(u => u.name === name && u.pin === pin);

    if (foundUser) {
      const userToSet: SimpleUser = { name: foundUser.name, role: foundUser.role };
      setCurrentUser(userToSet);
      sessionStorage.setItem(SESSION_STORAGE_USER_KEY, JSON.stringify(userToSet));
      setLoading(false);
      return true;
    }
    setLoading(false);
    return false;
  }, []);

  const signup = useCallback(async (name: string, pin: string, role: UserRole): Promise<boolean> => {
    setLoading(true);
    const users = getStoredUsers();
    if (users.some(u => u.name === name)) {
      toast({ title: "Signup Failed", description: "User with this name already exists.", variant: "destructive" });
      setLoading(false);
      return false;
    }
    const newUser: StoredUser = { name, pin, role };
    users.push(newUser);
    saveStoredUsers(users);

    const userToSet: SimpleUser = { name: newUser.name, role: newUser.role };
    setCurrentUser(userToSet);
    sessionStorage.setItem(SESSION_STORAGE_USER_KEY, JSON.stringify(userToSet));
    setLoading(false);
    return true;
  }, [toast]);

  const logout = useCallback(() => {
    setCurrentUser(null);
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem(SESSION_STORAGE_USER_KEY);
    }
    // Keep localStorage users, just log out active session
    router.push('/login');
  }, [router]);
  
  const updateCurrentUserName = useCallback(async (newName: string): Promise<boolean> => {
    if (!currentUser) return false;
    setLoading(true);
    const oldName = currentUser.name;
    const users = getStoredUsers();
    const userIndex = users.findIndex(u => u.name === oldName && u.role === currentUser.role);

    if (userIndex === -1) {
      toast({ title: "Update Failed", description: "Current user not found in storage.", variant: "destructive" });
      setLoading(false);
      return false;
    }
    
    // Check if new name already exists (and it's not the current user changing case or something minor)
    if (users.some(u => u.name === newName && u.name !== oldName)) {
      toast({ title: "Update Failed", description: "Another user with this name already exists.", variant: "destructive" });
      setLoading(false);
      return false;
    }

    users[userIndex].name = newName;
    saveStoredUsers(users);

    const updatedUser: SimpleUser = { ...currentUser, name: newName };
    setCurrentUser(updatedUser);
    sessionStorage.setItem(SESSION_STORAGE_USER_KEY, JSON.stringify(updatedUser));
    
    setLoading(false);
    toast({ title: "Profile Updated", description: "Your name has been updated." });
    return true;

  }, [currentUser, toast]);


  const role = currentUser ? currentUser.role : null;

  if (loading && !currentUser && (pathname.startsWith('/admin') || pathname.startsWith('/student') || pathname === '/profile')) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <Loader2 className="h-16 w-16 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{ currentUser, loading, role, login, signup, logout, updateCurrentUserName }}>
      {children}
    </AuthContext.Provider>
  );
}

// Remove the old FirebaseAuthProvider file or its contents if it's no longer needed
// For now, this new provider can be used in its place.
// Ensure to update app/layout.tsx to use CustomAuthProvider.
