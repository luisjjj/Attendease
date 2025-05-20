
"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/providers/custom-auth-provider'; // Changed to custom auth
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function LogoutPage() {
  const router = useRouter();
  const { logout, currentUser } = useAuth(); // Using custom auth
  const { toast } = useToast();

  useEffect(() => {
    // Ensure logout is only called if there's a user, to prevent race conditions or unnecessary calls
    if (currentUser) { 
      logout(); // This method now handles router.push('/login')
      toast({
        title: "Logged Out",
        description: "You have been successfully logged out.",
      });
    } else if (!currentUser) {
      // If already logged out (e.g. direct navigation to /logout or session expired), just redirect
      router.push('/login');
    }
  // currentUser added to dependency array to re-trigger if it changes (e.g. from null to user or vice-versa during load)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser, router, toast]); 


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
