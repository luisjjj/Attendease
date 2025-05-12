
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
import { Separator } from '@/components/ui/separator';
import { AppShell } from '@/components/layout/app-shell'; // Import AppShell to set the title
import { cn } from '@/lib/utils'; // Import cn for conditional class names

// Mock data - replace with API calls
const mockClasses: Class[] = [
  { id: 'math101', name: 'Mathematics 101', instructor: 'Dr. Emily Carter', room: 'Room A301', schedule: [{ dayOfWeek: 'Monday', startTime: '09:00', endTime: '10:30' }, { dayOfWeek: 'Wednesday', startTime: '09:00', endTime: '10:30' }] },
  { id: 'phy202', name: 'Physics for Engineers', instructor: 'Prof. Robert Davis', room: 'Lab 2B', schedule: [{ dayOfWeek: 'Tuesday', startTime: '13:00', endTime: '14:30' }, { dayOfWeek: 'Thursday', startTime: '13:00', endTime: '14:30' }] },
  { id: 'cs305', name: 'Data Structures', instructor: 'Dr. Sarah Lee', room: 'CS Building 105', schedule: [{ dayOfWeek: 'Friday', startTime: '11:00', endTime: '12:30' }] },
  { id: 'his100', name: 'World History', instructor: 'Dr. John Smith', room: 'Humanities 210', schedule: [{ dayOfWeek: 'Monday', startTime: '14:00', endTime: '15:30' }] },
  // Add a mock special event/exam
  { id: 'exam001', name: 'Midterm Exam - Physics', instructor: 'Prof. Davis', room: 'Exam Hall A', schedule: [{ dayOfWeek: 'Wednesday', startTime: '14:00', endTime: '16:00' }] },

];

const mockAttendanceRecords: AttendanceRecord[] = [
  { id: 'att1', studentId: 's123', classId: 'math101', date: new Date().toISOString().split('T')[0], status: 'pending' },
  { id: 'att2', studentId: 's123', classId: 'phy202', date: new Date().toISOString().split('T')[0], status: 'pending' },
  { id: 'att3', studentId: 's123', classId: 'exam001', date: new Date().toISOString().split('T')[0], status: 'pending' },
];


