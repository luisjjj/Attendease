"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { AppShell } from '@/components/layout/app-shell';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { UserCircle2, Mail, Edit3, Save, Shield, ArrowLeft, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useAuth } from '@/providers/firebase-auth-provider';
import { updateProfile, updateEmail, EmailAuthProvider, reauthenticateWithCredential } from 'firebase/auth';
import { auth } from '@/lib/firebase';

const profileFormSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters."),
  email: z.string().email("Invalid email address."),
});

type ProfileFormData = z.infer<typeof profileFormSchema>;

// WARNING: Setting this to true allows profile page to render with mock data if Firebase user is null.
// This is for development/testing when bypassing actual Firebase authentication.
const AUTH_BYPASS_ENABLED = true; 

export default function ProfilePage() {
  const { user, loading: authLoading } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const { toast } = useToast();
  const router = useRouter();
  const [currentPasswordForEmailChange, setCurrentPasswordForEmailChange] = useState('');
  const [isBypassActive, setIsBypassActive] = useState(false);
  const [bypassedRole, setBypassedRole] = useState<string | null>(null);


  const form = useForm<ProfileFormData>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      name: '',
      email: '',
    },
  });
  
  useEffect(() => {
    let bypassRoleCheck = null;
    if (typeof window !== 'undefined' && AUTH_BYPASS_ENABLED) {
      bypassRoleCheck = sessionStorage.getItem('authBypassedRole');
      setBypassedRole(bypassRoleCheck);
      if (bypassRoleCheck) {
        setIsBypassActive(true);
      }
    }

    if (user) {
      setIsBypassActive(false); // Real user takes precedence
      form.reset({ 
        name: user.displayName || '', 
        email: user.email || '' 
      });
    } else if (AUTH_BYPASS_ENABLED && bypassRoleCheck) {
      // If bypassing and no real user, use mock data
      form.reset({
        name: bypassRoleCheck === 'admin' ? 'Bypassed Admin' : 'Bypassed Student',
        email: bypassRoleCheck === 'admin' ? 'admin-bypass@example.com' : 'student-bypass@example.com',
      });
    }
    // If not bypassing and no user, AuthGuard should handle redirection.
    // This effect resets form when editing state or user/bypass state changes.
  }, [user, form, isEditing, bypassedRole]);


  const getInitials = (name?: string | null) => {
    if (!name) return 'U';
    const names = name.split(' ');
    if (names.length === 1) return names[0].substring(0, 2).toUpperCase();
    return names[0][0].toUpperCase() + names[names.length - 1][0].toUpperCase();
  };

  const onSubmit = async (data: ProfileFormData) => {
    if (isBypassActive) {
      toast({ title: "Read-only Mode", description: "Profile updates are disabled in bypass mode.", variant: "default" });
      setIsEditing(false);
      return;
    }

    if (!auth.currentUser) {
      toast({ title: "Error", description: "No user logged in.", variant: "destructive" });
      return;
    }

    try {
      if (data.name !== auth.currentUser.displayName) {
        await updateProfile(auth.currentUser, { displayName: data.name });
      }
      if (data.email !== auth.currentUser.email) {
        if (!currentPasswordForEmailChange) {
          toast({ title: "Email Change Failed", description: "Current password needed to change email.", variant: "destructive" });
          return;
        }
        const credential = EmailAuthProvider.credential(auth.currentUser.email!, currentPasswordForEmailChange);
        await reauthenticateWithCredential(auth.currentUser, credential);
        await updateEmail(auth.currentUser, data.email);
        setCurrentPasswordForEmailChange('');
      }
      
      toast({
        title: "Profile Updated",
        description: "Your profile information has been successfully updated.",
      });
      setIsEditing(false);
    } catch (error: any) {
      console.error("Profile update error:", error);
      toast({
        title: "Update Failed",
        description: error.message || "Could not update profile. Please try again.",
        variant: "destructive",
      });
    }
  };

  if (authLoading && !isBypassActive) { // Show loader if Firebase is loading and not in an active bypass state
    return (
      <AppShell pageTitle="My Profile">
        <div className="flex flex-1 items-center justify-center">
          <Loader2 className="h-16 w-16 animate-spin text-primary" />
        </div>
      </AppShell>
    );
  }

  // AuthGuard should handle redirection if !user and not bypassing.
  // This page handles display for bypass mode.
  
  const displayUser = user || (isBypassActive ? {
    displayName: bypassedRole === 'admin' ? 'Bypassed Admin' : 'Bypassed Student',
    email: bypassedRole === 'admin' ? 'admin-bypass@example.com' : 'student-bypass@example.com',
    photoURL: null,
    uid: bypassedRole === 'admin' ? 'mock-admin-uid' : 'mock-student-uid',
  } : null);


  if (!displayUser && !authLoading) { // Should be caught by AuthGuard, but as a fallback
    // This might indicate an issue if reached, means neither user nor bypass is active.
    // AuthGuard might redirect, or we can show a message.
    return (
      <AppShell pageTitle="My Profile">
        <div className="flex flex-1 items-center justify-center">
          <Card>
            <CardHeader><CardTitle>Access Denied</CardTitle></CardHeader>
            <CardContent><CardDescription>Please log in to view your profile.</CardDescription>
            <Button onClick={() => router.push('/login')} className="mt-4">Go to Login</Button>
            </CardContent>
          </Card>
        </div>
      </AppShell>
    );
  }
  
  const currentDisplayName = displayUser?.displayName || (isBypassActive ? (bypassedRole === 'admin' ? 'Bypassed Admin' : 'Bypassed Student') : "User");
  const currentEmail = displayUser?.email || (isBypassActive ? (bypassedRole === 'admin' ? 'admin-bypass@example.com' : 'student-bypass@example.com') : "user@example.com");


  return (
    <AppShell pageTitle="My Profile">
      <div 
        className="flex flex-1 items-center justify-center"
        style={{
          backgroundImage: 'repeating-linear-gradient(45deg, hsla(var(--muted-foreground), 0.05), hsla(var(--muted-foreground), 0.05) 1px, transparent 1px, transparent 12px)',
        }}
      >
        <div className="w-full max-w-2xl p-4 md:p-6 lg:p-8">
          <Card className="w-full shadow-xl">
            <CardHeader className="text-center">
              <Avatar className="w-24 h-24 mx-auto mb-4 border-4 border-primary shadow-lg">
                <AvatarImage src={displayUser?.photoURL || `https://picsum.photos/seed/${displayUser?.uid || 'bypass'}/200/200`} alt={currentDisplayName} data-ai-hint="profile photo"/>
                <AvatarFallback className="text-3xl">{getInitials(currentDisplayName)}</AvatarFallback>
              </Avatar>
              <CardTitle className="text-3xl">{currentDisplayName}</CardTitle>
              <CardDescription className="flex items-center justify-center">
                <Shield className="h-4 w-4 mr-1 text-muted-foreground" />
                 {isBypassActive ? `Bypassed ${bypassedRole}` : 'Verified User'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="name" className="flex items-center">
                    <UserCircle2 className="h-4 w-4 mr-2 text-primary" /> Full Name
                  </Label>
                  <Input
                    id="name"
                    {...form.register("name")}
                    disabled={!isEditing || isBypassActive}
                    className={(!isEditing || isBypassActive) ? "bg-muted/50 border-0" : ""}
                  />
                  {form.formState.errors.name && <p className="text-sm text-destructive mt-1">{form.formState.errors.name.message}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email" className="flex items-center">
                    <Mail className="h-4 w-4 mr-2 text-primary" /> Email Address
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    {...form.register("email")}
                    disabled={!isEditing || isBypassActive}
                    className={(!isEditing || isBypassActive) ? "bg-muted/50 border-0" : ""}
                  />
                  {form.formState.errors.email && <p className="text-sm text-destructive mt-1">{form.formState.errors.email.message}</p>}
                </div>
                 {isEditing && form.getValues("email") !== currentEmail && !isBypassActive && (
                  <div className="space-y-2">
                      <Label htmlFor="currentPassword">Current Password (to change email)</Label>
                      <Input 
                        id="currentPassword" 
                        type="password" 
                        placeholder="Enter current password"
                        value={currentPasswordForEmailChange}
                        onChange={(e) => setCurrentPasswordForEmailChange(e.target.value)}
                       />
                  </div>
                )}

                {isEditing && !isBypassActive && (
                  <div className="space-y-2">
                      <Label htmlFor="newPassword">New Password (Optional)</Label>
                      <Input id="newPassword" type="password" placeholder="Leave blank to keep current password" />
                      {/* <p className="text-xs text-muted-foreground">Password change functionality requires re-authentication.</p> */}
                  </div>
                )}
                 {isBypassActive && isEditing && <p className="text-sm text-accent text-center">Profile editing is disabled in bypass mode.</p>}


                <CardFooter className="flex justify-between items-center p-0 pt-6">
                  <Button type="button" variant="outline" onClick={() => router.back()}>
                    <ArrowLeft className="mr-2 h-4 w-4" /> Back
                  </Button>
                  <div className="flex gap-2">
                    {isEditing ? (
                      <>
                        <Button type="button" variant="outline" onClick={() => { setIsEditing(false); form.reset({ name: currentDisplayName, email: currentEmail }); setCurrentPasswordForEmailChange(''); }}>
                          Cancel
                        </Button>
                        <Button type="submit" disabled={isBypassActive}>
                          <Save className="mr-2 h-4 w-4" /> Save Changes
                        </Button>
                      </>
                    ) : (
                      <Button type="button" onClick={() => setIsEditing(true)}>
                        <Edit3 className="mr-2 h-4 w-4" /> Edit Profile
                      </Button>
                    )}
                  </div>
                </CardFooter>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}