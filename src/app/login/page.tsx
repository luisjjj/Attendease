
'use client';

import { useState, type FormEvent, useEffect, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { RecaptchaVerifier, signInWithPhoneNumber, type ConfirmationResult } from 'firebase/auth';
import { auth, db } from '@/lib/firebase';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { useAuth } from '@/providers/firebase-auth-provider';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle, Loader2, Smartphone, KeyRound, User } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import Link from 'next/link';
import { Logo } from '@/components/common/logo';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

declare global {
  interface Window {
    recaptchaVerifier?: RecaptchaVerifier;
    confirmationResult?: ConfirmationResult;
  }
}

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, loading: authLoading, role: authRole } = useAuth();

  const [fullName, setFullName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const recaptchaContainerRef = useRef<HTMLDivElement>(null);

  const roleParam = searchParams.get('role') || 'student';
  const redirectPath = searchParams.get('redirect');

  useEffect(() => {
    if (!authLoading && user) {
      const targetDashboard = authRole === 'admin' ? '/admin/dashboard' : '/student/dashboard';
      router.push(redirectPath || targetDashboard);
    }
  }, [user, authLoading, authRole, router, redirectPath]);

  const setupRecaptcha = () => {
    if (!recaptchaContainerRef.current) {
        console.error("reCAPTCHA container not found");
        setError("Could not initialize reCAPTCHA. Please refresh.");
        return null;
    }
    // Clear any previous verifier
    if (window.recaptchaVerifier && typeof window.recaptchaVerifier.clear === 'function') {
        try {
            window.recaptchaVerifier.clear();
        } catch (e) {
            console.warn("Error clearing existing reCAPTCHA verifier:", e);
        }
    }
    
    try {
        const verifier = new RecaptchaVerifier(auth, recaptchaContainerRef.current, {
            'size': 'invisible',
            'callback': (response: any) => {
                // reCAPTCHA solved, allow signInWithPhoneNumber.
                console.log("reCAPTCHA solved:", response);
            },
            'expired-callback': () => {
                // Response expired. Ask user to solve reCAPTCHA again.
                setError("reCAPTCHA verification expired. Please try sending OTP again.");
                setIsLoading(false);
            }
        });
        window.recaptchaVerifier = verifier;
        return verifier;
    } catch (e: any) {
        console.error("Error setting up RecaptchaVerifier:", e);
        setError(`Failed to initialize reCAPTCHA: ${e.message}. Ensure your domain is authorized for reCAPTCHA in Firebase console.`);
        return null;
    }
  };

  const handleSendOtp = async (e: FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    if (!/^\+[1-9]\d{1,14}$/.test(phoneNumber)) {
        setError("Invalid phone number format. Please use E.164 format (e.g., +12223334444).");
        setIsLoading(false);
        return;
    }
    if (!fullName.trim() && !otpSent) { // Only require full name if we are in the initial "send OTP" phase for potential signup
        setError("Please enter your full name.");
        setIsLoading(false);
        return;
    }

    const appVerifier = setupRecaptcha();
    if (!appVerifier) {
        setIsLoading(false);
        return; 
    }

    try {
      const confirmation = await signInWithPhoneNumber(auth, phoneNumber, appVerifier);
      window.confirmationResult = confirmation;
      setOtpSent(true);
      toast({ title: "OTP Sent", description: `An OTP has been sent to ${phoneNumber}.` });
    } catch (e: any) {
      console.error("Error sending OTP:", e);
      let friendlyMessage = "Failed to send OTP. Please try again.";
      if (e.code === 'auth/invalid-phone-number') {
        friendlyMessage = "The phone number format is invalid.";
      } else if (e.code === 'auth/too-many-requests') {
        friendlyMessage = "Too many requests. Please try again later.";
      } else if (e.code === 'auth/captcha-check-failed') {
        friendlyMessage = "reCAPTCHA verification failed. Please ensure it's configured correctly and try again.";
      }
      setError(friendlyMessage + ` (Error: ${e.code})`);
      // Ensure reCAPTCHA is rendered again if it failed or appVerifier became invalid
      if (window.recaptchaVerifier) {
          window.recaptchaVerifier.render().catch(renderErr => console.error("Error re-rendering reCAPTCHA", renderErr));
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async (e: FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    if (!window.confirmationResult) {
      setError("OTP confirmation not available. Please request OTP first.");
      setIsLoading(false);
      return;
    }
    if (otp.length !== 6 || !/^\d{6}$/.test(otp)) {
        setError("Invalid OTP. Please enter the 6-digit code.");
        setIsLoading(false);
        return;
    }

    try {
      const result = await window.confirmationResult.confirm(otp);
      const signedInUser = result.user;
      
      const userDocRef = doc(db, "users", signedInUser.uid);
      const userDocSnap = await getDoc(userDocRef);
      const targetRole = (roleParam === 'admin' ? 'admin' : 'student') as 'admin' | 'student';

      let userProfileData: any;

      if (!userDocSnap.exists()) { // New user
        userProfileData = {
          uid: signedInUser.uid,
          email: signedInUser.email, // Might be null with phone auth
          displayName: fullName.trim() || signedInUser.displayName, // Use provided name
          role: targetRole,
          photoURL: signedInUser.photoURL,
          phoneNumber: signedInUser.phoneNumber,
        };
        await setDoc(userDocRef, userProfileData);
        if (fullName.trim() && signedInUser.displayName !== fullName.trim()) {
            await auth.currentUser?.updateProfile({ displayName: fullName.trim() });
        }
      } else { // Existing user
        userProfileData = userDocSnap.data();
        const updates: any = {};
        if (fullName.trim() && userProfileData.displayName !== fullName.trim()) {
            updates.displayName = fullName.trim();
            if (auth.currentUser?.displayName !== fullName.trim()) {
                 await auth.currentUser?.updateProfile({ displayName: fullName.trim() });
            }
        }
         // Ensure role from Firestore is respected, or updated if it was different from targetRole on first login
        if (userProfileData.role !== targetRole && !userProfileData.role) { // Only update role if not set or different from intended initial role.
            updates.role = targetRole;
        } else {
            // If role exists, use it, don't let URL override it on subsequent logins
             userProfileData.role = userProfileData.role || targetRole;
        }


        if (Object.keys(updates).length > 0) {
            await setDoc(userDocRef, updates, { merge: true });
            userProfileData = {...userProfileData, ...updates};
        }
      }
      
      toast({ title: "Login Successful", description: "You have been successfully logged in." });
      const finalRoleForRedirect = userProfileData.role || targetRole;
      const targetDashboardPath = finalRoleForRedirect === 'admin' ? '/admin/dashboard' : '/student/dashboard';
      router.push(redirectPath || targetDashboardPath);

    } catch (e: any) {
      console.error("Error verifying OTP:", e);
      let friendlyMessage = "Failed to verify OTP. Please try again.";
      if (e.code === 'auth/invalid-verification-code') {
        friendlyMessage = "Invalid OTP. Please check the code and try again.";
      } else if (e.code === 'auth/code-expired') {
        friendlyMessage = "The OTP has expired. Please request a new one.";
      }
      setError(friendlyMessage + ` (Error: ${e.code})`);
    } finally {
      setIsLoading(false);
    }
  };

  if (authLoading && !user) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <Loader2 className="h-16 w-16 animate-spin text-primary" />
      </div>
    );
  }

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
            Sign in to the {roleParam === 'admin' ? 'Admin' : 'Student'} Portal using your Phone Number.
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

          {!otpSent ? (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div>
                <Label htmlFor="fullName" className="flex items-center"><User className="mr-2 h-4 w-4 text-primary/80" />Full Name</Label>
                <Input
                  id="fullName"
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your full name"
                  required
                  disabled={isLoading}
                />
              </div>
              <div>
                <Label htmlFor="phoneNumber" className="flex items-center"><Smartphone className="mr-2 h-4 w-4 text-primary/80" />Phone Number</Label>
                <Input
                  id="phoneNumber"
                  type="tel"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="e.g., +12223334444"
                  required
                  disabled={isLoading}
                />
                <p className="text-xs text-muted-foreground mt-1">Include country code (e.g., +1 for US).</p>
              </div>
              <div ref={recaptchaContainerRef}></div> {/* reCAPTCHA will render here (invisibly) */}
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Smartphone className="mr-2 h-4 w-4" />}
                {isLoading ? 'Sending OTP...' : 'Send OTP'}
              </Button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div>
                <Label htmlFor="otp" className="flex items-center"><KeyRound className="mr-2 h-4 w-4 text-primary/80" />Enter OTP</Label>
                <Input
                  id="otp"
                  type="text"
                  maxLength={6}
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  placeholder="6-digit code"
                  required
                  disabled={isLoading}
                />
              </div>
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <KeyRound className="mr-2 h-4 w-4" />}
                {isLoading ? 'Verifying...' : 'Verify OTP & Sign In'}
              </Button>
              <Button variant="link" size="sm" onClick={() => { setOtpSent(false); setError(null); /* Reset reCAPTCHA? */ }} disabled={isLoading}>
                Change phone number or resend OTP
              </Button>
            </form>
          )}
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

// Helper for toast (can be moved to a shared util if not already)
import { toast as shadToast } from '@/hooks/use-toast'; 
// Renamed to avoid conflict with local toast variable if any
const toast = ({ title, description, variant }: { title: string; description: string; variant?: 'default' | 'destructive' }) => {
  shadToast({ title, description, variant });
};