export default function StudentDashboardPage() {
  const { toast } = useToast();
  const [classes, setClasses] = useState<Class[]>([]);
  const [attendance, setAttendance] = useState<Record<string, AttendanceRecord['status']>>({});
  const [overallProgress, setOverallProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState<Date | null>(null);
  const [biometricLoading, setBiometricLoading] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setCurrentTime(new Date());
    // Fetch classes and existing attendance records
    setClasses(mockClasses);
    const initialAttendance: Record<string, AttendanceRecord['status']> = {};
    mockAttendanceRecords.forEach(record => {
      initialAttendance[record.classId] = record.status;
    });
    // Ensure all classes have an initial 'pending' status if not in mockAttendanceRecords
    mockClasses.forEach(classItem => {
        if (!initialAttendance[classItem.id]) {
            initialAttendance[classItem.id] = 'pending';
        }
    });
    setAttendance(initialAttendance);
    updateOverallProgress(initialAttendance);

    const timer = setInterval(() => setCurrentTime(new Date()), 60000); // Update time every minute
    return () => clearInterval(timer);
  }, []);

  const updateOverallProgress = (currentAttendance: Record<string, AttendanceRecord['status']>) => {
    const markedClasses = Object.values(currentAttendance).filter(status => status !== 'pending').length;
    const totalClassesForToday = mockClasses.filter(isClassTime).length; // Consider only markable classes for progress
    setOverallProgress(totalClassesForToday > 0 ? (markedClasses / totalClassesForToday) * 100 : 0);
  };

  const handleMarkAttendance = (classId: string, status: 'present' | 'absent') => {
    // Simulate API call
    const newAttendance = { ...attendance, [classId]: status };
    setAttendance(newAttendance);
    updateOverallProgress(newAttendance);
    setBiometricLoading(prev => ({ ...prev, [classId]: false })); // Stop biometric loading if applicable

    toast({
      title: `Attendance Marked for ${classes.find(c => c.id === classId)?.name}`,
      description: `You have been marked as ${status}.`,
      variant: status === 'present' ? 'default' : 'destructive',
    });

    // Check if all *markable* classes are done
    if (mockClasses.filter(isClassTime).every(c => newAttendance[c.id] && newAttendance[c.id] !== 'pending')) {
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

     // --- WebAuthn Integration ---
     // 1. Check for WebAuthn support
     if (!navigator.credentials || !navigator.credentials.get) {
       toast({
         title: 'Biometric Auth Not Supported',
         description: 'Your browser does not support WebAuthn for biometric authentication.',
         variant: 'destructive',
       });
       setBiometricLoading(prev => ({ ...prev, [classId]: false }));
       return;
     }

     try {
        // 2. Simulate fetching a challenge from the backend.
        //    In a real application, this MUST be fetched from your server.
        const challenge = new Uint8Array(32);
        window.crypto.getRandomValues(challenge); // Generate a random challenge

        // 3. Prepare publicKeyCredentialRequestOptions.
        //    IMPORTANT: allowCredentials should ideally list specific credentials
        //    registered for the user. Without a registration flow, this will be empty,
        //    and the browser *might* show a generic prompt but won't find matching keys.
        //    The `get()` call will likely fail if no credentials are registered/discoverable.
        const publicKeyCredentialRequestOptions: PublicKeyCredentialRequestOptions = {
           challenge: challenge,
           rpId: window.location.hostname, // Must match the domain where the app is hosted
           // allowCredentials: [], // Intentionally empty for demonstration. No prior registration is assumed.
           userVerification: 'preferred', // Request biometric/PIN verification
           timeout: 60000, // 60 seconds timeout
        };

       toast({
         title: 'Biometric Prompt Initiated',
         description: 'Your browser should now prompt for Face ID/Fingerprint/PIN.',
       });

       // 4. Call navigator.credentials.get() - This triggers the browser's biometric prompt.
       //    NOTE: Without prior registration, this call is expected to fail (e.g., throw NotAllowedError or SecurityError).
       //    We will catch this error but proceed to mark attendance as "present" to simulate
       //    the UI flow, acknowledging the user *attempted* the biometric check.
       //    A real implementation requires a backend to verify the assertion response.
       const credential = await navigator.credentials.get({ publicKey: publicKeyCredentialRequestOptions });

       // 5. Handle *potential* successful authentication (REAL SCENARIO - but skipped verification)
       //    If credential is not null, it means the user successfully authenticated according to the browser.
       //    Normally, you'd send this to the backend. Here, we just log and proceed.
       console.log('WebAuthn assertion successful (raw credential):', credential);
       // --> SEND credential TO BACKEND FOR VERIFICATION HERE (SKIPPED FOR DEMO) <--

       // For this example, assume success if no error was thrown.
       handleMarkAttendance(classId, 'present');
       toast({
         title: 'Biometric Attendance Recorded (Simulated)',
         description: `Successfully marked present for ${className} after biometric prompt. No actual verification performed.`,
       });

     } catch (error: any) {
        console.error('WebAuthn navigator.credentials.get() error:', error);
        let description = 'An error occurred during biometric authentication.';
        let title = 'Biometric Authentication Failed';

        // ** KEY CHANGE: Treat NotAllowedError (user cancelled, timeout, no keys) as UI success **
        if (error.name === 'NotAllowedError') {
           description = 'Authentication was cancelled, timed out, or no matching credentials were found (as expected in demo).';
           title = 'Biometric Authentication Attempted';
           // The user interacted with the prompt (or it failed because no keys were found).
           // We proceed to mark attendance for demonstration purposes.
           handleMarkAttendance(classId, 'present');
           toast({
             title: title,
             description: `Marking present for ${className} after biometric attempt. ${description}`,
             variant: 'default', // Use default variant as we are proceeding positively
           });
        } else if (error.name === 'SecurityError') {
            description = 'Biometric authentication failed due to a security policy on this domain or browser setting. Marking present anyway for demo.';
            // Still mark present for demo purposes, but acknowledge the security error.
            handleMarkAttendance(classId, 'present');
            toast({ title: title, description: description, variant: 'default' });
        } else {
           // Other unexpected errors - Treat as failure, don't mark attendance.
            description = `Unexpected error: ${error.message}`;
            toast({ title: title, description: description, variant: 'destructive' });
        }

     } finally {
        // Ensure loading state is always reset
        setBiometricLoading(prev => ({ ...prev, [classId]: false }));
     }
     // --- End WebAuthn Integration ---
   };


  const getClassStatusIcon = (status: AttendanceRecord['status']) => {
    switch (status) {
      case 'present': return <CheckCircle className="text-primary" />;
      case 'absent': return <XCircle className="text-destructive" />;
      case 'late': return <Clock className="text-accent" />;
      case 'pending': return <Hourglass className="text-muted-foreground" />;
      default: return <AlertTriangle className="text-muted-foreground" />;
    }
  };

  const isClassTime = (classItem: Class): boolean => {
    // Always return true to make all classes markable for demonstration purposes.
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

        {/* Increased grid columns for wider cards */}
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
                {/* Footer with buttons */}
                <CardFooter className={cn(
                    "flex flex-col sm:flex-row sm:justify-end gap-2 pt-4",
                    isMarkable ? "flex-wrap" : "" // Allow wrapping only when buttons are active
                  )}>
                   {isMarkable ? (
                    <>
                      {/* Mark Absent Dialog */}
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="destructive" size="sm" className="text-xs px-2 h-8 flex-shrink-0 hover:bg-destructive/80 transition-colors" disabled={isLoadingBiometric}>
                            <XCircle className="mr-1 h-3.5 w-3.5" /> Mark Absent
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
                      {/* Mark Present Button */}
                      <Button
                        onClick={() => handleMarkAttendance(classItem.id, 'present')}
                        size="sm"
                        className="bg-primary text-primary-foreground hover:bg-primary/80 transition-colors text-xs px-2 h-8 flex-shrink-0"
                         disabled={isLoadingBiometric}
                      >
                        <CheckCircle className="mr-1 h-3.5 w-3.5" /> Mark Present
                      </Button>
                       {/* Biometric Button */}
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-xs px-2 h-8 flex-shrink-0 hover:bg-accent hover:text-accent-foreground transition-colors"
                        onClick={() => handleBiometricMarkAttendance(classItem.id)}
                        disabled={isLoadingBiometric}
                      >
                        {isLoadingBiometric ? (
                          <Loader2 className="mr-1 h-3.5 w-3.5 animate-spin" />
                         ) : (
                          <Fingerprint className="mr-1 h-3.5 w-3.5" />
                         )}
                        Biometrics
                      </Button>
                    </>
                  ) : (
                     <Button disabled size="sm" className="w-full sm:w-auto text-xs px-2 h-8">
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
              <CardTitle>No Classes Today</CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <p className="text-muted-foreground">It looks like you don't have any classes scheduled for today. Enjoy your day off!</p>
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


    