
'use client';

import { useState, type FormEvent, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/providers/custom-auth-provider'; // Changed to custom auth provider
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle, Loader2, User, KeyRound, LogIn, UserPlus } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import Link from 'next/link';
import { Logo } from '@/components/common/logo';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import type { UserRole } from '@/types';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"


export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { currentUser, loading: authLoading, login, signup } = useAuth(); // Using custom auth
  const { toast } = useToast();

  const [name, setName] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [currentTab, setCurrentTab] = useState("login"); // "login" or "signup"

  const roleParam = (searchParams.get('role') || 'student') as UserRole;
  const redirectPath = searchParams.get('redirect');

  useEffect(() => {
    if (!authLoading && currentUser) {
      const targetDashboard = currentUser.role === 'admin' ? '/admin/dashboard' : '/student/dashboard';
      router.push(redirectPath || targetDashboard);
    }
  }, [currentUser, authLoading, router, redirectPath]);

  const validateInputs = (): boolean => {
    if (!name.trim()) {
      setError("Full Name is required.");
      return false;
    }
    if (!/^\d{4}$/.test(pin)) {
      setError("PIN must be exactly 4 digits.");
      return false;
    }
    setError(null);
    return true;
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    if (!validateInputs()) return;
    setIsLoading(true);
    
    const success = await login(name, pin);
    if (success) {
      toast({ title: "Login Successful", description: "Welcome back!" });
      // Redirect is handled by useEffect
    } else {
      setError("Invalid name or PIN. Please try again.");
      toast({ title: "Login Failed", description: "Invalid name or PIN.", variant: "destructive" });
    }
    setIsLoading(false);
  };

  const handleSignup = async (e: FormEvent) => {
    e.preventDefault();
    if (!validateInputs()) return;
    setIsLoading(true);

    const success = await signup(name, pin, roleParam);
    if (success) {
      toast({ title: "Signup Successful", description: `Welcome, ${name}! Your account has been created.` });
      // Redirect is handled by useEffect
    } else {
      // Signup function already shows toast for "user exists"
      setError("Signup failed. User might already exist or an error occurred.");
    }
    setIsLoading(false);
  };
  
  const onTabChange = (value: string) => {
    setCurrentTab(value);
    setName('');
    setPin('');
    setError(null);
  }


  if (authLoading && !currentUser) { // Show loader only if auth is processing and no user yet
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <Loader2 className="h-16 w-16 animate-spin text-primary" />
      </div>
    );
  }
  
  // If user becomes available while still on login page, useEffect will redirect.
  // No need for a "Redirecting..." message here, as useEffect handles it.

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
            {currentTab === 'signup' ? `Sign up for the ${roleParam === 'admin' ? 'Admin' : 'Student'} Portal.` : `Sign in to the ${roleParam === 'admin' ? 'Admin' : 'Student'} Portal.`}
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

          <Tabs value={currentTab} onValueChange={onTabChange} className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="login">Log In</TabsTrigger>
              <TabsTrigger value="signup">Sign Up</TabsTrigger>
            </TabsList>
            <TabsContent value="login">
              <form onSubmit={handleLogin} className="space-y-4 pt-4">
                <div>
                  <Label htmlFor="loginName" className="flex items-center"><User className="mr-2 h-4 w-4 text-primary/80" />Full Name</Label>
                  <Input
                    id="loginName"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your full name"
                    required
                    disabled={isLoading}
                  />
                </div>
                <div>
                  <Label htmlFor="loginPin" className="flex items-center"><KeyRound className="mr-2 h-4 w-4 text-primary/80" />4-Digit PIN</Label>
                  <Input
                    id="loginPin"
                    type="password" // Use password type to mask PIN
                    maxLength={4}
                    value={pin}
                    onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))} // Allow only digits
                    placeholder="Enter your 4-digit PIN"
                    required
                    disabled={isLoading}
                    inputMode="numeric"
                    pattern="\d{4}"
                  />
                </div>
                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <LogIn className="mr-2 h-4 w-4" />}
                  {isLoading ? 'Logging In...' : 'Log In'}
                </Button>
              </form>
            </TabsContent>
            <TabsContent value="signup">
              <form onSubmit={handleSignup} className="space-y-4 pt-4">
                 <div>
                  <Label htmlFor="signupName" className="flex items-center"><User className="mr-2 h-4 w-4 text-primary/80" />Full Name</Label>
                  <Input
                    id="signupName"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Choose a full name"
                    required
                    disabled={isLoading}
                  />
                </div>
                <div>
                  <Label htmlFor="signupPin" className="flex items-center"><KeyRound className="mr-2 h-4 w-4 text-primary/80" />Set 4-Digit PIN</Label>
                  <Input
                    id="signupPin"
                    type="password" // Use password type to mask PIN
                    maxLength={4}
                    value={pin}
                    onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))} // Allow only digits
                    placeholder="Create a 4-digit PIN"
                    required
                    disabled={isLoading}
                    inputMode="numeric"
                    pattern="\d{4}"
                  />
                </div>
                 <p className="text-xs text-muted-foreground">Signing up as: <span className="font-semibold">{roleParam}</span>. </p>
                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <UserPlus className="mr-2 h-4 w-4" />}
                  {isLoading ? 'Signing Up...' : 'Sign Up'}
                </Button>
              </form>
            </TabsContent>
          </Tabs>

        </CardContent>
        <CardFooter className="flex-col items-center gap-2">
          <p className="text-xs text-muted-foreground px-4 text-center">
            For demonstration purposes only. PINs are stored locally and are not secure.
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
