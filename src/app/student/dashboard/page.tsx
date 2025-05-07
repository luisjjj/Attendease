
"use client";

import { useState, useEffect } from 'react';
import type { Class, AttendanceRecord } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle, XCircle, Clock, AlertTriangle, CalendarCheck2, Users, Hourglass } from 'lucide-react';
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
];

const mockAttendanceRecords: AttendanceRecord[] = [
  { id: 'att1', studentId: 's123', classId: 'math101', date: new Date().toISOString().split('T')[0], status: 'pending' },
  { id: 'att2', studentId: 's123', classId: 'phy202', date: new Date().toISOString().split('T')[0], status: 'pending' },
];


export default function StudentDashboardPage() {
  const { toast } = useToast();
  const [classes, setClasses] = useState<Class[]>([]);
  const [attendance, setAttendance] = useState<Record<string, AttendanceRecord['status']>>({});
  const [overallProgress, setOverallProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState<Date>(new Date());

  useEffect(() => {
    // Fetch classes and existing attendance records
    setClasses(mockClasses);
    const initialAttendance: Record<string, AttendanceRecord['status']> = {};
    mockAttendanceRecords.forEach(record => {
      initialAttendance[record.classId] = record.status;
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

    toast({
      title: `Attendance Marked for ${classes.find(c => c.id === classId)?.name}`,
      description: `You have been marked as ${status}.`,
      variant: status === 'present' ? 'default' : 'destructive',
      // action: <ToastAction altText="Undo">Undo</ToastAction>, // Example action
    });

    if (mockClasses.filter(isClassTime).every(c => newAttendance[c.id] && newAttendance[c.id] !== 'pending')) {
      toast({
        title: "All Active Classes Marked!",
        description: "Great job staying on top of your attendance for today's active classes!",
        duration: 5000,
      });
    }
  };
  
  const getClassStatusIcon = (status: AttendanceRecord['status']) => {
    switch (status) {
      case 'present': return <CheckCircle className="text-green-500" />;
      case 'absent': return <XCircle className="text-red-500" />;
      case 'late': return <Clock className="text-yellow-500" />;
      case 'pending': return <Hourglass className="text-gray-500" />;
      default: return <AlertTriangle className="text-gray-400" />;
    }
  };

  const isClassTime = (classItem: Class): boolean => {
    // This is a simplified check. 
    // For this example, we'll assume all classes defined in mockClasses are "markable" today
    // A real implementation would check classItem.schedule against currentTime.
    // This function needs to be robust to handle different days and times.
    // For now, let's assume all classes are for today.
    return true; 
  };


  return (
    <AppShell pageTitle="My Dashboard">
      <div className="space-y-6">
        <Card>
          <CardHeader className="items-center border-b">
            <CardTitle>Overall Attendance Progress</CardTitle>
            <CardDescription className="text-center">Track how many classes you've marked attendance for today.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center pt-6">
            <Progress value={overallProgress} className="w-full max-w-md h-4" />
            <p className="text-sm text-muted-foreground mt-2 text-center">{Math.round(overallProgress)}% marked</p>
          </CardContent>
        </Card>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {classes.map((classItem) => {
            const currentStatus = attendance[classItem.id] || 'pending';
            const isMarkable = isClassTime(classItem) && currentStatus === 'pending';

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
                  {/* Placeholder for potential class specific info or gamification element */}
                  {currentStatus === 'present' && <Badge variant="default" className="bg-green-500 hover:bg-green-600">Present</Badge>}
                  {currentStatus === 'absent' && <Badge variant="destructive">Absent</Badge>}
                  {currentStatus === 'late' && <Badge variant="secondary" className="bg-yellow-400 text-yellow-900 hover:bg-yellow-500">Late</Badge>}
                  {currentStatus === 'pending' && isMarkable && <Badge variant="outline">Awaiting Action</Badge>}
                  {currentStatus === 'pending' && !isMarkable && <Badge variant="outline">Upcoming / Past</Badge>}
                </CardContent>
                <CardFooter className="flex flex-col sm:flex-row justify-end gap-2 pt-4">
                  {isMarkable ? (
                    <>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="destructive" className="w-full sm:w-auto text-xs px-2 h-8">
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
                        className="w-full sm:w-auto bg-green-500 hover:bg-green-600 text-white text-xs px-2 h-8"
                      >
                        <CheckCircle className="mr-1 h-3.5 w-3.5" /> Mark Present
                      </Button>
                    </>
                  ) : (
                    <Button disabled size="sm" className="w-full sm:w-auto text-xs px-2 h-8"> {/* Use size="sm" or custom small style if needed */}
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

