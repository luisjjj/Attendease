'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle, AlertTriangle, Clock, Plus, RefreshCw } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { useAuth } from '@/providers/auth-provider';
import { useToast } from '@/hooks/use-toast';

export default function StudentDashboardPage() {
  const { currentUser } = useAuth();
  const supabase = createClient();
  const { toast } = useToast();

  const [classesData, setClassesData] = useState<any[]>([]);
  const [attendanceData, setAttendanceData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!currentUser?.email) return;
    setLoading(true);

    const fetchClasses = async () => {
      const { data: classes } = await supabase
        .from('classes')
        .select('*')
        .order('created_at', { ascending: false });
      setClassesData(classes || []);
    };

    const fetchAttendance = async () => {
      const { data: attendance } = await supabase
        .from('attendance_records')
        .select('*')
        .eq('student_id', currentUser.email)
        .order('date', { ascending: true });
      setAttendanceData(attendance || []);
    };

    fetchClasses();
    fetchAttendance();
    setLoading(false);
  }, [currentUser?.email]);

  const today = new Date().toISOString().split('T')[0];
  const attendanceRate = attendanceData.length > 0
    ? Math.round((attendanceData.filter(r => r.status === 'present').length / attendanceData.length) * 100)
    : 100;

  const todayClasses = classesData.filter(c => c.day_of_week === new Date().toLocaleDateString('en-US', { weekday: 'short' }));
  const markedToday = attendanceData.filter(r => r.date === today).length;

  const handleMark = async (classId: string) => {
    if (!currentUser?.email) return;
    try {
      const { error } = await supabase
        .from('attendance_records')
        .insert({
          student_id: currentUser.email,
          class_id: classId,
          date: today,
          status: 'present',
        });
      if (error) throw error;
      toast({ title: "Attendance Marked", description: "Attendance record created successfully." });
    } catch (e) {
      toast({ title: "Error", description: "Failed to mark attendance.", variant: "destructive" });
    }
  };

  if (loading) {
    return (
      <AppShell pageTitle="Student Dashboard">
        <div className="flex flex-1 items-center justify-center">
          <Loader2 className="h-16 w-16 animate-spin text-primary" />
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell pageTitle="Student Dashboard">
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's Classes</CardTitle>
            <CheckCircle className="h-5 w-5 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{todayClasses.length}</div>
            <p className="text-xs text-slate-500">Classes scheduled today</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Attendance Rate</CardTitle>
            <Clock className="h-5 w-5 text-slate-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{attendanceRate}%</div>
            <p className="text-xs text-slate-500">Overall attendance</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Absences</CardTitle>
            <AlertTriangle className="h-5 w-5 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{attendanceData.filter(r => r.status === 'absent').length}</div>
            <p className="text-xs text-slate-500">Total absences</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Marked Today</CardTitle>
            <Plus className="h-5 w-5 text-pink-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{markedToday}</div>
            <p className="text-xs text-slate-500">Attendance records today</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 mt-6 md:grid-cols-2">
        <Card>
          <CardHeader className="border-b">
            <CardTitle>Today's Schedule</CardTitle>
            <CardDescription>Classes scheduled for today.</CardDescription>
          </CardHeader>
          <CardContent className="pt-6 space-y-4">
            {todayClasses.length === 0 ? (
              <div className="text-center py-4 text-slate-500">No classes today.</div>
            ) : (
              todayClasses.map(c => (
                <div key={c.id} className="flex items-center justify-between p-4 bg-white/60 rounded-xl border border-slate-200/30 hover:shadow-md transition-all duration-200 hover:border-slate-300/50">
                  <div>
                    <div className="font-medium text-slate-900 dark:text-slate-50">{c.name}</div>
                    <div className="text-sm text-slate-500">{c.time} - {c.location}</div>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => handleMark(c.id)}>
                    Mark Present
                  </Button>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="border-b">
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Common tasks you might need to perform.</CardDescription>
          </CardHeader>
          <CardContent className="pt-6 flex flex-col gap-4">
            <Button className="w-full justify-start gap-2 bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow-sm hover:shadow-md transition-all duration-200">
              <AlertTriangle className="h-4 w-4" /> Report an Absence
            </Button>
            <Button className="w-full justify-start gap-2 bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-sm hover:shadow-md transition-all duration-200">
              <Clock className="h-4 w-4" /> View Full Schedule
            </Button>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
