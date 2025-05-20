
"use client";

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/providers/custom-auth-provider'; // Changed to custom auth
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { userNavItems } from '@/lib/nav-config';
import { Loader2, LogOut, UserCircle2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export function UserNav() {
  const { currentUser, loading: authLoading, role, logout } = useAuth(); // Using custom auth
  const router = useRouter();
  const { toast } = useToast();

  const handleLogout = () => {
    logout(); // Custom logout
    toast({ title: "Logged Out", description: "You have been successfully signed out." });
    // Router push is handled within the logout method of the provider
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
  // For PIN auth, email and phone number are not primary, so we might not display them here.
  // Or they could be added to SimpleUser if needed. For now, keeping it minimal.

  const navItemsToDisplay = userNavItems.filter(item => item.href !== '/logout');

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative h-10 w-10 rounded-full">
          <Avatar className="h-10 w-10">
            {/* Using a placeholder image based on name for PIN auth */}
            <AvatarImage src={`https://placehold.co/100x100.png?text=${getInitials(displayName)}`} alt={displayName} data-ai-hint="profile avatar" />
            <AvatarFallback>{getInitials(displayName)}</AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-64" align="end" forceMount>
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium leading-none">{displayName}</p>
            {role && (
                 <p className="text-xs text-accent/80 leading-none font-semibold mt-0.5">
                    {role.charAt(0).toUpperCase() + role.slice(1)} Account
                </p>
            )}
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          {navItemsToDisplay.map((item) => (
            <DropdownMenuItem key={item.href} asChild>
              <Link href={item.href} className="flex items-center">
                {item.icon && <item.icon className="mr-2 h-4 w-4" />}
                <span>{item.title}</span>
              </Link>
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleLogout} className="cursor-pointer">
          <LogOut className="mr-2 h-4 w-4" />
          <span>Log out</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
