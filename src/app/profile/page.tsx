
"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { AppShell } from '@/components/layout/app-shell';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { UserCircle2, Edit3, Save, Shield, ArrowLeft, Loader2, KeyRound } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useAuth } from '@/providers/custom-auth-provider'; // Changed to custom auth

// Schema for profile form (only name for now with PIN auth)
const profileFormSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters."),
});

type ProfileFormData = z.infer<typeof profileFormSchema>;

export default function ProfilePage() {
  const { currentUser, loading: authLoading, role: authRole, updateCurrentUserName, logout } = useAuth(); // Using custom auth
  const [isEditing, setIsEditing] = useState(false);
  const { toast } = useToast();
  const router = useRouter();
  const [isLoadingForm, setIsLoadingForm] = useState(false);

  const form = useForm<ProfileFormData>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      name: '',
    },
  });
  
  useEffect(() => {
    if (currentUser) {
      form.reset({ 
        name: currentUser.name || '', 
      });
    }
  }, [currentUser, form, isEditing]); // Re-populate form when editing state changes or user data loads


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
    if (!currentUser) {
      toast({ title: "Error", description: "No user logged in.", variant: "destructive" });
      return;
    }
    setIsLoadingForm(true); 
    const success = await updateCurrentUserName(data.name);
    if (success) {
      // Toast is handled within updateCurrentUserName
      setIsEditing(false);
    } else {
      // Toast for failure also handled within updateCurrentUserName or if it returns false early
    }
    setIsLoadingForm(false);
  };
  
  if (authLoading) {
    return (
      <AppShell pageTitle="My Profile">
        <div className="flex flex-1 items-center justify-center">
          <Loader2 className="h-16 w-16 animate-spin text-primary" />
        </div>
      </AppShell>
    );
  }

  if (!currentUser && !authLoading) {
    // This case should ideally be handled by AuthGuard, but as a fallback:
     useEffect(() => { router.push('/login?redirect=/profile'); }, [router]);
    return (
      <AppShell pageTitle="My Profile">
        <div className="flex flex-1 items-center justify-center">
          <Card>
            <CardHeader><CardTitle>Access Denied</CardTitle></CardHeader>
            <CardContent><CardDescription>Please log in to view your profile.</CardDescription>
            <Button onClick={() => router.push('/login?redirect=/profile')} className="mt-4">Go to Login</Button>
            </CardContent>
          </Card>
        </div>
      </AppShell>
    );
  }
  
  const currentDisplayName = currentUser?.name || "User";
  // PIN is not displayed for security. Phone/Email are not part of SimpleUser for PIN auth.
  const placeholderAvatar = `https://placehold.co/200x200.png?text=${getInitials(currentDisplayName)}`;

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
                <AvatarImage src={placeholderAvatar} alt={currentDisplayName} data-ai-hint="profile avatar"/>
                <AvatarFallback className="text-3xl">{getInitials(currentDisplayName)}</AvatarFallback>
              </Avatar>
              <CardTitle className="text-3xl">{isEditing ? form.watch("name") : currentDisplayName}</CardTitle>
              <CardDescription className="flex items-center justify-center">
                <Shield className="h-4 w-4 mr-1 text-muted-foreground" />
                 {authRole ? `${authRole.charAt(0).toUpperCase() + authRole.slice(1)} Account` : 'User Account'}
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
                  <Label htmlFor="pinInfo" className="flex items-center">
                    <KeyRound className="h-4 w-4 mr-2 text-primary" /> PIN
                  </Label>
                  <Input
                    id="pinInfo"
                    type="text"
                    value="****" // Display masked PIN
                    disabled
                    className="bg-muted/50 border-0 cursor-default"
                  />
                   <p className="text-xs text-muted-foreground mt-1">PIN management is not available in this simple demo.</p>
                </div>
                
                <CardFooter className="flex justify-between items-center p-0 pt-6">
                  <Button type="button" variant="outline" onClick={() => router.back()} disabled={isLoadingForm || isEditing}>
                    <ArrowLeft className="mr-2 h-4 w-4" /> Back
                  </Button>
                  <div className="flex gap-2">
                    {isEditing ? (
                      <>
                        <Button type="button" variant="outline" onClick={() => { setIsEditing(false); form.reset({ name: currentDisplayName }); }} disabled={isLoadingForm}>
                          Cancel
                        </Button>
                        <Button type="submit" disabled={isLoadingForm || !form.formState.isDirty}>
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
