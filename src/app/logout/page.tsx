"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { AppShell } from '@/components/layout/app-shell'; // Using AppShell for consistent header
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';

export default function LogoutPage() {
  const router = useRouter();

  useEffect(() => {
    // Simulate logout process
    console.log("User logging out...");
    // Clear user session, tokens, etc.
    // For now, just redirect to home page after a delay
    const timer = setTimeout(() => {
      router.push('/');
    }, 2000);

    return () => clearTimeout(timer);
  }, [router]);

  return (
    <AppShell pageTitle="Logging Out">
      <div className="flex items-center justify-center min-h-[calc(100vh-10rem)]"> {/* Adjust height as needed */}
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
    </AppShell>
  );
}
