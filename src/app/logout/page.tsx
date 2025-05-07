
"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { signOut } from 'firebase/auth';
import { auth } from '@/lib/firebase'; // Import auth from your Firebase setup
import { AppShell } from '@/components/layout/app-shell';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function LogoutPage() {
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    const performLogout = async () => {
      try {
        await signOut(auth);
        toast({
          title: "Logged Out",
          description: "You have been successfully logged out.",
        });
        // Clear any local user state if necessary (Firebase AuthProvider handles its own state)
      } catch (error) {
        console.error("Error signing out: ", error);
        toast({
          title: "Logout Error",
          description: "Could not log you out. Please try again.",
          variant: "destructive",
        });
      } finally {
        // Redirect to home page after a delay, regardless of success/failure for UX
        // AuthGuard on other pages will handle redirection if still somehow authenticated
        // or if trying to access protected routes.
        setTimeout(() => {
          router.push('/'); 
        }, 1500);
      }
    };

    performLogout();
  }, [router, toast]);

  return (
    // AppShell might not be ideal here if it relies on authenticated user data for its header.
    // For simplicity, we keep it, but a dedicated simple layout might be better.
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
