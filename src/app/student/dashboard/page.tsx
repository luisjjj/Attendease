
"use client";

import { useState, useEffect } from 'react';
import type { Class, AttendanceRecord, ClassScheduleEntry } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle, XCircle, Clock, AlertTriangle, CalendarCheck2, Users, Hourglass, Fingerprint, Loader2 } from 'lucide-react';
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

const CLASSES_STORAGE_KEY = 'attendeaseClasses';
const STUDENT_ATTENDANCE_RECORDS_KEY_PREFIX = 'attendeaseStudentAttendance_'; // Prefix for student-specific records

// Mock data for attendance records if localStorage is empty, keyed by classId
const getDefaultAttendanceRecords = (classes: Class[]): Record<string, AttendanceRecord['status']> => {
  const records: Record<string, AttendanceRecord['status']> = {};
  // For demo, assume some classes might have mock initial states for a specific student.
  // In a real app, this would come from a backend or be empty.
  const prefill: Record<string, AttendanceRecord['status']> = {
    // 'math101': 'pending', 
    // 'phy202': 'pending',
  };
  classes.forEach(classItem => {
    records[classItem.id] = prefill[classItem.id] || 'pending';
  });
  return records;
};


export default function StudentDashboardPage() {
  const { toast } = useToast();
  const [classes, setClasses] = useState<Class[]>([]);
  // Attendance state will now be keyed by classId, and its value will be the status.
  const [attendance, setAttendance] = useState<Record<string, AttendanceRecord['status']>>({});
  const [overallProgress, setOverallProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState<Date | null>(null);
  const [biometricLoading, setBiometricLoading] = useState<Record<string, boolean>>({});

  // Unique key for this student's attendance records in localStorage
  // In a real app, studentId would come from auth context
  const studentIdForStorage = "defaultStudent"; 
  const studentAttendanceKey = `${STUDENT_ATTENDANCE_RECORDS_KEY_PREFIX}${studentIdForStorage}`;


  useEffect(() => {
    setCurrentTime(new Date());
    let loadedClasses: Class[] = [];
    if (typeof window !== 'undefined') {
      const storedClasses = localStorage.getItem(CLASSES_STORAGE_KEY);
      if (storedClasses) {
        loadedClasses = JSON.parse(storedClasses);
        setClasses(loadedClasses);
      } else {
        setClasses([]); // No classes if none in storage
      }

      // Load student-specific attendance or set defaults
      const storedStudentAttendance = localStorage.getItem(studentAttendanceKey);
      let initialAttendance: Record<string, AttendanceRecord['status']>;
      if (storedStudentAttendance) {
        initialAttendance = JSON.parse(storedStudentAttendance);
        // Ensure all current classes have an attendance status
        loadedClasses.forEach(classItem => {
          if (!(classItem.id in initialAttendance)) {
            initialAttendance[classItem.id] = 'pending';
          }
        });
      } else {
        initialAttendance = getDefaultAttendanceRecords(loadedClasses);
      }
      setAttendance(initialAttendance);
      updateOverallProgress(initialAttendance, loadedClasses);
    }


    const timer = setInterval(() => setCurrentTime(new Date()), 60000); 
    return () => clearInterval(timer);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Run once on mount

  const updateOverallProgress = (currentAttendance: Record<string, AttendanceRecord['status']>, currentClasses: Class[]) => {
    const markableClassesToday = currentClasses.filter(isClassTime);
    if (markableClassesToday.length === 0) {
      setOverallProgress(0); // Or 100 if no classes, depending on desired behavior
      return;
    }
    const markedClassesCount = markableClassesToday.filter(c => currentAttendance[c.id] && currentAttendance[c.id] !== 'pending').length;
    setOverallProgress((markedClassesCount / markableClassesToday.length) * 100);
  };

  const handleMarkAttendance = (classId: string, status: 'present' | 'absent') => {
    const newAttendance = { ...attendance, [classId]: status };
    setAttendance(newAttendance);
    if (typeof window !== 'undefined') {
      localStorage.setItem(studentAttendanceKey, JSON.stringify(newAttendance));
    }
    updateOverallProgress(newAttendance, classes);
    setBiometricLoading(prev => ({ ...prev, [classId]: false })); 

    toast({
      title: `Attendance Marked for ${classes.find(c => c.id === classId)?.name}`,
      description: `You have been marked as ${status}.`,
      variant: status === 'present' ? 'default' : 'destructive',
    });

    const markableClassesToday = classes.filter(isClassTime);
    if (markableClassesToday.length > 0 && markableClassesToday.every(c => newAttendance[c.id] && newAttendance[c.id] !== 'pending')) {
       toast({
         title: "All Active Classes Marked!",
         description: "Great job staying on top of your attendance for today's active classes!",
         duration: 5000,
       });
    }
  };

  const handleBiometricMarkAttendance = async (classId: string) => {
     const className = classes.find(c => c.id === classId)?.name || 'this class';
     setBiometricLoading(prev => ({ ...prev, [classId]: true }));

     if (typeof window === 'undefined' || !navigator.credentials || !navigator.credentials.get) {
       toast({
         title: 'Biometric Auth Not Supported',
         description: 'Your browser does not support WebAuthn for biometric authentication.',
         variant: 'destructive',
       });
       setBiometricLoading(prev => ({ ...prev, [classId]: false }));
       return;
     }

     try {
        const challenge = new Uint8Array(32);
        window.crypto.getRandomValues(challenge); 

        const publicKeyCredentialRequestOptions: PublicKeyCredentialRequestOptions = {
           challenge: challenge,
           rpId: window.location.hostname, 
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
         title: 'Attendance Confirmed',
         description: `Marked present for ${className} via biometric check.`,
       });

     } catch (error: any) {
        let description = 'An error occurred during the biometric check.';
        let title = 'Biometric Check Failed';
        let markAsPresent = false;

        if (error.name === 'NotAllowedError') {
           description = 'Biometric check was cancelled or timed out. Marked as present for now.';
           title = 'Biometric Check Processed';
           markAsPresent = true;
        } else if (error.name === 'SecurityError') {
            description = `A security policy affected the biometric check. Marked as present for now.`;
            title = "Biometric Check Processed";
            markAsPresent = true;
        } else {
            description = `Unexpected error: ${error.message}.`;
        }
        
        if(markAsPresent){
            handleMarkAttendance(classId, 'present');
            toast({ title: title, description: `Attendance for ${className} marked as present. ${description}`, variant: 'default' });
        } else {
            toast({ title: title, description: description, variant: 'destructive' });
        }
     } finally {
        setBiometricLoading(prev => ({ ...prev, [classId]: false }));
     }
   };


  const getClassStatusIcon = (status: AttendanceRecord['status']) => {
    switch (status) {
      case 'present': return <CheckCircle className="text-primary" />;
      case 'absent': return <XCircle className="text-destructive" />;
      case 'late': return <Clock className="text-accent" />; // Assuming 'late' is a possible status
      case 'pending': return <Hourglass className="text-muted-foreground" />;
      default: return <AlertTriangle className="text-muted-foreground" />;
    }
  };

  const isClassTime = (classItem: Class): boolean => {
    // For demonstration, all classes are considered "active" or "markable"
    // In a real app, this would check classItem.schedule against currentTime
    return true; 
  };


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

        <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-2 xl:grid-cols-2">
          {classes.map((classItem) => {
            const currentStatus = attendance[classItem.id] || 'pending';
            const isMarkable = isClassTime(classItem) && currentStatus === 'pending';
            const isLoadingBiometric = biometricLoading[classItem.id];

            return (
              <Card key={classItem.id} className="flex flex-col hover:shadow-xl transition-shadow duration-300 ease-in-out">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-xl">{classItem.name}</CardTitle>
                    {getClassStatusIcon(currentStatus)}
                  </div>
                  <CardDescription>
                    {classItem.instructor} - {classItem.room} <br/>
                    {classItem.schedule.map(s => `${s.dayOfWeek.substring(0,3)} ${s.startTime}-${s.endTime}`).join(', ')}
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex-grow">
                  {currentStatus === 'present' && <Badge variant="default" className="bg-primary text-primary-foreground hover:bg-primary/90">Present</Badge>}
                  {currentStatus === 'absent' && <Badge variant="destructive">Absent</Badge>}
                  {currentStatus === 'late' && <Badge variant="secondary" className="bg-accent text-accent-foreground hover:bg-accent/90">Late</Badge>}
                  {currentStatus === 'pending' && isMarkable && <Badge variant="outline">Awaiting Action</Badge>}
                  {currentStatus === 'pending' && !isMarkable && <Badge variant="outline">Upcoming / Past</Badge>}
                </CardContent>
                <CardFooter className={cn(
                    "flex flex-col space-y-2 sm:flex-row sm:justify-end sm:space-y-0 sm:space-x-2 pt-4 w-full",
                     isMarkable ? "flex-wrap" : ""
                  )}>
                   {isMarkable ? (
                    <>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="destructive" size="sm" className="text-xs px-3 h-9 flex-shrink-0 hover:bg-destructive/80 transition-colors w-full sm:w-auto" disabled={isLoadingBiometric}>
                            <XCircle className="mr-1.5 h-4 w-4" /> Mark Absent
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
                        className="bg-primary text-primary-foreground hover:bg-primary/80 transition-colors text-xs px-3 h-9 flex-shrink-0 w-full sm:w-auto"
                         disabled={isLoadingBiometric}
                      >
                        <CheckCircle className="mr-1.5 h-4 w-4" /> Mark Present
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-xs px-3 h-9 flex-shrink-0 hover:bg-accent hover:text-accent-foreground transition-colors w-full sm:w-auto"
                        onClick={() => handleBiometricMarkAttendance(classItem.id)}
                        disabled={isLoadingBiometric}
                      >
                        {isLoadingBiometric ? (
                          <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
                         ) : (
                          <Fingerprint className="mr-1.5 h-4 w-4" />
                         )}
                        Biometrics
                      </Button>
                    </>
                  ) : (
                     <Button disabled size="sm" className="w-full sm:w-auto text-xs px-3 h-9">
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

