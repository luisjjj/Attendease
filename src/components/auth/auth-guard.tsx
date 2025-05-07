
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

export function AuthGuard({ children /*, requiredRole */ }: AuthGuardProps) {
  const { user, loading /*, role: userRole */ } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (loading) return;

    if (!user) {
      let loginPath = '/login';
      const params = new URLSearchParams();
      
      if (pathname !== '/' && pathname !== '/login') {
        params.set('redirect', pathname + (searchParams.toString() ? `?${searchParams.toString()}` : ''));
      }

      // Infer role from pathname for redirect to login if not specified
      if (pathname.startsWith('/admin')) {
        params.set('role', 'admin');
      } else if (pathname.startsWith('/student')) {
         params.set('role', 'student');
      }
      
      loginPath += `?${params.toString()}`;
      router.push(loginPath);
      return;
    }

    // TODO: Implement role-based access control
    // if (requiredRole && userRole !== requiredRole) {
    //   router.push('/unauthorized'); // Or some other appropriate page
    //   return;
    // }

  }, [user, loading, router, pathname, searchParams /*, requiredRole, userRole */]);

  if (loading || !user /* || (requiredRole && userRole !== requiredRole) */) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <Loader2 className="h-16 w-16 animate-spin text-primary" />
      </div>
    );
  }

  return <>{children}</>;
}
