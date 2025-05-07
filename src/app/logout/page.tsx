"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { signOut } from 'firebase/auth';
import { auth } from '@/lib/firebase'; 
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

// Corresponds to the flag in LoginPage and AuthGuard
const AUTH_BYPASS_ENABLED = true; 

export default function LogoutPage() {
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    const performLogout = async () => {
      try {
        if (AUTH_BYPASS_ENABLED && typeof window !== 'undefined') {
          const bypassedRole = sessionStorage.getItem('authBypassedRole');
          if (bypassedRole) {
            sessionStorage.removeItem('authBypassedRole');
            toast({
              title: "Logged Out (Bypass)",
              description: `Bypass session for ${bypassedRole} ended.`,
            });
            // Proceed to Firebase sign out if there's a chance a real session exists
            // or simply redirect if only bypass was active.
          }
        }
        
        // Attempt Firebase sign out regardless, in case a real session exists.
        // It's safe to call signOut even if no user is signed in.
        await signOut(auth);
        toast({
          title: "Logged Out",
          description: "You have been successfully logged out.",
        });

      } catch (error) {
        console.error("Error signing out: ", error);
        toast({
          title: "Logout Error",
          description: "Could not log you out. Please try again.",
          variant: "destructive",
        });
      } finally {
        setTimeout(() => {
          router.push('/'); 
        }, 1500);
      }
    };

    performLogout();
  }, [router, toast]);

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-background to-muted/30">
        <Card className="w-full max-w-md text-center shadow-xl">
          <CardHeader>
            <CardTitle className="text-2xl">Logging Out</CardTitle>
            <CardDescription>Please wait while we securely log you out of AttendEase.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex justify-center items-center my-8">
              <Loader2 className="h-16 w-16 animate-spin text-primary" />
            </div>
            <p className="text-muted-foreground">You will be redirected shortly...</p>
          </CardContent>
        </Card>
      </div>
  );
}