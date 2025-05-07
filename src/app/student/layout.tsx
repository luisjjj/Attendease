import type { ReactNode } from 'react';
import { AppShell } from '@/components/layout/app-shell';

export default function StudentLayout({ children }: { children: ReactNode }) {
  // The pageTitle will be dynamically set by each page within this layout
  // For now, we can pass a generic one or handle it at page level.
  return <AppShell pageTitle="Student Portal">{children}</AppShell>;
}
