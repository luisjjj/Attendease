'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/providers/auth-provider';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, ArrowRight } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function LogoutPage() {
  const router = useRouter();
  const { logout, currentUser } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    if (currentUser) {
      logout();
      toast({
        title: "Logged Out",
        description: "You have been successfully signed out.",
      });
      router.push('/login');
    } else {
      router.push('/login');
    }
  }, [currentUser, router, logout, toast]);

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 p-4">
      <Card className="w-full max-w-md border-slate-200/60 dark:border-slate-700/50 bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-2xl shadow-2xl">
        <CardHeader className="text-center space-y-3">
          <div className="inline-flex h-14 w-14 rounded-2xl bg-gradient-to-br from-pink-500 to-rose-600 flex items-center justify-center text-white shadow-lg shadow-pink-500/30">
            <Loader2 className="h-7 w-7 animate-spin" />
          </div>
          <CardTitle className="text-2xl font-bold text-slate-900 dark:text-slate-50">Logging Out</CardTitle>
          <CardDescription>Securely signing you out of AttendEase. This will redirect shortly.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-4 text-slate-500 dark:text-slate-300">
            <Loader2 className="h-5 w-5 animate-spin mr-2" />
            <span className="text-sm font-medium">Preparing your session...</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}