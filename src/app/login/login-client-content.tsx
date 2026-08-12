'use client';

import { useState, type FormEvent, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/providers/auth-provider';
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
      <div className="flex h-screen w-full items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
        <Loader2 className="h-16 w-16 animate-spin text-primary" />
        <span className="sr-only">Loading...</span>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800 p-4">
      <div className="mb-8 flex flex-col items-center">
        <div className="relative">
          <Logo />
          <div className="absolute -bottom-2 left-1/2 -translateX-1/2 w-12 h-3 bg-gradient-to-r from-pink-500 to-rose-500 rounded-full opacity-50 blur-sm" />
        </div>
        <div className="mt-6 flex items-center gap-2 text-slate-400 text-sm">
          <CheckSquare className="h-4 w-4 text-slate-400" />
          <span>AttendEase - Modern Attendance Tracker</span>
        </div>
      </div>
      <Card className="w-full max-w-md shadow-2xl border border-slate-200/60 dark:border-slate-700/50 bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-2xl">
        <CardHeader className="text-center space-y-2">
          <CardTitle className="text-2xl font-bold text-slate-900 dark:text-slate-50">
            AttendEase Portal
          </CardTitle>
          <CardDescription>
            Sign in to manage attendance and stay on top of your class schedule.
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
            <TabsList className="grid w-full grid-cols-2 gap-2">
              <TabsTrigger value="login">Log In</TabsTrigger>
              <TabsTrigger value="signup">Sign Up</TabsTrigger>
            </TabsList>
            <TabsContent value="login">
              <form onSubmit={handleLogin} className="space-y-4 pt-4">
                <div>
                  <Label htmlFor="loginEmail" className="flex items-center text-sm font-medium text-slate-600 dark:text-slate-300">
                    <Mail className="mr-2 h-4 w-4 text-slate-400" />
                    Email
                  </Label>
                  <Input
                    id="loginEmail"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    required
                    disabled={isLoading}
                    className="modern-input"
                  />
                </div>
                <div>
                  <Label htmlFor="loginPassword" className="flex items-center text-sm font-medium text-slate-600 dark:text-slate-300">
                    <KeyRound className="mr-2 h-4 w-4 text-slate-400" />
                    Password
                  </Label>
                  <Input
                    id="loginPassword"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    required
                    disabled={isLoading}
                    className="modern-input"
                  />
                </div>
                <Button type="submit" className="w-full h-11 rounded-xl btn-gradient">
                  {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <LogIn className="mr-2 h-4 w-4" />}
                  {isLoading ? 'Logging In...' : 'Log In'}
                </Button>
              </form>
            </TabsContent>
            <TabsContent value="signup">
              <form onSubmit={handleSignup} className="space-y-4 pt-4">
                <div>
                  <Label htmlFor="signupName" className="flex items-center text-sm font-medium text-slate-600 dark:text-slate-300">
                    <UserPlus className="mr-2 h-4 w-4 text-slate-400" />
                    Full Name
                  </Label>
                  <Input
                    id="signupName"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Choose a full name"
                    required
                    disabled={isLoading}
                    className="modern-input"
                  />
                </div>
                <div>
                  <Label htmlFor="signupEmail" className="flex items-center text-sm font-medium text-slate-600 dark:text-slate-300">
                    <Mail className="mr-2 h-4 w-4 text-slate-400" />
                    Email
                  </Label>
                  <Input
                    id="signupEmail"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    required
                    disabled={isLoading}
                    className="modern-input"
                  />
                </div>
                <div>
                  <Label htmlFor="signupPassword" className="flex items-center text-sm font-medium text-slate-600 dark:text-slate-300">
                    <KeyRound className="mr-2 h-4 w-4 text-slate-400" />
                    Password
                  </Label>
                  <Input
                    id="signupPassword"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Create a password (min 6 characters)"
                    required
                    disabled={isLoading}
                    className="modern-input"
                  />
                </div>
                <p className="text-xs text-slate-400">
                  Signing up as: <span className="font-semibold text-slate-700 dark:text-slate-300">{roleParam}</span>.
                </p>
                <Button type="submit" className="w-full h-11 rounded-xl btn-gradient">
                  {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <UserPlus className="mr-2 h-4 w-4" />}
                  {isLoading ? 'Signing Up...' : 'Sign Up'}
                </Button>
              </form>
            </TabsContent>
          </Tabs>

        </CardContent>
        <CardFooter className="flex-col items-center gap-2">
          <Link href="/" passHref>
            <Button variant="outline" size="sm" className="text-xs">
              Back to Home
            </Button>
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}