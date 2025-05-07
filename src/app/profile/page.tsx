
"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { AppShell } from '@/components/layout/app-shell';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { UserCircle2, Mail, Edit3, Save, Shield, ArrowLeft } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

// Simulate user data - replace with actual authentication logic and data fetching
const mockUser = {
  id: 'user123',
  name: 'Alex Johnson',
  email: 'alex.johnson@example.com',
  role: 'student', // or 'admin'
  avatarUrl: 'https://picsum.photos/200/200',
  studentIdNumber: 'S12345', // If student
  department: 'Computer Science', // If admin
};

const profileFormSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters."),
  email: z.string().email("Invalid email address."),
  // Add other fields as necessary, e.g., password change
});

type ProfileFormData = z.infer<typeof profileFormSchema>;

export default function ProfilePage() {
  const [user, setUser] = useState(mockUser);
  const [isEditing, setIsEditing] = useState(false);
  const { toast } = useToast();
  const router = useRouter();

  const form = useForm<ProfileFormData>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      name: user.name,
      email: user.email,
    },
  });
  
  useEffect(() => {
    form.reset({ name: user.name, email: user.email });
  }, [user, form]);


  const getInitials = (name: string) => {
    const names = name.split(' ');
    if (names.length === 1) return names[0].substring(0, 2).toUpperCase();
    return names[0][0].toUpperCase() + names[names.length - 1][0].toUpperCase();
  };

  const onSubmit = (data: ProfileFormData) => {
    // Simulate API call to update profile
    setUser(prev => ({ ...prev, ...data }));
    toast({
      title: "Profile Updated",
      description: "Your profile information has been successfully updated.",
    });
    setIsEditing(false);
  };

  return (
    <AppShell pageTitle="My Profile">
      <div 
        className="flex flex-1 items-center justify-center"
        style={{
          backgroundImage: 'repeating-linear-gradient(45deg, hsla(220, 15%, 85%, 0.05), hsla(220, 15%, 85%, 0.05) 1px, transparent 1px, transparent 12px)',
        }}
      >
        <div className="w-full max-w-2xl p-4 md:p-6 lg:p-8"> {/* Adjusted max-w-2xl for wider card */}
          <Card className="w-full shadow-xl">
            <CardHeader className="text-center">
              <Avatar className="w-24 h-24 mx-auto mb-4 border-4 border-primary shadow-lg">
                <AvatarImage src={user.avatarUrl} alt={user.name} data-ai-hint="profile photo"/>
                <AvatarFallback className="text-3xl">{getInitials(user.name)}</AvatarFallback>
              </Avatar>
              <CardTitle className="text-3xl">{user.name}</CardTitle>
              <CardDescription className="flex items-center justify-center">
                <Shield className="h-4 w-4 mr-1 text-muted-foreground" />
                Role: <span className="capitalize ml-1 font-medium text-foreground">{user.role}</span>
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

                {user.role === 'student' && user.studentIdNumber && (
                  <div className="space-y-2">
                    <Label htmlFor="studentId" className="flex items-center">
                      <UserCircle2 className="h-4 w-4 mr-2 text-primary" /> Student ID
                    </Label>
                    <Input id="studentId" value={user.studentIdNumber} disabled className="bg-muted/50 border-0" />
                  </div>
                )}

                {user.role === 'admin' && user.department && (
                  <div className="space-y-2">
                    <Label htmlFor="department" className="flex items-center">
                      <UserCircle2 className="h-4 w-4 mr-2 text-primary" /> Department
                    </Label>
                    <Input id="department" value={user.department} disabled className="bg-muted/50 border-0" />
                  </div>
                )}
                
                {isEditing && (
                  <div className="space-y-2">
                      <Label htmlFor="newPassword">New Password (Optional)</Label>
                      <Input id="newPassword" type="password" placeholder="Leave blank to keep current password" />
                  </div>
                )}


                <CardFooter className="flex justify-between items-center p-0 pt-6">
                  <Button type="button" variant="outline" onClick={() => router.back()}>
                    <ArrowLeft className="mr-2 h-4 w-4" /> Back
                  </Button>
                  <div className="flex gap-2">
                    {isEditing ? (
                      <>
                        <Button type="button" variant="outline" onClick={() => { setIsEditing(false); form.reset({ name: user.name, email: user.email }); }}>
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

