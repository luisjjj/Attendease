
'use client';

import { useState, type FormEvent, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { auth, db } from '@/lib/firebase';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { useAuth } from '@/providers/firebase-auth-provider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle, Loader2, LogIn, UserPlus } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import Link from 'next/link';
import { Logo } from '@/components/common/logo';

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, loading: authLoading, role: authRole } = useAuth();

  const [name, setName] = useState(''); // For signup
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);

  const roleParam = searchParams.get('role') || 'student'; // Default to student if not specified
  const redirectPath = searchParams.get('redirect');

  useEffect(() => {
    if (!authLoading && user) {
      // User is already logged in. Determine where to redirect.
      const targetDashboard = authRole === 'admin' ? '/admin/dashboard' : '/student/dashboard';
      router.push(redirectPath || targetDashboard);
    }
  }, [user, authLoading, authRole, router, redirectPath]);


  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setIsLoading(true);
    setError(null);

    const targetRole = (roleParam === 'admin' ? 'admin' : 'student') as 'admin' | 'student';

    try {
      if (isSignUp) {
        if (!name.trim()) {
          setError("Please enter your name.");
          setIsLoading(false);
          return;
        }
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const newUser = userCredential.user;
        await updateProfile(newUser, { displayName: name });

        // Store user role and basic info in Firestore
        const userDocRef = doc(db, "users", newUser.uid);
        await setDoc(userDocRef, {
          uid: newUser.uid,
          email: newUser.email,
          displayName: name,
          role: targetRole, // Use the role from URL param for signup
        });
        
        // After signup, Firebase automatically signs the user in.
        // The useAuth hook will pick up the new user and role,
        // then the useEffect above will redirect.
        // Or, we can redirect explicitly:
        const targetPath = redirectPath || (targetRole === 'admin' ? '/admin/dashboard' : '/student/dashboard');
        router.push(targetPath);

      } else {
        await signInWithEmailAndPassword(auth, email, password);
        // Successful sign-in. Firebase onAuthStateChanged will trigger,
        // and the useAuth hook will update. The useEffect will handle redirection.
        // To be more explicit or if there's a delay:
        // We need to fetch the role post-login to ensure correct dashboard redirection
        // if redirectPath is not set.
        if (auth.currentUser && !redirectPath) {
          const userDocRef = doc(db, "users", auth.currentUser.uid);
          const userDocSnap = await getDoc(userDocRef);
          let loggedInUserRole = targetRole; // Fallback to role from URL if Firestore is slow/fails
          if (userDocSnap.exists()) {
            loggedInUserRole = userDocSnap.data().role as 'admin' | 'student';
          }
          const targetDashboard = loggedInUserRole === 'admin' ? '/admin/dashboard' : '/student/dashboard';
          router.push(targetDashboard);
        } else if (redirectPath) {
           router.push(redirectPath);
        }
        // If user is already being redirected by useEffect, this explicit push might be redundant
        // but ensures navigation if useEffect hasn't fired yet.
      }
    } catch (e: any) {
      let friendlyMessage = "An unexpected error occurred.";
      if (e.code) {
        switch (e.code) {
          case "auth/invalid-email":
            friendlyMessage = "The email address is not valid.";
            break;
          case "auth/user-disabled":
            friendlyMessage = "This user account has been disabled.";
            break;
          case "auth/user-not-found":
            friendlyMessage = "No user found with this email.";
            break;
          case "auth/wrong-password":
            friendlyMessage = "Incorrect password. Please try again.";
            break;
          case "auth/email-already-in-use":
            friendlyMessage = "This email is already registered. Please sign in or use a different email.";
            break;
          case "auth/weak-password":
            friendlyMessage = "The password is too weak. It must be at least 6 characters long.";
            break;
          default:
            friendlyMessage = e.message;
        }
      }
      setError(friendlyMessage);
    } finally {
      setIsLoading(false);
    }
  };

  if (authLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <Loader2 className="h-16 w-16 animate-spin text-primary" />
      </div>
    );
  }
  // If user is logged in and not loading, useEffect will redirect.
  // So, we only render the form if user is null (or if redirection hasn't happened yet).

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
            {isSignUp ? `Sign up for ${roleParam === 'admin' ? 'Admin' : 'Student'} Portal` : `Sign in to your ${roleParam === 'admin' ? 'Admin' : 'Student'} Portal`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {isSignUp && (
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  type="text"
                  placeholder="Your Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  disabled={isLoading}
                />
              </div>
            )}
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
            <Button type="submit" className="w-full" disabled={isLoading || authLoading}>
              {isLoading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : isSignUp ? (
                <UserPlus className="mr-2 h-4 w-4" />
              ) : (
                <LogIn className="mr-2 h-4 w-4" />
              )}
              {isLoading ? 'Processing...' : (isSignUp ? 'Sign Up' : 'Sign In')}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex-col items-center gap-2">
           <Button variant="link" onClick={() => { setIsSignUp(!isSignUp); setError(null); }} disabled={isLoading}>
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
