
import type { ReactNode } from 'react';
import { Suspense } from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { AuthGuard } from '@/components/auth/auth-guard';
import { Loader2 } from 'lucide-react';

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={
      <div className="flex flex-1 items-center justify-center min-h-screen">
        <Loader2 className="h-16 w-16 animate-spin text-primary" />
      </div>
    }>
      <AuthGuard requiredRole='admin'>
        <AppShell pageTitle="Admin Dashboard">{children}</AppShell>
      </AuthGuard>
    </Suspense>
  );
}
