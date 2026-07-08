"use client";

import { useQuery } from 'convex/react';
import { api } from '../../../../../convex/_generated/api';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';

export default function AdminAbsencesPage() {
  const absencesData = useQuery(api.absences.listAll);
  const studentsData = useQuery(api.students.list);
  const classesData = useQuery(api.classes.list);

  if (absencesData === undefined || studentsData === undefined || classesData === undefined) {
    return (
      <AppShell pageTitle="Absence Overview">
        <div className="flex flex-1 items-center justify-center">
          <Loader2 className="h-16 w-16 animate-spin text-primary" />
        </div>
      </AppShell>
    );
  }

  const getStudentName = (studentId: string) => {
    const student = studentsData.find(s => s._id === studentId);
    return student?.name || 'Unknown Student';
  };

  const getClassName = (classId?: string) => {
    if (!classId) return 'General';
    const cls = classesData.find(c => c._id === classId);
    return cls?.name || 'Unknown Class';
  };

  return (
    <AppShell pageTitle="Absence Overview">
      <p className="text-muted-foreground mb-6">Review all absence notifications and reports from students.</p>

      <Card>
        <CardHeader className="border-b">
          <CardTitle>All Absence Notifications</CardTitle>
          <CardDescription>A list of all recorded absence notifications in the system.</CardDescription>
        </CardHeader>
        <CardContent className="pt-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Student</TableHead>
                <TableHead>Class</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Reason</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {absencesData.map((a) => (
                <TableRow key={a._id}>
                  <TableCell className="font-medium">{getStudentName(a.studentId)}</TableCell>
                  <TableCell>{getClassName(a.classId)}</TableCell>
                  <TableCell>{a.date}</TableCell>
                  <TableCell>{a.absenceType || 'Full Day'}</TableCell>
                  <TableCell>{a.reason || 'No reason provided'}</TableCell>
                  <TableCell>
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                      a.acknowledged ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {a.acknowledged ? "Acknowledged" : "Pending"}
                    </span>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {absencesData.length === 0 && (
            <div className="text-center py-4 text-muted-foreground">No absence notifications found.</div>
          )}
        </CardContent>
      </Card>
    </AppShell>
  );
}
