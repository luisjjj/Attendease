
"use client";

import { useState, useEffect } from 'react';
import type { Class, StudentAttendanceSummary } from '@/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Users, BookOpen, Percent, TrendingUp, TrendingDown, AlertCircle } from 'lucide-react'; // Changed BookOpenText to BookOpen
import { AppShell } from '@/components/layout/app-shell';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';

// Mock data - replace with API calls
const mockClasses: Class[] = [
  { id: 'math101', name: 'Mathematics 101', instructor: 'Dr. Carter', room: 'A301', schedule: [], totalStudents: 30, attendanceRate: 92 },
  { id: 'phy202', name: 'Physics for Engineers', instructor: 'Prof. Davis', room: 'Lab 2B', schedule: [], totalStudents: 25, attendanceRate: 88 },
  { id: 'cs305', name: 'Data Structures', instructor: 'Dr. Lee', room: 'CS105', schedule: [], totalStudents: 40, attendanceRate: 95 },
  { id: 'his100', name: 'World History', instructor: 'Dr. Smith', room: 'Hum210', schedule: [], totalStudents: 35, attendanceRate: 78 },
];

const mockOverallAttendance = {
  totalStudents: 130,
  overallRate: 88.25,
  bestPerformingClass: { name: 'Data Structures', rate: 95 },
  lowestPerformingClass: { name: 'World History', rate: 78 },
};

const mockStudentAttendance: StudentAttendanceSummary[] = [
  { student: { id: 's001', name: 'Alice Wonderland', email: '', studentIdNumber: '' }, classId: 'math101', className: 'Math', presentCount: 28, absentCount: 2, lateCount: 0, overallAttendance: 93.3 },
  { student: { id: 's002', name: 'Bob The Builder', email: '', studentIdNumber: '' }, classId: 'math101', className: 'Math', presentCount: 25, absentCount: 5, lateCount: 0, overallAttendance: 83.3 },
  // ... more student data
];

const COLORS_PIE = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))', 'hsl(var(--chart-5))'];

export default function AdminDashboardPage() {
  const [classesData, setClassesData] = useState<Class[]>([]);
  const [overallStats, setOverallStats] = useState(mockOverallAttendance);

  useEffect(() => {
    // Fetch data
    setClassesData(mockClasses);
    // Simulate fetching overall stats, or calculate them client-side if needed
  }, []);

  const classAttendanceChartData = classesData.map(c => ({
    name: c.name,
    Attendance: c.attendanceRate,
    Students: c.totalStudents,
  }));
  
  const attendanceDistributionData = [
    { name: '90-100%', value: classesData.filter(c => c.attendanceRate && c.attendanceRate >= 90).length },
    { name: '80-89%', value: classesData.filter(c => c.attendanceRate && c.attendanceRate >= 80 && c.attendanceRate < 90).length },
    { name: '70-79%', value: classesData.filter(c => c.attendanceRate && c.attendanceRate >= 70 && c.attendanceRate < 80).length },
    { name: '<70%', value: classesData.filter(c => c.attendanceRate && c.attendanceRate < 70).length },
  ].filter(d => d.value > 0);

  const chartConfig = {
    Attendance: { label: "Attendance (%)", color: "hsl(var(--chart-1))" },
    Students: { label: "Students", color: "hsl(var(--chart-2))" },
  };


  return (
    <AppShell pageTitle="Admin Dashboard - Attendance Overview">
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Students</CardTitle>
            <Users className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{overallStats.totalStudents}</div>
            <p className="text-xs text-muted-foreground">Across all registered classes</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overall Attendance Rate</CardTitle>
            <Percent className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{overallStats.overallRate.toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground">Average across all classes</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Top Performing Class</CardTitle>
            <TrendingUp className="h-5 w-5 text-primary" /> 
          </CardHeader>
          <CardContent>
            <div className="text-lg font-bold">{overallStats.bestPerformingClass.name}</div>
            <p className="text-xs text-muted-foreground">{overallStats.bestPerformingClass.rate}% attendance</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Class Needs Attention</CardTitle>
            <TrendingDown className="h-5 w-5 text-destructive" /> 
          </CardHeader>
          <CardContent>
            <div className="text-lg font-bold">{overallStats.lowestPerformingClass.name}</div>
            <p className="text-xs text-muted-foreground">{overallStats.lowestPerformingClass.rate}% attendance</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 mt-6 md:grid-cols-2">
        <Card>
          <CardHeader className="border-b">
            <CardTitle>Class Attendance Rates</CardTitle>
            <CardDescription>Attendance percentage for each class.</CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <ChartContainer config={chartConfig} className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={classAttendanceChartData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" tickFormatter={(value) => value.substring(0,10) + (value.length > 10 ? '...' : '')} />
                  <YAxis yAxisId="left" orientation="left" stroke="hsl(var(--chart-1))" />
                  <YAxis yAxisId="right" orientation="right" stroke="hsl(var(--chart-2))" />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Legend />
                  <Bar yAxisId="left" dataKey="Attendance" fill="hsl(var(--chart-1))" radius={[4, 4, 0, 0]} />
                  <Bar yAxisId="right" dataKey="Students" fill="hsl(var(--chart-2))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="border-b">
            <CardTitle>Attendance Rate Distribution</CardTitle>
            <CardDescription>How many classes fall into different attendance rate brackets.</CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center pt-6">
             <ChartContainer config={{}} className="h-[300px] w-full max-w-xs">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                    <ChartTooltip content={<ChartTooltipContent hideLabel />} />
                    <Pie
                        data={attendanceDistributionData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        outerRadius={100}
                        labelLine={false}
                        label={({ cx, cy, midAngle, innerRadius, outerRadius, percent, index, name }) => {
                            const RADIAN = Math.PI / 180;
                            const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
                            const x = cx + radius * Math.cos(-midAngle * RADIAN);
                            const y = cy + radius * Math.sin(-midAngle * RADIAN);
                            return (
                                <text x={x} y={y} fill="hsl(var(--card-foreground))" textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central" fontSize="10px">
                                {`${name} (${(percent * 100).toFixed(0)}%)`}
                                </text>
                            );
                        }}
                    >
                        {attendanceDistributionData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS_PIE[index % COLORS_PIE.length]} />
                        ))}
                    </Pie>
                    <Legend />
                    </PieChart>
                </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>
      
      {classesData.length === 0 && (
         <Card className="mt-6">
            <CardHeader className="items-center text-center">
              <AlertCircle className="h-12 w-12 text-accent mb-2" /> 
              <CardTitle>No Data Available</CardTitle>
              <CardDescription>There is no class or attendance data to display yet. Start by adding classes and students.</CardDescription>
            </CardHeader>
          </Card>
      )}
    </AppShell>
  );
}


