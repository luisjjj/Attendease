
"use client";

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { AlertTriangle, UserX, CalendarX2, PieChart as PieIcon, Loader2 } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { createClient } from '@/lib/supabase';

const COLORS_PIE = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))'];

interface AbsenceRow {
  id: string;
  student_id: string;
  class_id: string;
  date: string;
  reason: string | null;
  acknowledged: boolean;
  absence_type: string;
}

interface StudentRow {
  id: string;
  name: string;
}

interface ClassRow {
  id: string;
  name: string;
}

export default function AbsenceAnalyticsPage() {
  const [absences, setAbsences] = useState<AbsenceRow[]>([]);
  const [studentsMap, setStudentsMap] = useState<Record<string, StudentRow>>({});
  const [classesMap, setClassesMap] = useState<Record<string, ClassRow>>({});
  const [timeframe, setTimeframe] = useState<'week' | 'month' | 'semester'>('month');
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    fetchData();
  }, [timeframe]);

  const fetchData = async () => {
    setLoading(true);

    const now = new Date();
    let dateFilter: string | null = null;
    if (timeframe === 'week') {
      const weekAgo = new Date(now);
      weekAgo.setDate(weekAgo.getDate() - 7);
      dateFilter = weekAgo.toISOString().split('T')[0];
    } else if (timeframe === 'month') {
      const monthAgo = new Date(now);
      monthAgo.setMonth(monthAgo.getMonth() - 1);
      dateFilter = monthAgo.toISOString().split('T')[0];
    }

    let query = supabase.from('absence_notifications').select('*');
    if (dateFilter) {
      query = query.gte('date', dateFilter);
    }

    const [absencesRes, studentsRes, classesRes] = await Promise.all([
      query,
      supabase.from('students').select('id, name'),
      supabase.from('classes').select('id, name'),
    ]);

    if (absencesRes.data) setAbsences(absencesRes.data as AbsenceRow[]);
    if (studentsRes.data) setStudentsMap(studentsRes.data.reduce((acc, s) => ({ ...acc, [s.id]: s }), {}));
    if (classesRes.data) setClassesMap(classesRes.data.reduce((acc, c) => ({ ...acc, [c.id]: c }), {}));

    setLoading(false);
  };

  const totalAbsences = absences.length;

  const absencesByClass = Object.values(classesMap).map(cls => {
    const count = absences.filter(a => a.class_id === cls.id).length;
    return { name: cls.name, absences: count };
  }).filter(c => c.absences > 0).sort((a, b) => b.absences - a.absences);

  const absencesByStudent = Object.values(studentsMap).map(std => {
    const count = absences.filter(a => a.student_id === std.id).length;
    return { name: std.name, absences: count };
  }).filter(s => s.absences > 0).sort((a, b) => b.absences - a.absences);

  const absenceByType = absences.reduce((acc, curr) => {
    acc[curr.absence_type] = (acc[curr.absence_type] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const absenceTypeChartData = Object.entries(absenceByType).map(([name, value]) => ({ name, value }));

  const chartConfigAbsences = {
    absences: { label: "Absences", color: "hsl(var(--destructive))" },
  };

  const mostAbsencesStudent = absencesByStudent.length > 0 ? absencesByStudent[0] : { name: 'N/A', absences: 0 };
  const classWithMostAbsences = absencesByClass.length > 0 ? absencesByClass[0] : { name: 'N/A', absences: 0 };

  if (loading) {
    return (
      <AppShell pageTitle="Absence Analytics">
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell pageTitle="Absence Analytics">
      <div className="mb-6">
        <Select value={timeframe} onValueChange={(val) => setTimeframe(val as 'week' | 'month' | 'semester')}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Select Timeframe" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="week">Last 7 Days</SelectItem>
            <SelectItem value="month">Last 30 Days</SelectItem>
            <SelectItem value="semester">All Time</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Recorded Absences</CardTitle>
            <CalendarX2 className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalAbsences}</div>
            <p className="text-xs text-muted-foreground">In the selected timeframe</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Student with Most Absences</CardTitle>
            <UserX className="h-5 w-5 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-lg font-bold">{mostAbsencesStudent.name}</div>
            <p className="text-xs text-muted-foreground">{mostAbsencesStudent.absences} absences</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Class with Most Absences</CardTitle>
            <AlertTriangle className="h-5 w-5 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-lg font-bold">{classWithMostAbsences.name}</div>
            <p className="text-xs text-muted-foreground">{classWithMostAbsences.absences} absences</p>
          </CardContent>
        </Card>
         <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Absence Types Distribution</CardTitle>
            <PieIcon className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent className="flex justify-center items-center h-[120px] pt-2">
             {absenceTypeChartData.length > 0 ? (
                <ChartContainer config={{}} className="h-[100px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                        <ChartTooltip content={<ChartTooltipContent hideLabel />} />
                        <Pie data={absenceTypeChartData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={40}
                            labelLine={false}
                            label={({ percent, name }) => `${name.substring(0,3)}: ${(percent * 100).toFixed(0)}%`}
                            className="text-xs"
                        >
                            {absenceTypeChartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS_PIE[index % COLORS_PIE.length]} />
                            ))}
                        </Pie>
                        </PieChart>
                    </ResponsiveContainer>
                </ChartContainer>
             ) : ( <p className="text-xs text-muted-foreground text-center">No data</p> )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 mt-6 md:grid-cols-1 lg:grid-cols-2">
        <Card>
          <CardHeader className="border-b">
            <CardTitle>Absences by Class</CardTitle>
            <CardDescription>Number of absences recorded for each class.</CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <ChartContainer config={chartConfigAbsences} className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={absencesByClass} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" />
                  <YAxis dataKey="name" type="category" width={120} tickFormatter={(value) => value.substring(0,15) + (value.length > 15 ? '...' : '')} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Legend />
                  <Bar dataKey="absences" fill="hsl(var(--destructive))" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="border-b">
            <CardTitle>Absences by Student</CardTitle>
            <CardDescription>Number of absences recorded for each student.</CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
             <ChartContainer config={chartConfigAbsences} className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={absencesByStudent.slice(0,10)} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" />
                  <YAxis dataKey="name" type="category" width={120} tickFormatter={(value) => value.substring(0,15) + (value.length > 15 ? '...' : '')} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Legend />
                  <Bar dataKey="absences" fill="hsl(var(--destructive))" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>
       {absences.length === 0 && (
         <Card className="mt-6">
            <CardHeader className="items-center text-center">
              <AlertTriangle className="h-12 w-12 text-accent mb-2 mx-auto" />
              <CardTitle>No Absence Data</CardTitle>
              <CardDescription>No absences recorded for the selected timeframe. All students are attending!</CardDescription>
            </CardHeader>
          </Card>
      )}
    </AppShell>
  );
}
