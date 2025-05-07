import type { ReactNode } from 'react';
import { AppShell } from '@/components/layout/app-shell';

export default function AdminLayout({ children }: { children: ReactNode }) {
  // The pageTitle will be dynamically set by each page within this layout
  return <AppShell pageTitle="Admin Dashboard">{children}</AppShell>;
}
