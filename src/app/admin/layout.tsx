
import type { ReactNode } from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { AuthGuard } from '@/components/auth/auth-guard';

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <AuthGuard requiredRole='admin'>
      <AppShell pageTitle="Admin Dashboard">{children}</AppShell>
    </AuthGuard>
  );
}
