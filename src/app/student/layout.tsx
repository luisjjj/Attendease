
import type { ReactNode } from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { AuthGuard } from '@/components/auth/auth-guard';

export default function StudentLayout({ children }: { children: ReactNode }) {
  return (
    <AuthGuard requiredRole='student'>
      <AppShell pageTitle="Student Portal">{children}</AppShell>
    </AuthGuard>
  );
}
