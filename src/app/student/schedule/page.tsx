"use client";

import { useQuery } from 'convex/react';
import { api } from '../../../../convex/_generated/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Loader2 } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';

export default function StudentSchedulePage() {
  const classesData = useQuery(api.classes.list);

  if (classesData === undefined) {
    return (
      <AppShell pageTitle="Class Schedule">
        <div className="flex flex-1 items-center justify-center">
          <Loader2 className="h-16 w-16 animate-spin text-primary" />
        </div>
      </AppShell>
    );
  }

  const organizedSchedule: Record<string, typeof classesData> = {};
  const daysOrder = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  daysOrder.forEach(day => {
    const dayClasses = classesData.filter(c => c.dayOfWeek.toLowerCase() === day.toLowerCase());
    if (dayClasses.length > 0) {
      organizedSchedule[day] = dayClasses;
    }
  });

  return (
    <AppShell pageTitle="Class Schedule">
      <p className="text-muted-foreground mb-6">View all classes organized by day of the week.</p>

      <div className="space-y-6">
        {Object.keys(organizedSchedule).length === 0 ? (
          <Card>
            <CardHeader className="items-center text-center">
              <CardTitle>No Classes Found</CardTitle>
              <CardDescription>There are currently no classes in the system.</CardDescription>
            </CardHeader>
          </Card>
        ) : (
          Object.keys(organizedSchedule).map(day => (
            <Card key={day}>
              <CardHeader className="border-b">
                <CardTitle>{day}</CardTitle>
                <CardDescription>{organizedSchedule[day].length} class(es)</CardDescription>
              </CardHeader>
              <CardContent className="pt-6">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Class Name</TableHead>
                      <TableHead>Time</TableHead>
                      <TableHead>Location</TableHead>
                      <TableHead>Teacher</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {organizedSchedule[day].map(c => (
                      <TableRow key={c._id}>
                        <TableCell className="font-medium">{c.name}</TableCell>
                        <TableCell>{c.time}</TableCell>
                        <TableCell>{c.location}</TableCell>
                        <TableCell>{c.teacherName}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </AppShell>
  );
}
