'use client';

import type { ReactNode } from 'react';
import { useEffect } from 'react';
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
  const { user, loading: firebaseAuthLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // Determine if the current route/session is effectively bypassed.
  // This check is performed on every render for immediate accuracy.
  let isEffectivelyBypassed = false;
  if (AUTH_BYPASS_ENABLED_GLOBALLY && typeof window !== 'undefined') {
    const bypassedRoleFromStorage = sessionStorage.getItem('authBypassedRole');
    const currentArea = pathname.startsWith('/admin') ? 'admin' : (pathname.startsWith('/student') ? 'student' : null);
    
    if (bypassedRoleFromStorage && currentArea && bypassedRoleFromStorage === currentArea) {
      isEffectivelyBypassed = true;
    } else if (bypassedRoleFromStorage && currentArea && bypassedRoleFromStorage !== currentArea) {
      // User is bypassed for one role but trying to access another role's area.
      // Clear the incorrect bypass to force a proper login for the intended area.
      sessionStorage.removeItem('authBypassedRole');
      // isEffectivelyBypassed remains false, will trigger normal auth flow / redirect below.
    }
  }

  useEffect(() => {
    if (isEffectivelyBypassed) {
      // If current session is validly bypassed for this area, do nothing further.
      // Children will be rendered.
      return;
    }

    // If not effectively bypassed, proceed with Firebase auth checks.
    if (firebaseAuthLoading) {
      // Still waiting for Firebase to determine the actual auth state.
      return;
    }

    if (!user) {
      // No Firebase user and not bypassed, so redirect to login.
      let loginPath = '/login';
      const params = new URLSearchParams();
      
      // Preserve redirect path, but not for root, login, or logout pages.
      if (pathname !== '/' && pathname !== '/login' && pathname !== '/logout') {
        params.set('redirect', pathname + (searchParams.toString() ? `?${searchParams.toString()}` : ''));
      }

      // Set role hint for login page if navigating to a role-specific area.
      if (pathname.startsWith('/admin')) {
        params.set('role', 'admin');
      } else if (pathname.startsWith('/student')) {
         params.set('role', 'student');
      }
      // If trying to access profile page without being logged in (and not bypassed)
      // No specific role param needed here, login can default or user chooses.
      
      loginPath += params.toString() ? `?${params.toString()}` : '';
      router.push(loginPath);
      return;
    }

    // TODO: Implement actual role-based access control if using real Firebase roles & claims
    // if (requiredRole && user && user.claims.role !== requiredRole) { // Assuming user.claims.role exists
    //   router.push('/unauthorized'); // Or some other appropriate page for unauthorized access
    //   return;
    // }

  }, [isEffectivelyBypassed, user, firebaseAuthLoading, router, pathname, searchParams]);


  // Render logic:
  if (isEffectivelyBypassed) {
    return <>{children}</>; // Render children if auth is effectively bypassed for this session/role
  }

  // If not bypassing, show loader while Firebase auth is loading or if there's no user 
  // (and the useEffect for redirection hasn't kicked in yet or is about to).
  if (firebaseAuthLoading || !user) { 
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <Loader2 className="h-16 w-16 animate-spin text-primary" />
      </div>
    );
  }

  // If execution reaches here, it means:
  // - Not effectively bypassed (or bypass conditions weren't met for this route).
  // - Firebase auth is not loading.
  // - Firebase user exists.
  return <>{children}</>; // User is authenticated via Firebase (or other conditions met)
}
