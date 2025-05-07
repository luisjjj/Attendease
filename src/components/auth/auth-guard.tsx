'use client';

import type { ReactNode } from 'react';
import { useEffect, useState } from 'react'; // Added useState for client-side check
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { useAuth } from '@/providers/firebase-auth-provider';
import { Loader2 } from 'lucide-react';

interface AuthGuardProps {
  children: ReactNode;
  // requiredRole?: 'student' | 'admin'; // For future role checking
}

// WARNING: Setting this to true bypasses all Firebase authentication checks.
// This is highly insecure and should ONLY be used for specific development/testing.
const AUTH_BYPASS_ENABLED_GLOBALLY = true; 

export function AuthGuard({ children /*, requiredRole */ }: AuthGuardProps) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isBypassed, setIsBypassed] = useState(false);

  useEffect(() => {
    // sessionStorage is only available on the client
    if (typeof window !== 'undefined' && AUTH_BYPASS_ENABLED_GLOBALLY) {
      const bypassedRole = sessionStorage.getItem('authBypassedRole');
      const currentArea = pathname.startsWith('/admin') ? 'admin' : (pathname.startsWith('/student') ? 'student' : null);
      if (bypassedRole && bypassedRole === currentArea) {
        setIsBypassed(true);
        return; // Allow access if bypass conditions are met for the current area
      } else if (bypassedRole && currentArea && bypassedRole !== currentArea) {
        // Logged in (bypassed) as wrong role, clear bypass and force re-login
        sessionStorage.removeItem('authBypassedRole');
      }
    }
    setIsBypassed(false); // Default to not bypassed if conditions aren't met
  }, [pathname]);


  useEffect(() => {
    if (AUTH_BYPASS_ENABLED_GLOBALLY && isBypassed) {
      // If globally bypassing and current session is marked as bypassed for this role, allow access
      return;
    }

    if (loading) return; // Wait for Firebase auth state to load

    if (!user) { // If not bypassing and no Firebase user, redirect to login
      let loginPath = '/login';
      const params = new URLSearchParams();
      
      if (pathname !== '/' && pathname !== '/login') {
        params.set('redirect', pathname + (searchParams.toString() ? `?${searchParams.toString()}` : ''));
      }

      if (pathname.startsWith('/admin')) {
        params.set('role', 'admin');
      } else if (pathname.startsWith('/student')) {
         params.set('role', 'student');
      }
      // If trying to access profile page without being logged in (and not bypassed)
      else if (pathname === '/profile') {
         // Heuristic: try to guess role or default to student. Or could show generic login.
         // For simplicity, let's not set a role, login page can handle it.
      }
      
      loginPath += params.toString() ? `?${params.toString()}` : '';
      router.push(loginPath);
      return;
    }

    // TODO: Implement role-based access control if using real Firebase roles
    // if (requiredRole && userRole !== requiredRole) {
    //   router.push('/unauthorized'); 
    //   return;
    // }

  }, [user, loading, router, pathname, searchParams, isBypassed]);

  if (AUTH_BYPASS_ENABLED_GLOBALLY && isBypassed) {
    return <>{children}</>; // Render children if auth is bypassed for this session/role
  }

  if (loading || !user) { // If not bypassing, show loader until auth state is resolved or if no user
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <Loader2 className="h-16 w-16 animate-spin text-primary" />
      </div>
    );
  }

  return <>{children}</>; // User is authenticated via Firebase
}