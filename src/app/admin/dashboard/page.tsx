
"use client";

import { useQuery } from 'convex/react';
import { api } from '../../../../convex/_generated/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Users, Percent, TrendingUp, TrendingDown, AlertCircle } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { Loader2 } from 'lucide-react';

const COLORS_PIE = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))', 'hsl(var(--chart-4))', 'hsl(var(--chart-5))'];

export default function AdminDashboardPage() {
  const classesData = useQuery(api.classes.list);
  const studentsData = useQuery(api.students.list);

  if (classesData === undefined || studentsData === undefined) {
    return (
      <AppShell pageTitle="Admin Dashboard - Attendance Overview">
        <div className="flex flex-1 items-center justify-center">
          <Loader2 className="h-16 w-16 animate-spin text-primary" />
        </div>
      </AppShell>
    );
  }

  const totalStudents = studentsData.length;
  const classAttendanceChartData = classesData.map(c => ({
    name: c.name,
    Attendance: 0,
    Students: 0,
  }));

  const attendanceDistributionData = [
    { name: '90-100%', value: 0 },
    { name: '80-89%', value: 0 },
    { name: '70-79%', value: 0 },
    { name: '<70%', value: 0 },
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
            <div className="text-2xl font-bold">{totalStudents}</div>
            <p className="text-xs text-muted-foreground">Across all registered classes</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Classes</CardTitle>
            <Percent className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{classesData.length}</div>
            <p className="text-xs text-muted-foreground">Active classes in system</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Top Performing Class</CardTitle>
            <TrendingUp className="h-5 w-5 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-lg font-bold">{classesData[0]?.name || 'N/A'}</div>
            <p className="text-xs text-muted-foreground">No attendance data yet</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Class Needs Attention</CardTitle>
            <TrendingDown className="h-5 w-5 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-lg font-bold">{classesData[classesData.length - 1]?.name || 'N/A'}</div>
            <p className="text-xs text-muted-foreground">No attendance data yet</p>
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
