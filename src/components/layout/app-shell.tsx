import type { ReactNode } from 'react';
import { SidebarProvider } from '@/components/ui/sidebar';
import { MainSidebar } from './main-sidebar';
import { UserNav } from './user-nav';
import { Logo } from '../common/logo';
import { SidebarTrigger } from '@/components/ui/sidebar';

interface AppShellProps {
  children: ReactNode;
  pageTitle: string;
}

export function AppShell({ children, pageTitle }: AppShellProps) {
  return (
    <SidebarProvider defaultOpen={true}>
      <div className="flex min-h-screen">
        <MainSidebar />
        <div className="flex flex-1 flex-col">
          <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-gray-200/30 bg-white/60 backdrop-blur-md dark:bg-gray-900/60 dark:border-gray-700/30 shadow-sm">
            <div className="flex items-center gap-4">
              <div className="md:hidden">
                <SidebarTrigger />
              </div>
              <h1 className="text-lg font-semibold tracking-tight text-gray-900 dark:text-gray-100">
                {pageTitle}
              </h1>
            </div>
            <UserNav />
          </header>
          <main className="flex-1 p-4 md:p-6 lg:p-8 overflow-auto">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}