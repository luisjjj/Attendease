
"use client";

import { useState, useEffect } from 'react';
import type { AbsenceNotification, Student, Class } from '@/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { AlertTriangle, TrendingUp, TrendingDown, UserX, CalendarX2, PieChart as PieIcon } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

// Mock data - replace with API calls
const mockAbsenceData: AbsenceNotification[] = [
  { id: 'abs1', studentId: 's001', classId: 'math101', className: 'Mathematics 101', date: '2024-05-10', acknowledged: false, absenceType: 'Full Day', reason: 'Sick' },
  { id: 'abs2', studentId: 's002', classId: 'phy202', className: 'Physics for Engineers', date: '2024-05-12', acknowledged: true, absenceType: 'Partial Day - Late' },
  { id: 'abs3', studentId: 's001', classId: 'math101', className: 'Mathematics 101', date: '2024-05-17', acknowledged: false, absenceType: 'Full Day', reason: 'Appointment' },
  { id: 'abs4', studentId: 's003', classId: 'cs305', className: 'Data Structures', date: '2024-05-15', acknowledged: true, absenceType: 'Full Day' },
  { id: 'abs5', studentId: 's002', classId: 'math101', className: 'Mathematics 101', date: '2024-05-10', acknowledged: false, absenceType: 'Full Day', reason: 'Sick' },
  { id: 'abs6', studentId: 's001', classId: 'phy202', className: 'Physics for Engineers', date: '2024-05-19', acknowledged: false, absenceType: 'Partial Day - Left Early' },
];

const mockStudents: Student[] = [
  { id: 's001', name: 'Alice Wonderland', email: '', studentIdNumber: '' },
  { id: 's002', name: 'Bob The Builder', email: '', studentIdNumber: '' },
  { id: 's003', name: 'Charlie Brown', email: '', studentIdNumber: '' },
];

const mockClasses: Class[] = [
  { id: 'math101', name: 'Mathematics 101', instructor: '', room:'', schedule:[] },
  { id: 'phy202', name: 'Physics for Engineers', instructor: '', room:'', schedule:[] },
  { id: 'cs305', name: 'Data Structures', instructor: '', room:'', schedule:[] },
];

const COLORS_PIE = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))'];

export default function AbsenceAnalyticsPage() {
  const [absences, setAbsences] = useState<AbsenceNotification[]>([]);
  const [timeframe, setTimeframe] = useState<'week' | 'month' | 'semester'>('month'); // Example filter

  useEffect(() => {
    // Fetch and process absence data based on timeframe
    // For now, using all mock data
    setAbsences(mockAbsenceData);
  }, [timeframe]);

  const totalAbsences = absences.length;
  
  const absencesByClass = mockClasses.map(cls => {
    const classAbsences = absences.filter(a => a.classId === cls.id).length;
    return { name: cls.name, absences: classAbsences };
  }).filter(c => c.absences > 0).sort((a,b) => b.absences - a.absences);

  const absencesByStudent = mockStudents.map(std => {
    const studentAbsences = absences.filter(a => a.studentId === std.id).length;
    return { name: std.name, absences: studentAbsences };
  }).filter(s => s.absences > 0).sort((a,b) => b.absences - a.absences);
  
  const absenceByType = absences.reduce((acc, curr) => {
    acc[curr.absenceType] = (acc[curr.absenceType] || 0) + 1;
    return acc;
  }, {} as Record<AbsenceNotification['absenceType'], number>);

  const absenceTypeChartData = Object.entries(absenceByType).map(([name, value]) => ({ name, value }));

  const chartConfigAbsences = {
    absences: { label: "Absences", color: "hsl(var(--destructive))" }, // Using destructive color for absences
  };

  const mostAbsencesStudent = absencesByStudent.length > 0 ? absencesByStudent[0] : {name: 'N/A', absences: 0};
  const classWithMostAbsences = absencesByClass.length > 0 ? absencesByClass[0] : {name: 'N/A', absences: 0};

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
            <SelectItem value="semester">Current Semester</SelectItem>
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
            <UserX className="h-5 w-5 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-lg font-bold">{mostAbsencesStudent.name}</div>
            <p className="text-xs text-muted-foreground">{mostAbsencesStudent.absences} absences</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Class with Most Absences</CardTitle>
            <AlertTriangle className="h-5 w-5 text-orange-500" />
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
          <CardContent className="flex justify-center items-center h-[120px] pt-2"> {/* Adjusted height & padding */}
             {absenceTypeChartData.length > 0 ? (
                <ChartContainer config={{}} className="h-[100px] w-full"> {/* Adjusted chart height */}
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
                <BarChart data={absencesByStudent.slice(0,10)} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}> {/* Show top 10 */}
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
              <AlertTriangle className="h-12 w-12 text-yellow-500 mb-2 mx-auto" />
              <CardTitle>No Absence Data</CardTitle>
              <CardDescription>No absences recorded for the selected timeframe. All students are attending!</CardDescription>
            </CardHeader>
          </Card>
      )}
    </AppShell>
  );
}

