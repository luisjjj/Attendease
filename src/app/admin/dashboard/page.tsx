
"use client";

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Users, BookOpen, Percent, TrendingUp, TrendingDown, AlertCircle, Loader2 } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { createClient } from '@/lib/supabase';

const COLORS_PIE = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))', 'hsl(var(--chart-5))'];

interface ClassRow {
  id: string;
  name: string;
  teacher_name: string;
  location: string;
  day_of_week: string;
  time: string;
}

interface StudentRow {
  id: string;
  user_id: string;
  name: string;
  email: string;
  student_id: string;
  role: string;
}

interface AttendanceRow {
  id: string;
  student_id: string;
  class_id: string;
  date: string;
  status: string;
}

interface ClassWithStats extends ClassRow {
  totalStudents: number;
  attendanceRate: number;
}

export default function AdminDashboardPage() {
  const [classesData, setClassesData] = useState<ClassWithStats[]>([]);
  const [totalStudents, setTotalStudents] = useState(0);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const { data: classes } = await supabase.from('classes').select('*');
      const { data: students } = await supabase.from('students').select('*');
      const { data: records } = await supabase.from('attendance_records').select('*');

      if (classes && students) {
        const enriched = classes.map((cls) => {
          const classRecords = records?.filter(r => r.class_id === cls.id) || [];
          const presentCount = classRecords.filter(r => r.status === 'present').length;
          const attendanceRate = classRecords.length > 0 ? Math.round((presentCount / classRecords.length) * 100) : 0;

          return {
            ...cls,
            totalStudents: students.length,
            attendanceRate,
          };
        });

        setClassesData(enriched);
        setTotalStudents(students.length);
      }

      setLoading(false);
    };

    fetchData();
  }, []);

  const overallRate = classesData.length > 0
    ? classesData.reduce((acc, c) => acc + c.attendanceRate, 0) / classesData.length
    : 0;

  const bestPerforming = classesData.length > 0
    ? classesData.reduce((best, c) => c.attendanceRate > best.attendanceRate ? c : best)
    : null;

  const lowestPerforming = classesData.length > 0
    ? classesData.reduce((lowest, c) => c.attendanceRate < lowest.attendanceRate ? c : lowest)
    : null;

  const classAttendanceChartData = classesData.map(c => ({
    name: c.name,
    Attendance: c.attendanceRate,
    Students: c.totalStudents,
  }));

  const attendanceDistributionData = [
    { name: '90-100%', value: classesData.filter(c => c.attendanceRate >= 90).length },
    { name: '80-89%', value: classesData.filter(c => c.attendanceRate >= 80 && c.attendanceRate < 90).length },
    { name: '70-79%', value: classesData.filter(c => c.attendanceRate >= 70 && c.attendanceRate < 80).length },
    { name: '<70%', value: classesData.filter(c => c.attendanceRate < 70).length },
  ].filter(d => d.value > 0);

  const chartConfig = {
    Attendance: { label: "Attendance (%)", color: "hsl(var(--chart-1))" },
    Students: { label: "Students", color: "hsl(var(--chart-2))" },
  };

  if (loading) {
    return (
      <AppShell pageTitle="Admin Dashboard - Attendance Overview">
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell pageTitle="Admin Dashboard - Attendance Overview">
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Students</CardTitle>
            <Users className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalStudents}</div>
            <p className="text-xs text-muted-foreground">Across all registered classes</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overall Attendance Rate</CardTitle>
            <Percent className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{overallRate.toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground">Average across all classes</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Top Performing Class</CardTitle>
            <TrendingUp className="h-5 w-5 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-lg font-bold">{bestPerforming?.name || 'N/A'}</div>
            <p className="text-xs text-muted-foreground">{bestPerforming?.attendanceRate || 0}% attendance</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Class Needs Attention</CardTitle>
            <TrendingDown className="h-5 w-5 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-lg font-bold">{lowestPerforming?.name || 'N/A'}</div>
            <p className="text-xs text-muted-foreground">{lowestPerforming?.attendanceRate || 0}% attendance</p>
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
