'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/providers/auth-provider';
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { userNavItems } from '@/lib/nav-config';
import { LogOut, UserCircle2 } from 'lucide-react';
import { Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export function UserNav() {
  const { currentUser, loading: authLoading, logout } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const handleLogout = async () => {
    await logout();
    toast({ title: "Logged Out", description: "You have been successfully signed out." });
    router.push('/login');
  };

  const getInitials = (name?: string | null) => {
    if (!name) return <UserCircle2 className="h-5 w-5" />;
    const names = name.split(' ');
    if (names.length === 1 && names[0]) return names[0].substring(0, 2).toUpperCase();
    if (names.length > 1 && names[0] && names[names.length - 1]) {
      return names[0][0].toUpperCase() + names[names.length - 1][0].toUpperCase();
    }
    return <UserCircle2 className="h-5 w-5" />;
  };

  if (authLoading) {
    return (
      <Button variant="ghost" className="relative h-10 w-10 rounded-full" disabled>
        <Loader2 className="h-5 w-5 animate-spin" />
      </Button>
    );
  }

  if (!currentUser) {
    return (
      <Button asChild variant="outline">
        <Link href="/login">Login</Link>
      </Button>
    );
  }

  const displayName = currentUser.name || "User";

  const navItemsToDisplay = userNavItems.filter(item => item.href !== '/logout');

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative h-10 w-10 rounded-full bg-slate-100/80 dark:bg-slate-800/80 hover:bg-slate-200/80 dark:hover:bg-slate-700/80 transition-colors duration-200 border-slate-200/30 dark:border-slate-700/30">
          <Avatar className="h-10 w-10">
            <AvatarImage src={`https://placehold.co/100x100.png?text=${getInitials(displayName)}`} alt={displayName} />
            <AvatarFallback className="bg-slate-200 dark:bg-slate-700">
              {getInitials(displayName)}
            </AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-64 border-slate-200/50 dark:border-slate-700/50" align="end">
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-1.5">
            <p className="text-sm font-medium text-slate-900 dark:text-slate-100 leading-tight">{displayName}</p>
            {currentUser.role && (
              <p className="text-xs text-slate-500 leading-none font-medium mt-0.5">
                {currentUser.role.charAt(0).toUpperCase() + currentUser.role.slice(1)} Account
              </p>
            )}
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          {navItemsToDisplay.map((item) => (
            <DropdownMenuItem key={item.href} asChild>
              <Link href={item.href} className="flex items-center transition-colors duration-150">
                {item.icon && <item.icon className="mr-2.5 h-4 w-4" />}
                <span>{item.title}</span>
              </Link>
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleLogout} className="cursor-pointer text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 transition-colors duration-150">
          <LogOut className="mr-2 h-4 w-4" />
          <span>Log out</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}