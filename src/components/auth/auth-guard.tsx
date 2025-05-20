
'use client';

import type { ReactNode } from 'react';
import { useEffect } from 'react';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import { useAuth } from '@/providers/custom-auth-provider'; // Changed to custom auth provider
import { Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface AuthGuardProps {
  children: ReactNode;
  requiredRole?: 'student' | 'admin'; 
}

export function AuthGuard({ children, requiredRole }: AuthGuardProps) {
  const { currentUser, loading: authLoading, role: authContextRole } = useAuth(); // Using custom auth
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { toast } = useToast();

  useEffect(() => {
    if (authLoading) {
      return; // Wait for custom auth state to load
    }

    if (!currentUser) {
      // No active user session, redirect to login.
      let loginPath = '/login';
      const params = new URLSearchParams();
      
      if (pathname !== '/' && pathname !== '/login' && pathname !== '/logout') {
        params.set('redirect', pathname + (searchParams.toString() ? `?${searchParams.toString()}` : ''));
      }

      const intendedRole = pathname.startsWith('/admin') ? 'admin' : (pathname.startsWith('/student') ? 'student' : null);
      if (intendedRole) {
        params.set('role', intendedRole);
      } else if (requiredRole) {
        params.set('role', requiredRole);
      }
      
      loginPath += params.toString() ? `?${params.toString()}` : '';
      router.push(loginPath);
      return;
    }

    // User is logged in (currentUser exists), now check role if requiredRole is specified
    if (requiredRole && authContextRole && authContextRole !== requiredRole) {
      const userDashboard = authContextRole === 'admin' ? '/admin/dashboard' : '/student/dashboard';
      toast({
          title: "Access Denied",
          description: `You do not have permission to access this ${requiredRole} page. Redirecting to your dashboard.`,
          variant: "destructive",
      });
      router.push(userDashboard); 
      return;
    }

  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser, authLoading, authContextRole, router, pathname, requiredRole]); // searchParams removed as it can cause loops if not memoized

  if (authLoading) { 
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <Loader2 className="h-16 w-16 animate-spin text-primary" />
      </div>
    );
  }
  
  // If there's no current user and auth is not loading, redirect is handled by useEffect
  // but as a fallback, show loader. This state should be brief.
  if (!currentUser && !authLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <Loader2 className="h-16 w-16 animate-spin text-primary" />
      </div>
    );
  }
  
  // If role mismatch, redirect is handled by useEffect. Show loader.
  if (requiredRole && currentUser && authContextRole && authContextRole !== requiredRole) {
      return (
        <div className="flex h-screen w-full items-center justify-center bg-background">
          <Loader2 className="h-16 w-16 animate-spin text-primary" />
        </div>
      );
  }

  return <>{children}</>;
}
