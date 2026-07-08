"use client";

import { useQuery, useMutation } from 'convex/react';
import { api } from '../../../../convex/_generated/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle, AlertTriangle, Clock } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { useAuth } from '@/providers/custom-auth-provider';
import { Loader2 } from 'lucide-react';

export default function StudentDashboardPage() {
  const { user } = useAuth();

  const classesData = useQuery(api.classes.list);
  const studentData = user?.id ? useQuery(api.students.getByEmail, { email: user.email }) : undefined;

  const today = new Date().toISOString().split('T')[0];
  const recordsData = useQuery(
    api.attendance.listByStudent,
    studentData?._id ? { studentId: studentData._id } : "skip"
  );

  if (classesData === undefined || studentData === undefined || recordsData === undefined) {
    return (
      <AppShell pageTitle="Student Dashboard">
        <div className="flex flex-1 items-center justify-center">
          <Loader2 className="h-16 w-16 animate-spin text-primary" />
        </div>
      </AppShell>
    );
  }

  const todayClasses = classesData.filter(c => {
    const dayOfWeek = new Date().toLocaleDateString('en-US', { weekday: 'short' });
    return c.dayOfWeek.toLowerCase() === dayOfWeek.toLowerCase();
  });

  const attendanceRate = recordsData.length > 0
    ? Math.round((recordsData.filter(r => r.status === 'present').length / recordsData.length) * 100)
    : 100;

  const markedToday = recordsData.filter(r => r.date === today).length;

  const markAttendance = useMutation(api.attendance.mark);

  const handleMark = async (classId: string) => {
    if (!studentData?._id) return;
    await markAttendance({
      classId: classId,
      studentId: studentData._id,
      date: today,
      status: "present",
    });
  };

  return (
    <AppShell pageTitle="Student Dashboard">
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today&apos;s Classes</CardTitle>
            <CheckCircle className="h-5 w-5 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{todayClasses.length}</div>
            <p className="text-xs text-muted-foreground">Classes scheduled for today</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overall Attendance</CardTitle>
            <Clock className="h-5 w-5 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{attendanceRate}%</div>
            <p className="text-xs text-muted-foreground">Across all registered classes</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Absences</CardTitle>
            <AlertTriangle className="h-5 w-5 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{recordsData.filter(r => r.status === 'absent').length}</div>
            <p className="text-xs text-muted-foreground">Total recorded absences</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Marked Today</CardTitle>
            <CheckCircle className="h-5 w-5 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{markedToday}</div>
            <p className="text-xs text-muted-foreground">Attendance records today</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 mt-6 md:grid-cols-2">
        <Card>
          <CardHeader className="border-b">
            <CardTitle>Today&apos;s Schedule</CardTitle>
            <CardDescription>Classes scheduled for today.</CardDescription>
          </CardHeader>
          <CardContent className="pt-6 space-y-4">
            {todayClasses.length === 0 ? (
              <div className="text-center py-4 text-muted-foreground">No classes today.</div>
            ) : (
              todayClasses.map(c => {
                const alreadyMarked = recordsData.some(r => r.classId === c._id && r.date === today && r.status === 'present');
                return (
                  <div key={c._id} className="flex items-center justify-between p-4 bg-background border rounded-xl shadow-sm">
                    <div>
                      <div className="font-medium">{c.name}</div>
                      <div className="text-sm text-muted-foreground">{c.time} - {c.location}</div>
                    </div>
                    <Button
                      variant={alreadyMarked ? "outline" : "default"}
                      size="sm"
                      disabled={alreadyMarked}
                      onClick={() => handleMark(c._id)}
                      className={alreadyMarked ? "border-green-200 bg-green-50 text-green-700 hover:bg-green-100" : ""}
                    >
                      {alreadyMarked ? "Present" : "Mark Present"}
                    </Button>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="border-b">
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Common tasks you might need to perform.</CardDescription>
          </CardHeader>
          <CardContent className="pt-6 flex flex-col gap-4">
            <Button className="w-full justify-start" variant="outline">
              <AlertTriangle className="mr-2 h-4 w-4" /> Report an Absence
            </Button>
            <Button className="w-full justify-start" variant="outline">
              <Clock className="mr-2 h-4 w-4" /> View Full Schedule
            </Button>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
