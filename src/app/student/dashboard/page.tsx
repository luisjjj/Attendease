"use client";

import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle, XCircle, Clock, AlertTriangle, CalendarCheck2, Hourglass, Fingerprint, Loader2 } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { AppShell } from '@/components/layout/app-shell';
import { cn } from '@/lib/utils';
import { createClient } from '@/lib/supabase';
import { useAuth } from '@/providers/auth-provider';

interface DbClass {
  id: string;
  name: string;
  teacher_name: string;
  location: string;
  day_of_week: string;
  time: string;
}

interface DbAttendanceRecord {
  id: string;
  student_id: string;
  class_id: string;
  date: string;
  status: string;
  marked_by_student: boolean;
  notes: string | null;
}

export default function StudentDashboardPage() {
  const { toast } = useToast();
  const { currentUser, loading: authLoading } = useAuth();
  const supabase = createClient();

  const [classes, setClasses] = useState<DbClass[]>([]);
  const [attendance, setAttendance] = useState<Record<string, string>>({});
  const [overallProgress, setOverallProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState<Date | null>(null);
  const [biometricLoading, setBiometricLoading] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);

  const todayStr = new Date().toISOString().split('T')[0];

  const loadData = useCallback(async () => {
    if (!currentUser?.email) return;

    const { data: student } = await supabase
      .from('students')
      .select('id')
      .eq('email', currentUser.email)
      .single();

    if (!student) { setLoading(false); return; }

    const { data: classesData } = await supabase
      .from('classes')
      .select('*')
      .order('time');

    if (classesData) setClasses(classesData);

    const { data: records } = await supabase
      .from('attendance_records')
      .select('*')
      .eq('student_id', student.id)
      .eq('date', todayStr);

    if (records) {
      const map: Record<string, string> = {};
      records.forEach((r: DbAttendanceRecord) => { map[r.class_id] = r.status; });
      setAttendance(map);
    }
    setLoading(false);
  }, [currentUser?.email, todayStr]);

  useEffect(() => {
    setCurrentTime(new Date());
    if (!authLoading) loadData();
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, [authLoading, loadData]);

  useEffect(() => {
    const markable = classes;
    if (markable.length === 0) { setOverallProgress(100); return; }
    const marked = markable.filter(c => attendance[c.id] && attendance[c.id] !== 'pending').length;
    setOverallProgress((marked / markable.length) * 100);
  }, [attendance, classes]);

  const handleMarkAttendance = async (classId: string, status: 'present' | 'absent') => {
    if (!currentUser?.email) return;

    const { data: student } = await supabase
      .from('students')
      .select('id')
      .eq('email', currentUser.email)
      .single();

    if (!student) return;

    const { error } = await supabase
      .from('attendance_records')
      .upsert({
        student_id: student.id,
        class_id: classId,
        date: todayStr,
        status,
        marked_by_student: true,
      }, { onConflict: 'student_id,class_id,date' });

    if (!error) {
      setAttendance(prev => ({ ...prev, [classId]: status }));
      const className = classes.find(c => c.id === classId)?.name || 'class';
      toast({
        title: `Attendance Marked for ${className}`,
        description: `You have been marked as ${status}.`,
        variant: status === 'present' ? 'default' : 'destructive',
      });

      const markable = classes;
      const newAttendance = { ...attendance, [classId]: status };
      if (markable.length > 0 && markable.every(c => newAttendance[c.id] && newAttendance[c.id] !== 'pending')) {
        toast({
          title: "All Active Classes Marked!",
          description: "Great job staying on top of your attendance for today's active classes!",
          duration: 5000,
        });
      }
    }
  };

  const handleBiometricMarkAttendance = async (classId: string) => {
    const className = classes.find(c => c.id === classId)?.name || 'this class';
    setBiometricLoading(prev => ({ ...prev, [classId]: true }));

    if (typeof window === 'undefined' || !navigator.credentials || !navigator.credentials.get || !window.crypto) {
      toast({
        title: 'Biometric Auth Not Supported',
        description: 'Your browser or device does not support WebAuthn for biometric authentication.',
        variant: 'destructive',
      });
      setBiometricLoading(prev => ({ ...prev, [classId]: false }));
      return;
    }

    try {
      const challenge = new Uint8Array(32);
      window.crypto.getRandomValues(challenge);
      const currentRpId = window.location.hostname;

      const publicKeyCredentialRequestOptions: PublicKeyCredentialRequestOptions = {
        challenge,
        rpId: currentRpId,
        userVerification: 'preferred',
        timeout: 60000,
      };

      toast({
        title: 'Biometric Check Initialized',
        description: 'Please use your device\'s biometric sensor or PIN.',
      });

      await navigator.credentials.get({ publicKey: publicKeyCredentialRequestOptions });

      handleMarkAttendance(classId, 'present');
      toast({
        title: 'Attendance Processed',
        description: `Attendance for ${className} marked as present.`,
      });
    } catch (error: any) {
      let description = 'An error occurred during the biometric check.';
      let title = 'Biometric Check Failed';
      let markAsPresentDueToDemoHandling = false;

      if (error.name === 'NotAllowedError') {
        description = 'Biometric check was cancelled or timed out. Marked as present for demo purposes.';
        title = 'Biometric Check Handled';
        markAsPresentDueToDemoHandling = true;
      } else if (error.name === 'SecurityError') {
        description = `A security policy affected the biometric check. Marked as present for demo purposes.`;
        title = "Biometric Check Handled";
        markAsPresentDueToDemoHandling = true;
      } else if (error.name === 'InvalidStateError' && error.message.includes('has no credential')) {
        description = `No biometric credentials registered on this device for this site. Marked as present for demo purposes.`;
        title = "Biometric Check Handled";
        markAsPresentDueToDemoHandling = true;
      } else {
        description = `Biometric prompt encountered an issue. Marked as present for demo purposes. (${error.name})`;
        title = "Biometric Check Handled";
        markAsPresentDueToDemoHandling = true;
      }

      if (markAsPresentDueToDemoHandling) {
        handleMarkAttendance(classId, 'present');
        toast({ title, description: `Attendance for ${className} marked as present. ${description}`, variant: 'default' });
      } else {
        toast({ title, description, variant: 'destructive' });
      }
    } finally {
      setBiometricLoading(prev => ({ ...prev, [classId]: false }));
    }
  };

  const getClassStatusIcon = (status: string) => {
    switch (status) {
      case 'present': return <CheckCircle className="text-primary" />;
      case 'absent': return <XCircle className="text-destructive" />;
      case 'late': return <Clock className="text-accent" />;
      case 'pending': return <Hourglass className="text-muted-foreground" />;
      default: return <AlertTriangle className="text-muted-foreground" />;
    }
  };

  if (authLoading || loading) {
    return (
      <AppShell pageTitle="My Dashboard">
        <div className="flex items-center justify-center min-h-[400px]">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell pageTitle="My Dashboard">
      <div className="space-y-6">
        <Card className="hover:shadow-lg transition-shadow duration-300 ease-in-out">
          <CardHeader className="items-center border-b pb-4">
            <CardTitle>Overall Attendance Progress</CardTitle>
            <CardDescription className="text-center">Track how many classes you've marked attendance for today.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center pt-6">
            <Progress value={overallProgress} className="w-full max-w-md h-4" />
            <p className="text-sm text-muted-foreground mt-2 text-center">{Math.round(overallProgress)}% marked</p>
          </CardContent>
        </Card>

        <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-2">
          {classes.map((classItem) => {
            const currentStatus = attendance[classItem.id] || 'pending';
            const isLoadingBiometric = biometricLoading[classItem.id];
            const isMarkable = currentStatus === 'pending';

            return (
              <Card key={classItem.id} className="flex flex-col hover:shadow-xl transition-shadow duration-300 ease-in-out">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-xl">{classItem.name}</CardTitle>
                    {getClassStatusIcon(currentStatus)}
                  </div>
                  <CardDescription>
                    {classItem.teacher_name} - {classItem.location} <br/>
                    {classItem.day_of_week} at {classItem.time}
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex-grow">
                  {currentStatus === 'present' && <Badge variant="default" className="bg-primary text-primary-foreground hover:bg-primary/90">Present</Badge>}
                  {currentStatus === 'absent' && <Badge variant="destructive">Absent</Badge>}
                  {currentStatus === 'late' && <Badge variant="secondary" className="bg-accent text-accent-foreground hover:bg-accent/90">Late</Badge>}
                  {currentStatus === 'pending' && isMarkable && <Badge variant="outline">Awaiting Action</Badge>}
                </CardContent>
                <CardFooter className={cn("grid grid-cols-1 sm:grid-cols-3 gap-2 pt-4 w-full")}>
                  {isMarkable ? (
                    <>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="destructive" size="sm" className="text-xs px-2 h-8 w-full hover:bg-destructive/80 transition-colors" disabled={isLoadingBiometric}>
                            <XCircle className="mr-1.5 h-3 w-3" /> Mark Absent
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Are you sure you're absent?</AlertDialogTitle>
                            <AlertDialogDescription>
                              Marking yourself absent for {classItem.name}. This action will be recorded.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleMarkAttendance(classItem.id, 'absent')}>
                              Confirm Absent
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                      <Button
                        onClick={() => handleMarkAttendance(classItem.id, 'present')}
                        size="sm"
                        className="bg-primary text-primary-foreground hover:bg-primary/80 transition-colors text-xs px-2 h-8 w-full"
                        disabled={isLoadingBiometric}
                      >
                        <CheckCircle className="mr-1.5 h-3 w-3" /> Mark Present
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-xs px-2 h-8 w-full hover:bg-accent hover:text-accent-foreground transition-colors"
                        onClick={() => handleBiometricMarkAttendance(classItem.id)}
                        disabled={isLoadingBiometric}
                      >
                        {isLoadingBiometric ? (
                          <Loader2 className="mr-1.5 h-3 w-3 animate-spin" />
                        ) : (
                          <Fingerprint className="mr-1.5 h-3 w-3" />
                        )}
                        Biometrics
                      </Button>
                    </>
                  ) : (
                    <Button disabled size="sm" className="w-full sm:col-span-3 text-xs px-3 h-9">
                      {currentStatus !== 'pending' ? 'Attendance Marked' : 'Not Active Time'}
                    </Button>
                  )}
                </CardFooter>
              </Card>
            );
          })}
        </div>

        {classes.length === 0 && (
          <Card className="hover:shadow-lg transition-shadow duration-300 ease-in-out">
            <CardHeader className="text-center items-center">
              <CardTitle>No Classes Available</CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <p className="text-muted-foreground">It looks like there are no classes currently set up in the system. Please check back later, or if you are an admin, add classes through the admin portal.</p>
              <div className="flex justify-center items-center mt-6">
                <CalendarCheck2 className="h-24 w-24 text-primary/50" />
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </AppShell>
  );
}
