
"use client";

import { useState, useEffect } from 'react';
import type { Class, AttendanceRecord, ClassScheduleEntry } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle, XCircle, Clock, AlertTriangle, CalendarCheck2, Users, Hourglass, Fingerprint, Loader2 } from 'lucide-react'; // Added Fingerprint and Loader2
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

     // --- WebAuthn Simulation ---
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
        // 2. Simulate backend challenge fetch (Replace with actual fetch in real app)
        const challenge = new Uint8Array(32); // Placeholder challenge
        window.crypto.getRandomValues(challenge);

        // 3. Prepare publicKeyCredentialRequestOptions
        // In a real app, allowCredentials would come from previously registered credentials
        const publicKeyCredentialRequestOptions: PublicKeyCredentialRequestOptions = {
           challenge: challenge,
           rpId: window.location.hostname, // Important: Must match domain
           allowCredentials: [], // Needs actual registered credential IDs
           userVerification: 'preferred', // Request user verification (e.g., fingerprint, face)
           timeout: 60000,
        };

       toast({
         title: 'Biometric Prompt Simulation',
         description: 'In a real app, your browser would now prompt for Face ID/Fingerprint.',
       });

       // 4. Simulate navigator.credentials.get() - THIS IS THE SIMULATION PART
       // In a real app: const credential = await navigator.credentials.get({ publicKey: publicKeyCredentialRequestOptions });
       // Then, send credential response to backend for verification.
       await new Promise(resolve => setTimeout(resolve, 2500)); // Simulate delay

       // 5. Simulate successful verification
       console.log(`Simulated WebAuthn success for class ${classId}`);
       // Mark attendance as present on successful "authentication"
       handleMarkAttendance(classId, 'present');
       toast({
         title: 'Biometric Attendance Marked (Simulated)',
         description: `Successfully marked present for ${className} using simulated biometrics.`,
       });

     } catch (error: any) {
        console.error('Simulated WebAuthn error:', error);
        let description = 'An error occurred during biometric authentication.';
        if (error.name === 'NotAllowedError') {
           description = 'Biometric authentication was cancelled or timed out.';
        } else if (error.name === 'SecurityError') {
            description = 'Biometric authentication failed due to a security policy on this domain.';
        } else if (!publicKeyCredentialRequestOptions.allowCredentials?.length) {
           // This specific error is likely in our simulation because we don't have registered credentials
           description = 'Biometric authentication requires prior registration (simulation limitation).';
        }

        toast({
           title: 'Biometric Authentication Failed',
           description: description,
           variant: 'destructive',
        });
     } finally {
        setBiometricLoading(prev => ({ ...prev, [classId]: false }));
     }
     // --- End WebAuthn Simulation ---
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
        <Card>
          <CardHeader className="items-center border-b pb-4">
            <CardTitle>Overall Attendance Progress</CardTitle>
            <CardDescription className="text-center">Track how many classes you've marked attendance for today.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center pt-6">
            <Progress value={overallProgress} className="w-full max-w-md h-4" />
            <p className="text-sm text-muted-foreground mt-2 text-center">{Math.round(overallProgress)}% marked</p>
          </CardContent>
        </Card>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-2"> {/* Changed lg:grid-cols-3 to lg:grid-cols-2 */}
          {classes.map((classItem) => {
            const currentStatus = attendance[classItem.id] || 'pending';
            const isMarkable = isClassTime(classItem) && currentStatus === 'pending';
            const isLoadingBiometric = biometricLoading[classItem.id];

            return (
              <Card key={classItem.id} className="flex flex-col">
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
                {/* Added flex-wrap to allow buttons to wrap on smaller screens */}
                <CardFooter className="flex flex-col sm:flex-row flex-wrap justify-end gap-2 pt-4">
                  {isMarkable ? (
                    <>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="destructive" size="sm" className="text-xs px-2 h-8 flex-shrink-0" disabled={isLoadingBiometric}>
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
                      <Button
                        onClick={() => handleMarkAttendance(classItem.id, 'present')}
                        size="sm"
                        className="bg-primary text-primary-foreground hover:bg-primary/90 text-xs px-2 h-8 flex-shrink-0"
                         disabled={isLoadingBiometric}
                      >
                        <CheckCircle className="mr-1 h-3.5 w-3.5" /> Mark Present
                      </Button>
                       {/* Biometric Button */}
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-xs px-2 h-8 flex-shrink-0"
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
          <Card>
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

