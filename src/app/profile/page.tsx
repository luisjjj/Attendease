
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
import { updateProfile, updateEmail, EmailAuthProvider, reauthenticateWithCredential } from 'firebase/auth'; // Import reauthenticateWithCredential
import { auth } from '@/lib/firebase'; // Import auth

// Simulate user data - replace with actual authentication logic and data fetching
// const mockUser = {
//   id: 'user123',
//   name: 'Alex Johnson',
//   email: 'alex.johnson@example.com',
//   role: 'student', // or 'admin'
//   avatarUrl: 'https://picsum.photos/200/200',
//   studentIdNumber: 'S12345', // If student
//   department: 'Computer Science', // If admin
// };

const profileFormSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters."),
  email: z.string().email("Invalid email address."),
  // Add other fields as necessary, e.g., password change
});

type ProfileFormData = z.infer<typeof profileFormSchema>;

export default function ProfilePage() {
  const { user, loading: authLoading } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const { toast } = useToast();
  const router = useRouter();
  const [currentPasswordForEmailChange, setCurrentPasswordForEmailChange] = useState('');


  const form = useForm<ProfileFormData>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      name: '',
      email: '',
    },
  });
  
  useEffect(() => {
    if (user) {
      form.reset({ 
        name: user.displayName || '', 
        email: user.email || '' 
      });
    }
  }, [user, form, isEditing]); // Reset form if user changes or editing state changes to ensure current values


  const getInitials = (name?: string | null) => {
    if (!name) return 'U';
    const names = name.split(' ');
    if (names.length === 1) return names[0].substring(0, 2).toUpperCase();
    return names[0][0].toUpperCase() + names[names.length - 1][0].toUpperCase();
  };

  const onSubmit = async (data: ProfileFormData) => {
    if (!auth.currentUser) {
      toast({ title: "Error", description: "No user logged in.", variant: "destructive" });
      return;
    }

    try {
      // Update display name
      if (data.name !== auth.currentUser.displayName) {
        await updateProfile(auth.currentUser, { displayName: data.name });
      }

      // Update email if changed and password provided
      if (data.email !== auth.currentUser.email) {
        if (!currentPasswordForEmailChange) {
          toast({ title: "Email Change Failed", description: "Please provide your current password to change your email address.", variant: "destructive" });
          return; // Early return if password not provided
        }
        const credential = EmailAuthProvider.credential(auth.currentUser.email!, currentPasswordForEmailChange);
        await reauthenticateWithCredential(auth.currentUser, credential);
        await updateEmail(auth.currentUser, data.email);
        setCurrentPasswordForEmailChange(''); // Clear password field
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

  if (authLoading) {
    return (
      <AppShell pageTitle="My Profile">
        <div className="flex flex-1 items-center justify-center">
          <Loader2 className="h-16 w-16 animate-spin text-primary" />
        </div>
      </AppShell>
    );
  }

  if (!user) {
     // This should ideally be handled by AuthGuard, but as a fallback:
    router.push('/login?redirect=/profile');
    return null;
  }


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
                <AvatarImage src={user.photoURL || `https://picsum.photos/seed/${user.uid}/200/200`} alt={user.displayName || user.email || "User"} data-ai-hint="profile photo"/>
                <AvatarFallback className="text-3xl">{getInitials(user.displayName || user.email)}</AvatarFallback>
              </Avatar>
              <CardTitle className="text-3xl">{user.displayName || "User"}</CardTitle>
              <CardDescription className="flex items-center justify-center">
                <Shield className="h-4 w-4 mr-1 text-muted-foreground" />
                {/* Role: <span className="capitalize ml-1 font-medium text-foreground">{user.role}</span> // Role management TBD */}
                Verified User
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
                    disabled={!isEditing}
                    className={!isEditing ? "bg-muted/50 border-0" : ""}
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
                    disabled={!isEditing}
                    className={!isEditing ? "bg-muted/50 border-0" : ""}
                  />
                  {form.formState.errors.email && <p className="text-sm text-destructive mt-1">{form.formState.errors.email.message}</p>}
                </div>
                 {isEditing && form.getValues("email") !== user.email && (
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


                {/* Placeholder for other user details based on role if implemented */}
                {/* {user.role === 'student' && user.studentIdNumber && ( ... )} */}
                
                {isEditing && (
                  <div className="space-y-2">
                      <Label htmlFor="newPassword">New Password (Optional)</Label>
                      <Input id="newPassword" type="password" placeholder="Leave blank to keep current password" />
                      <p className="text-xs text-muted-foreground">Password change functionality not fully implemented in this example.</p>
                  </div>
                )}


                <CardFooter className="flex justify-between items-center p-0 pt-6">
                  <Button type="button" variant="outline" onClick={() => router.back()}>
                    <ArrowLeft className="mr-2 h-4 w-4" /> Back
                  </Button>
                  <div className="flex gap-2">
                    {isEditing ? (
                      <>
                        <Button type="button" variant="outline" onClick={() => { setIsEditing(false); form.reset({ name: user.displayName || '', email: user.email || '' }); setCurrentPasswordForEmailChange(''); }}>
                          Cancel
                        </Button>
                        <Button type="submit">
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
