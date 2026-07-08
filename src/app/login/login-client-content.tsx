'use client';

import { useState, type FormEvent, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/providers/custom-auth-provider';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle, Loader2, Mail, KeyRound, LogIn, UserPlus } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import Link from 'next/link';
import { Logo } from '@/components/common/logo';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import type { UserRole } from '@/types';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";


export default function LoginClientContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { currentUser, loading: authLoading, login, signup } = useAuth();
  const { toast } = useToast();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [currentTab, setCurrentTab] = useState("login");

  const roleParam = (searchParams.get('role') || 'student') as UserRole;
  const redirectPath = searchParams.get('redirect');

  useEffect(() => {
    if (!authLoading && currentUser) {
      const targetDashboard = currentUser.role === 'admin' ? '/admin/dashboard' : '/student/dashboard';
      router.push(redirectPath || targetDashboard);
    }
  }, [currentUser, authLoading, router, redirectPath]);

  const validateInputs = (): boolean => {
    if (currentTab === 'signup' && !name.trim()) {
      setError("Full Name is required.");
      return false;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("A valid email address is required.");
      return false;
    }
    if (!password || password.length < 6) {
      setError("Password must be at least 6 characters.");
      return false;
    }
    setError(null);
    return true;
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    if (!validateInputs()) return;
    setIsLoading(true);

    const success = await login(email, password);
    if (success) {
      toast({ title: "Login Successful", description: "Welcome back!" });
    } else {
      setError("Invalid email or password. Please try again.");
      toast({ title: "Login Failed", description: "Invalid email or password.", variant: "destructive" });
    }
    setIsLoading(false);
  };

  const handleSignup = async (e: FormEvent) => {
    e.preventDefault();
    if (!validateInputs()) return;
    setIsLoading(true);

    const success = await signup(name, email, password, roleParam);
    if (success) {
      toast({ title: "Signup Successful", description: `Welcome, ${name}! Your account has been created.` });
    } else {
      setError("Signup failed. User might already exist or an error occurred.");
    }
    setIsLoading(false);
  };

  const onTabChange = (value: string) => {
    setCurrentTab(value);
    setName('');
    setEmail('');
    setPassword('');
    setError(null);
  }


  if (authLoading || (!authLoading && currentUser && (redirectPath || (currentUser.role === 'admin' || currentUser.role === 'student')))) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <Loader2 className="h-16 w-16 animate-spin text-primary" />
        <span className="sr-only">Loading...</span>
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
                  <Label htmlFor="loginEmail" className="flex items-center"><Mail className="mr-2 h-4 w-4 text-primary/80" />Email</Label>
                  <Input
                    id="loginEmail"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    required
                    disabled={isLoading}
                  />
                </div>
                <div>
                  <Label htmlFor="loginPassword" className="flex items-center"><KeyRound className="mr-2 h-4 w-4 text-primary/80" />Password</Label>
                  <Input
                    id="loginPassword"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    required
                    disabled={isLoading}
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
                  <Label htmlFor="signupName" className="flex items-center"><Mail className="mr-2 h-4 w-4 text-primary/80" />Full Name</Label>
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
                  <Label htmlFor="signupEmail" className="flex items-center"><Mail className="mr-2 h-4 w-4 text-primary/80" />Email</Label>
                  <Input
                    id="signupEmail"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    required
                    disabled={isLoading}
                  />
                </div>
                <div>
                  <Label htmlFor="signupPassword" className="flex items-center"><KeyRound className="mr-2 h-4 w-4 text-primary/80" />Password</Label>
                  <Input
                    id="signupPassword"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Create a password (min 6 characters)"
                    required
                    disabled={isLoading}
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
