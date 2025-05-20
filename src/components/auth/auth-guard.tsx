
'use client';

import type { ReactNode } from 'react';
import { useEffect, useState } from 'react';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { useAuth } from '@/providers/firebase-auth-provider';
import { Loader2 } from 'lucide-react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';

interface AuthGuardProps {
  children: ReactNode;
  requiredRole?: 'student' | 'admin'; 
}

export function AuthGuard({ children, requiredRole }: AuthGuardProps) {
  const { user, loading: firebaseAuthLoading, role: authContextRole } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (firebaseAuthLoading) {
      return; // Wait for Firebase auth state to load
    }

    if (!user) {
      // No Firebase user, redirect to login.
      let loginPath = '/login';
      const params = new URLSearchParams();
      
      if (pathname !== '/' && pathname !== '/login' && pathname !== '/logout') {
        params.set('redirect', pathname + (searchParams.toString() ? `?${searchParams.toString()}` : ''));
      }

      // Set role hint for login page if navigating to a role-specific area.
      const intendedRole = pathname.startsWith('/admin') ? 'admin' : (pathname.startsWith('/student') ? 'student' : null);
      if (intendedRole) {
        params.set('role', intendedRole);
      }
      
      loginPath += params.toString() ? `?${params.toString()}` : '';
      router.push(loginPath);
      return;
    }

    // User is logged in, now check role if requiredRole is specified
    if (requiredRole && authContextRole && authContextRole !== requiredRole) {
      // User is logged in, but their role doesn't match the required role for this route.
      // Redirect to their own dashboard or a generic unauthorized page.
      const userDashboard = authContextRole === 'admin' ? '/admin/dashboard' : '/student/dashboard';
      toast({
          title: "Access Denied",
          description: `You do not have permission to access this ${requiredRole} page.`,
          variant: "destructive",
      });
      router.push(userDashboard); 
      return;
    }

  }, [user, firebaseAuthLoading, authContextRole, router, pathname, searchParams, requiredRole]);


  if (firebaseAuthLoading) { 
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <Loader2 className="h-16 w-16 animate-spin text-primary" />
      </div>
    );
  }
  
  if (!user && !firebaseAuthLoading) {
    // This case should ideally be handled by the redirect in useEffect,
    // but as a fallback, show loader or null while redirecting.
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <Loader2 className="h-16 w-16 animate-spin text-primary" />
      </div>
    );
  }
  
  // If requiredRole is set, and user is loaded, and role is loaded, but doesn't match
  if (requiredRole && user && authContextRole && authContextRole !== requiredRole) {
      // User's role does not match. Redirect has been initiated by useEffect.
      // Show loader while redirecting.
      return (
        <div className="flex h-screen w-full items-center justify-center bg-background">
          <Loader2 className="h-16 w-16 animate-spin text-primary" />
        </div>
      );
  }


  // If user exists and (no requiredRole OR role matches OR role is still loading but user is present)
  return <>{children}</>;
}

// Helper for toast - consider moving to a shared utility or hook if used elsewhere
import { toast } from '@/hooks/use-toast';
