
'use client';

import { useState, type FormEvent, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { auth, db } from '@/lib/firebase';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { useAuth } from '@/providers/firebase-auth-provider';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle, Loader2, LogIn } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import Link from 'next/link';
import { Logo } from '@/components/common/logo';

// Simple SVG for Google Icon
const GoogleIcon = () => (
  <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
    <path d="M1 1h22v22H1z" fill="none"/>
  </svg>
);


export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, loading: authLoading, role: authRole } = useAuth();

  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const roleParam = searchParams.get('role') || 'student'; 
  const redirectPath = searchParams.get('redirect');

  useEffect(() => {
    if (!authLoading && user) {
      const targetDashboard = authRole === 'admin' ? '/admin/dashboard' : '/student/dashboard';
      router.push(redirectPath || targetDashboard);
    }
  }, [user, authLoading, authRole, router, redirectPath]);

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    setError(null);
    
    // Diagnostic logs
    console.log("Attempting Google Sign-In for Firebase app name:", auth.name);
    if (auth.options && auth.options.authDomain) {
      console.log("Firebase SDK is using authDomain:", auth.options.authDomain);
    } else {
      console.log("authDomain not explicitly set in Firebase app options on client-side SDK.");
    }
    console.log("Current browser origin:", window.location.origin);


    const provider = new GoogleAuthProvider();
    const targetRole = (roleParam === 'admin' ? 'admin' : 'student') as 'admin' | 'student';

    try {
      const result = await signInWithPopup(auth, provider);
      const signedInUser = result.user;

      const userDocRef = doc(db, "users", signedInUser.uid);
      const userDocSnap = await getDoc(userDocRef);

      let finalRole = targetRole;

      if (!userDocSnap.exists()) {
        await setDoc(userDocRef, {
          uid: signedInUser.uid,
          email: signedInUser.email,
          displayName: signedInUser.displayName,
          role: targetRole, 
          photoURL: signedInUser.photoURL,
        });
      } else {
        // User exists, use their existing role from Firestore
        finalRole = userDocSnap.data().role || targetRole; // Fallback to targetRole if Firestore role is null
        // Optionally, update displayName or photoURL if they changed in Google account
        const firestoreData = userDocSnap.data();
        if (firestoreData.displayName !== signedInUser.displayName || firestoreData.photoURL !== signedInUser.photoURL) {
            await setDoc(userDocRef, { 
                displayName: signedInUser.displayName, 
                photoURL: signedInUser.photoURL 
            }, { merge: true });
        }
      }
      
      const targetDashboardPath = finalRole === 'admin' ? '/admin/dashboard' : '/student/dashboard';
      router.push(redirectPath || targetDashboardPath);

    } catch (e: any) {
      let friendlyMessage = "An unexpected error occurred during Google Sign-In.";
      if (e.code) {
        switch (e.code) {
          case "auth/popup-closed-by-user":
            friendlyMessage = "Sign-in cancelled. The Google Sign-In popup was closed.";
            break;
          case "auth/account-exists-with-different-credential":
            friendlyMessage = "An account already exists with the same email address but different sign-in credentials. Sign in using a provider associated with this email address.";
            break;
          case "auth/unauthorized-domain":
            friendlyMessage = `Domain not authorized. Ensure "${window.location.hostname}" is added to the authorized domains in your Firebase project settings. (Firebase error: auth/unauthorized-domain)`;
            break;
          default:
            friendlyMessage = e.message || "Failed to sign in with Google.";
        }
      }
      setError(friendlyMessage);
      console.error("Google Sign-In Error:", e);
    } finally {
      setIsLoading(false);
    }
  };


  if (authLoading && !user) { // Show loader if auth is loading AND there's no user yet
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <Loader2 className="h-16 w-16 animate-spin text-primary" />
      </div>
    );
  }
  
  // If user is already logged in (and auth is not loading), useEffect will handle redirection
  if (user && !authLoading) {
     return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <Loader2 className="h-16 w-16 animate-spin text-primary" />
        <p className="ml-4">Redirecting to dashboard...</p>
      </div>
    );
  }


  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-background to-muted/30 p-4">
      <div className="mb-8">
        <Logo />
      </div>
      <Card className="w-full max-w-md shadow-2xl">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">
            AttendEase Portal
          </CardTitle>
          <CardDescription>
            Sign in to the {roleParam === 'admin' ? 'Admin' : 'Student'} Portal using your Google Account.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Authentication Error</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          <Button 
            onClick={handleGoogleSignIn} 
            className="w-full" 
            disabled={isLoading || authLoading}
            variant="outline"
          >
            {isLoading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <GoogleIcon />
            )}
            {isLoading ? 'Processing...' : 'Sign In with Google'}
          </Button>
        </CardContent>
        <CardFooter className="flex-col items-center gap-2">
          <p className="text-xs text-muted-foreground px-4 text-center">
            By signing in, you agree to our terms and conditions.
          </p>
          <Link href="/" passHref>
            <Button variant="link" size="sm" className="text-xs mt-2" disabled={isLoading}>
              Back to Home
            </Button>
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}
