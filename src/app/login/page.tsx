'use client';

import { useState, type FormEvent } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
// Firebase auth imports are removed as we are bypassing actual authentication
// import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
// import { auth } from '@/lib/firebase';
// import { useAuth } from '@/providers/firebase-auth-provider'; // useAuth might still be used if other parts of the page rely on it
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle, Loader2, LogIn, UserPlus } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import Link from 'next/link';
import { Logo } from '@/components/common/logo';

// Flag to enable auth bypass. In a real scenario, this might be an environment variable.
const AUTH_BYPASS_ENABLED = true; 

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  // const { user, loading: authLoading } = useAuth(); // Not strictly needed if we always bypass from here

  const [email, setEmail] = useState(''); // Kept for UI, not used for auth
  const [password, setPassword] = useState(''); // Kept for UI, not used for auth
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false); // UI toggle for sign-in/sign-up form appearance

  const role = searchParams.get('role') || 'student'; // Default to student
  const redirectPath = searchParams.get('redirect');

  // useEffect for redirecting already logged-in users is removed as we are bypassing.
  // AuthGuard will handle redirection if user somehow lands here while "logged in" (bypassed or real).

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setIsLoading(true);
    setError(null);

    if (AUTH_BYPASS_ENABLED) {
      // Simulate a successful login attempt and navigate
      // Store a flag to indicate authentication is bypassed for AuthGuard
      if (typeof window !== 'undefined') {
        sessionStorage.setItem('authBypassedRole', role);
      }
      const targetPath = redirectPath || (role === 'admin' ? '/admin/dashboard' : '/student/dashboard');
      router.push(targetPath);
      // No need to setIsLoading(false) as navigation will occur.
      return;
    }

    // Original Firebase authentication logic (currently disabled by AUTH_BYPASS_ENABLED check)
    // try {
    //   if (isSignUp) {
    //     await createUserWithEmailAndPassword(auth, email, password);
    //   } else {
    //     await signInWithEmailAndPassword(auth, email, password);
    //   }
    //   const targetPath = redirectPath || (role === 'admin' ? '/admin/dashboard' : '/student/dashboard');
    //   router.push(targetPath);
    // } catch (e: any) {
    //   setError(e.message || 'An unexpected error occurred.');
    // } finally {
    //   setIsLoading(false);
    // }
  };

  // Initial loading screen (e.g. if useAuth() was still performing initial check)
  // Can be simplified if useAuth() is fully removed from this page's direct logic.
  // For now, assume it might be needed for other page elements.
  // if (authLoading && !AUTH_BYPASS_ENABLED) { 
  //   return (
  //     <div className="flex h-screen w-full items-center justify-center bg-background">
  //       <Loader2 className="h-16 w-16 animate-spin text-primary" />
  //     </div>
  //   );
  // }


  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-background to-muted/30 p-4">
      <div className="mb-8">
        <Logo />
      </div>
      <Card className="w-full max-w-md shadow-2xl">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">
            {isSignUp ? 'Create Account' : 'Welcome Back!'}
          </CardTitle>
          <CardDescription>
            {isSignUp ? `Sign up for ${role === 'admin' ? 'Admin' : 'Student'} Portal` : `Sign in to your ${role === 'admin' ? 'Admin' : 'Student'} Portal`}
            {AUTH_BYPASS_ENABLED && " (Auth Bypassed)"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={isLoading}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={isLoading}
              />
            </div>
            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Authentication Error</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : isSignUp ? (
                <UserPlus className="mr-2 h-4 w-4" />
              ) : (
                <LogIn className="mr-2 h-4 w-4" />
              )}
              {isLoading ? 'Processing...' : (isSignUp ? 'Sign Up' : (AUTH_BYPASS_ENABLED ? `Go to ${role} Dashboard` : 'Sign In'))}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex-col items-center gap-2">
           <Button variant="link" onClick={() => setIsSignUp(!isSignUp)} disabled={isLoading}>
            {isSignUp ? 'Already have an account? Sign In' : "Don't have an account? Sign Up"}
          </Button>
          <Link href="/" passHref>
            <Button variant="outline" size="sm" className="text-xs" disabled={isLoading}>
              Back to Home
            </Button>
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}