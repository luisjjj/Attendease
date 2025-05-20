
"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { AppShell } from '@/components/layout/app-shell';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { UserCircle2, Mail, Edit3, Save, Shield, ArrowLeft, Loader2, KeyRound } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useAuth, type UserProfile as AuthUserProfile } from '@/providers/firebase-auth-provider';
import { updateProfile as updateFirebaseAuthProfile, updateEmail, EmailAuthProvider, reauthenticateWithCredential } from 'firebase/auth';
import { auth, db } from '@/lib/firebase';
import { doc, setDoc } from 'firebase/firestore';


const profileFormSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters."),
  email: z.string().email("Invalid email address."), // Will be disabled for Google users
});

type ProfileFormData = z.infer<typeof profileFormSchema>;

export default function ProfilePage() {
  const { user, loading: authLoading, userProfile, role: authRole, updateUserProfileInContext } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const { toast } = useToast();
  const router = useRouter();
  const [currentPasswordForEmailChange, setCurrentPasswordForEmailChange] = useState('');
  const [isGoogleProvider, setIsGoogleProvider] = useState(false);

  const form = useForm<ProfileFormData>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      name: '',
      email: '',
    },
  });
  
  useEffect(() => {
    if (user) {
      const googleProvider = user.providerData.some(provider => provider.providerId === "google.com");
      setIsGoogleProvider(googleProvider);
    }

    if (userProfile) {
      form.reset({ 
        name: userProfile.displayName || user?.displayName || '', 
        email: userProfile.email || user?.email || '' 
      });
    } else if (user && !userProfile && !authLoading) { 
        form.reset({
            name: user.displayName || '',
            email: user.email || '',
        });
    }
  }, [userProfile, user, authLoading, form, isEditing]);


  const getInitials = (name?: string | null) => {
    if (!name) return 'U';
    const names = name.split(' ');
    if (names.length === 1 && names[0]) return names[0].substring(0, 2).toUpperCase();
    if (names.length > 1 && names[0] && names[names.length - 1]) {
      return names[0][0].toUpperCase() + names[names.length - 1][0].toUpperCase();
    }
    return 'U';
  };

  const onSubmit = async (data: ProfileFormData) => {
    if (!auth.currentUser) {
      toast({ title: "Error", description: "No user logged in.", variant: "destructive" });
      return;
    }

    setIsLoadingForm(true); 

    try {
      let profileUpdated = false;
      const currentFbUser = auth.currentUser;
      const updatesForFirestore: Partial<AuthUserProfile> = {};

      // Name update - always allowed
      if (data.name !== (userProfile?.displayName || currentFbUser.displayName)) {
        await updateFirebaseAuthProfile(currentFbUser, { displayName: data.name });
        updatesForFirestore.displayName = data.name;
        profileUpdated = true;
      }

      // Email update - only if not a Google provider and email has changed
      if (!isGoogleProvider && data.email !== (userProfile?.email || currentFbUser.email)) {
        if (!currentPasswordForEmailChange) {
          toast({ title: "Email Change Failed", description: "Current password needed to change email.", variant: "destructive" });
          setIsLoadingForm(false);
          return;
        }
        if (!currentFbUser.email) {
            toast({ title: "Error", description: "Current user email not found for reauthentication.", variant: "destructive" });
            setIsLoadingForm(false);
            return;
        }
        const credential = EmailAuthProvider.credential(currentFbUser.email, currentPasswordForEmailChange);
        await reauthenticateWithCredential(currentFbUser, credential);
        await updateEmail(currentFbUser, data.email);
        updatesForFirestore.email = data.email;
        setCurrentPasswordForEmailChange(''); // Clear password after use
        profileUpdated = true;
      }
      
      if (Object.keys(updatesForFirestore).length > 0) {
        const userDocRef = doc(db, "users", currentFbUser.uid);
        // Ensure photoURL and role are preserved if they exist, only merge what's changed
        const existingProfileData = userProfile || {};
        const dataToSet = { 
            ...existingProfileData, 
            ...updatesForFirestore, 
            uid: currentFbUser.uid // Ensure UID is always present
        };
         if (dataToSet.role === null && authRole) { // If role from firestore was null but context had one
            dataToSet.role = authRole;
        }
        await setDoc(userDocRef, dataToSet, { merge: true });
        updateUserProfileInContext(updatesForFirestore); 
      }
      
      if(profileUpdated) {
        toast({
          title: "Profile Updated",
          description: "Your profile information has been successfully updated.",
        });
      } else {
        toast({
          title: "No Changes",
          description: "No changes were made to your profile.",
        });
      }
      setIsEditing(false);
    } catch (error: any) {
      console.error("Profile update error:", error);
      let friendlyMessage = "Could not update profile. Please try again.";
      if (error.code === "auth/wrong-password") {
        friendlyMessage = "Incorrect current password. Email not updated.";
      } else if (error.code === "auth/requires-recent-login") {
        friendlyMessage = "This operation is sensitive and requires recent authentication. Please log out and log back in.";
      } else if (error.code === "auth/email-already-in-use") {
        friendlyMessage = "The new email address is already in use by another account.";
      } else if (error.code) {
        friendlyMessage = error.message;
      }
      toast({
        title: "Update Failed",
        description: friendlyMessage,
        variant: "destructive",
      });
    } finally {
        setIsLoadingForm(false); 
    }
  };
  
  const [isLoadingForm, setIsLoadingForm] = useState(false);

  if (authLoading) {
    return (
      <AppShell pageTitle="My Profile">
        <div className="flex flex-1 items-center justify-center">
          <Loader2 className="h-16 w-16 animate-spin text-primary" />
        </div>
      </AppShell>
    );
  }

  if (!user && !authLoading) {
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
  
  const currentDisplayName = userProfile?.displayName || user?.displayName || "User";
  const currentEmail = userProfile?.email || user?.email || "user@example.com";
  const currentPhotoURL = userProfile?.photoURL || user?.photoURL || `https://picsum.photos/seed/${user?.uid || 'defaultUser'}/200/200`;


  return (
    <AppShell pageTitle="My Profile">
      <div 
        className="flex flex-1 items-center justify-center py-8"
        style={{
          backgroundImage: 'repeating-linear-gradient(45deg, hsla(var(--muted-foreground), 0.05), hsla(var(--muted-foreground), 0.05) 1px, transparent 1px, transparent 12px)',
        }}
      >
        <div className="w-full max-w-2xl p-4 md:p-0">
          <Card className="w-full shadow-xl">
            <CardHeader className="text-center">
              <Avatar className="w-24 h-24 mx-auto mb-4 border-4 border-primary shadow-lg">
                <AvatarImage src={currentPhotoURL} alt={currentDisplayName} data-ai-hint="profile photo"/>
                <AvatarFallback className="text-3xl">{getInitials(currentDisplayName)}</AvatarFallback>
              </Avatar>
              <CardTitle className="text-3xl">{currentDisplayName}</CardTitle>
              <CardDescription className="flex items-center justify-center">
                <Shield className="h-4 w-4 mr-1 text-muted-foreground" />
                 {authRole ? `${authRole.charAt(0).toUpperCase() + authRole.slice(1)} Account` : 'Verified User'}
                 {isGoogleProvider && <span className="ml-2 text-xs text-muted-foreground">(Signed in with Google)</span>}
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
                    disabled={!isEditing || isLoadingForm}
                    className={(!isEditing) ? "bg-muted/50 border-0 cursor-default" : ""}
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
                    disabled={!isEditing || isLoadingForm || isGoogleProvider}
                    className={(!isEditing || isGoogleProvider) ? "bg-muted/50 border-0 cursor-default" : ""}
                    title={isGoogleProvider ? "Email managed by Google" : ""}
                  />
                   {isGoogleProvider && isEditing && <p className="text-xs text-muted-foreground mt-1">Email is managed by Google and cannot be changed here.</p>}
                  {form.formState.errors.email && <p className="text-sm text-destructive mt-1">{form.formState.errors.email.message}</p>}
                </div>

                 {isEditing && !isGoogleProvider && form.getValues("email") !== currentEmail && (
                  <div className="space-y-2">
                      <Label htmlFor="currentPasswordForEmailChange" className="flex items-center">
                        <KeyRound className="h-4 w-4 mr-2 text-primary" /> Current Password (to change email)
                      </Label>
                      <Input 
                        id="currentPasswordForEmailChange" 
                        type="password" 
                        placeholder="Enter current password"
                        value={currentPasswordForEmailChange}
                        onChange={(e) => setCurrentPasswordForEmailChange(e.target.value)}
                        disabled={isLoadingForm}
                       />
                  </div>
                )}

                {!isGoogleProvider && !isEditing && (
                  <div className="text-sm text-muted-foreground">
                    Password changes are handled separately (e.g., "Forgot Password" on login or a dedicated "Change Password" page if needed).
                  </div>
                )}
                
                <CardFooter className="flex justify-between items-center p-0 pt-6">
                  <Button type="button" variant="outline" onClick={() => router.back()} disabled={isLoadingForm || isEditing}>
                    <ArrowLeft className="mr-2 h-4 w-4" /> Back
                  </Button>
                  <div className="flex gap-2">
                    {isEditing ? (
                      <>
                        <Button type="button" variant="outline" onClick={() => { setIsEditing(false); form.reset({ name: currentDisplayName, email: currentEmail }); setCurrentPasswordForEmailChange(''); }} disabled={isLoadingForm}>
                          Cancel
                        </Button>
                        <Button type="submit" disabled={isLoadingForm || (isGoogleProvider && form.getValues("email") !== currentEmail && data.name === (userProfile?.displayName || currentFbUser.displayName))}>
                          {isLoadingForm ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" /> }
                           {isLoadingForm ? 'Saving...' : 'Save Changes'}
                        </Button>
                      </>
                    ) : (
                      <Button type="button" onClick={() => setIsEditing(true)} disabled={isLoadingForm}>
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
