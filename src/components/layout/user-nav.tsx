
"use client";

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/providers/firebase-auth-provider';
import { signOut as firebaseSignOut } from 'firebase/auth';
import { auth } from '@/lib/firebase';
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
import { Loader2, LogOut, UserCircle2, Smartphone } from 'lucide-react'; // Added Smartphone
import { useToast } from '@/hooks/use-toast';

export function UserNav() {
  const { user, loading: authLoading, userProfile, role } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const handleLogout = async () => {
    try {
      await firebaseSignOut(auth);
      // Clear reCAPTCHA verifier if it exists, to prevent issues on next login attempt
      if (window.recaptchaVerifier && typeof window.recaptchaVerifier.clear === 'function') {
        try {
            window.recaptchaVerifier.clear();
        } catch(e) {
            console.warn("Could not clear reCAPTCHA on logout:", e);
        }
      }
      window.confirmationResult = undefined; // Clear confirmation result

      toast({ title: "Logged Out", description: "You have been successfully signed out." });
      router.push('/login'); 
    } catch (error) {
      console.error("Logout error:", error);
      toast({ title: "Logout Failed", description: "Could not sign you out. Please try again.", variant: "destructive" });
    }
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

  if (!user) { 
    return (
      <Button asChild variant="outline">
        <Link href="/login">Login</Link>
      </Button>
    );
  }
  
  const displayName = userProfile?.displayName || user.displayName || "User";
  const displayEmail = userProfile?.email || user.email;
  const displayPhoneNumber = userProfile?.phoneNumber || user.phoneNumber;

  const navItemsToDisplay = userNavItems.filter(item => item.href !== '/logout');

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative h-10 w-10 rounded-full">
          <Avatar className="h-10 w-10">
            <AvatarImage src={userProfile?.photoURL || user.photoURL || `https://picsum.photos/seed/${user.uid}/100/100`} alt={displayName} data-ai-hint="profile avatar" />
            <AvatarFallback>{getInitials(displayName)}</AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-64" align="end" forceMount> {/* Increased width slightly */}
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium leading-none">{displayName}</p>
            {displayPhoneNumber && (
              <div className="flex items-center text-xs leading-none text-muted-foreground">
                <Smartphone className="mr-1.5 h-3.5 w-3.5" /> 
                {displayPhoneNumber}
              </div>
            )}
            {displayEmail && (
              <p className="text-xs leading-none text-muted-foreground">
                {displayEmail}
              </p>
            )}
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
