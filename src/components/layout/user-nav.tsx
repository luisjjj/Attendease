"use client";

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react'; // Added useEffect and useState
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
import { useAuth } from '@/providers/firebase-auth-provider';
import { signOut as firebaseSignOut } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { Loader2, LogOut, UserCircle2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

// WARNING: Setting this to true allows UserNav to render with mock data.
// This is for development/testing when bypassing actual Firebase authentication.
const AUTH_BYPASS_ENABLED = true;

export function UserNav() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [isBypassActive, setIsBypassActive] = useState(false);
  const [bypassedRole, setBypassedRole] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined' && AUTH_BYPASS_ENABLED) {
      const role = sessionStorage.getItem('authBypassedRole');
      setBypassedRole(role);
      if (role) {
        setIsBypassActive(true);
      } else {
        setIsBypassActive(false);
      }
    }
  }, [user]); // Re-check on user change to ensure real auth state overrides bypass

  const handleLogout = async () => {
    if (isBypassActive && typeof window !== 'undefined') {
      sessionStorage.removeItem('authBypassedRole');
      setIsBypassActive(false);
      setBypassedRole(null);
      toast({ title: "Logged Out (Bypass)", description: "Bypass session ended." });
      router.push('/');
      return;
    }

    try {
      await firebaseSignOut(auth);
      toast({ title: "Logged Out", description: "You have been successfully signed out." });
      router.push('/');
    } catch (error) {
      console.error("Logout error:", error);
      toast({ title: "Logout Failed", description: "Could not sign you out. Please try again.", variant: "destructive" });
    }
  };

  const getInitials = (name?: string | null) => {
    if (!name) return <UserCircle2 className="h-5 w-5" />;
    const names = name.split(' ');
    if (names.length === 1 && names[0].length > 0) return names[0].substring(0, 2).toUpperCase();
    if (names.length > 1 && names[0].length > 0 && names[names.length - 1].length > 0) {
       return names[0][0].toUpperCase() + names[names.length - 1][0].toUpperCase();
    }
    return <UserCircle2 className="h-5 w-5" />;
  };

  if (loading && !isBypassActive) { // Show loader if Firebase is loading and not in an active bypass state
    return (
      <Button variant="ghost" className="relative h-10 w-10 rounded-full" disabled>
        <Loader2 className="h-5 w-5 animate-spin" />
      </Button>
    );
  }

  const displayUser = user || (isBypassActive ? {
    displayName: bypassedRole === 'admin' ? 'Bypassed Admin' : 'Bypassed Student',
    email: bypassedRole === 'admin' ? 'admin-bypass@example.com' : 'student-bypass@example.com',
    photoURL: null, // Or a mock avatar
    uid: bypassedRole === 'admin' ? 'mock-admin-uid' : 'mock-student-uid', // Mock UID
  } : null);

  if (!displayUser && !loading) { // If not bypassed and no Firebase user (and not loading)
    return (
      <Button asChild variant="outline">
        <Link href="/login">Login</Link>
      </Button>
    );
  }
  
  const navItemsToDisplay = userNavItems.filter(item => item.href !== '/logout');

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative h-10 w-10 rounded-full">
          <Avatar className="h-10 w-10">
            <AvatarImage src={displayUser?.photoURL || `https://picsum.photos/seed/${displayUser?.uid || 'bypass'}/100/100`} alt={displayUser?.displayName || "User"} data-ai-hint="profile avatar" />
            <AvatarFallback>{getInitials(displayUser?.displayName)}</AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" align="end" forceMount>
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium leading-none">{displayUser?.displayName || "User"}</p>
            <p className="text-xs leading-none text-muted-foreground">
              {displayUser?.email}
            </p>
            {isBypassActive && <p className="text-xs text-accent leading-none">(Bypass Mode)</p>}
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