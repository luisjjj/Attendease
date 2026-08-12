'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { NavItem } from '@/types';
import { cn } from '@/lib/utils';
import {
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarTrigger,
} from '@/components/ui/sidebar';
import { Logo } from '@/components/common/logo';
import { getNavItems } from '@/lib/nav-config';
import { Button } from '@/components/ui/button';
import { Settings, LogOut } from 'lucide-react';

export function MainSidebar() {
  const pathname = usePathname();
  const navItems = getNavItems(pathname);

  return (
    <Sidebar collapsible="icon" className="border-r border-slate-200/30 bg-slate-50/95 dark:bg-slate-900/95">
      <SidebarHeader className="p-4 flex items-center justify-between">
        <Logo />
        <div className="md:hidden">
          <SidebarTrigger />
        </div>
      </SidebarHeader>
      <SidebarContent className="flex-grow p-2">
        <SidebarMenu>
          {navItems.map((item) => (
            <SidebarMenuItem key={item.href}>
              <SidebarMenuButton
                asChild
                isActive={pathname.startsWith(item.href)}
                tooltip={item.title}
                className={cn(
                  'justify-start transition-colors duration-150',
                  pathname.startsWith(item.href)
                    ? 'bg-accent-500/10 text-accent-600 dark:bg-accent-500/20'
                    : 'hover:bg-accent-500/10 hover:text-accent-600 dark:hover:bg-accent-500/20 dark:hover:text-accent-400'
                )}
              >
                <Link href={item.href}>
                  {item.icon && <item.icon className="h-5 w-5" />}
                  <span className="ml-3">{item.title}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter className="p-2 border-t border-slate-200/30 dark:border-slate-700/30">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              tooltip="Settings"
              className="justify-start transition-colors duration-150 hover:bg-accent-500/10 hover:text-accent-600 dark:hover:bg-accent-500/20"
            >
              <Link href="/profile">
                <Settings className="h-5 w-5" />
                <span className="ml-3">Settings</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              tooltip="Logout"
              className="justify-start transition-colors duration-150 hover:bg-accent-500/10 hover:text-accent-600 dark:hover:bg-accent-500/20"
            >
              <Link href="/logout">
                <LogOut className="h-5 w-5" />
                <span className="ml-3">Logout</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}