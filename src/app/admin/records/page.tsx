"use client";

import { useQuery, useMutation } from 'convex/react';
import { api } from '../../../../convex/_generated/api';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { AppShell } from '@/components/layout/app-shell';

export default function AdminRecordsPage() {
  const [selectedClassId, setSelectedClassId] = useState('');
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [isAddRecordOpen, setIsAddRecordOpen] = useState(false);

  const classesData = useQuery(api.classes.list);
  const studentsData = useQuery(api.students.list);
  const recordsData = useQuery(
    api.attendance.listByClass,
    selectedClassId ? { classId: selectedClassId } : "skip"
  );
  const markAttendance = useMutation(api.attendance.mark);

  const handleAddRecord = async () => {
    if (selectedClassId && selectedStudentId && selectedDate) {
      await markAttendance({
        classId: selectedClassId,
        studentId: selectedStudentId,
        date: selectedDate,
        status: "present",
      });
      setIsAddRecordOpen(false);
      setSelectedClassId('');
      setSelectedStudentId('');
      setSelectedDate(new Date().toISOString().split('T')[0]);
    }
  };

  if (classesData === undefined || studentsData === undefined) {
    return (
      <AppShell pageTitle="Attendance Records">
        <div className="flex flex-1 items-center justify-center">
          <Loader2 className="h-16 w-16 animate-spin text-primary" />
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell pageTitle="Attendance Records">
      <div className="flex items-center justify-between mb-6">
        <p className="text-muted-foreground">View and manage individual attendance entries.</p>
        <Dialog open={isAddRecordOpen} onOpenChange={setIsAddRecordOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" /> Add Manual Record
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Add Attendance Record</DialogTitle>
              <DialogDescription>Manually add an attendance record for a student in a class.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label className="text-right">Class</Label>
                <Select value={selectedClassId} onValueChange={setSelectedClassId}>
                  <SelectTrigger className="col-span-3"><SelectValue placeholder="Select Class" /></SelectTrigger>
                  <SelectContent>
                    {classesData.map((c) => (
                      <SelectItem key={c._id} value={c._id}>{c.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label className="text-right">Student</Label>
                <Select value={selectedStudentId} onValueChange={setSelectedStudentId}>
                  <SelectTrigger className="col-span-3"><SelectValue placeholder="Select Student" /></SelectTrigger>
                  <SelectContent>
                    {studentsData.map((s) => (
                      <SelectItem key={s._id} value={s._id}>{s.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label className="text-right">Date</Label>
                <input type="date" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} className="col-span-3 border rounded p-2" />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAddRecordOpen(false)}>Cancel</Button>
              <Button type="submit" onClick={handleAddRecord} disabled={!selectedClassId || !selectedStudentId || !selectedDate}>Save Record</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader className="border-b">
            <CardTitle>Filter by Class</CardTitle>
          </CardHeader>
          <CardContent className="pt-6">
            <Select value={selectedClassId} onValueChange={setSelectedClassId}>
              <SelectTrigger>
                <SelectValue placeholder="Select a class to view records" />
              </SelectTrigger>
              <SelectContent>
                {classesData.map((c) => (
                  <SelectItem key={c._id} value={c._id}>{c.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="border-b">
            <CardTitle>Attendance Log</CardTitle>
            <CardDescription>Showing records for {classesData.find(c => c._id === selectedClassId)?.name || 'selected class'}</CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            {recordsData === undefined || !selectedClassId ? (
              <div className="text-center py-4 text-muted-foreground">Please select a class to view records.</div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student ID</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recordsData.map((r) => {
                    const student = studentsData.find(s => s._id === r.studentId);
                    return (
                      <TableRow key={r._id}>
                        <TableCell>{student?.studentId || 'N/A'}</TableCell>
                        <TableCell>{student?.name || 'N/A'}</TableCell>
                        <TableCell>{r.date}</TableCell>
                        <TableCell>
                          <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                            r.status === 'present' ? 'bg-green-100 text-green-800' : 
                            r.status === 'absent' ? 'bg-red-100 text-red-800' : 
                            'bg-yellow-100 text-yellow-800'
                          }`}>
                            {r.status.charAt(0).toUpperCase() + r.status.slice(1)}
                          </span>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            )}
            {recordsData && recordsData.length === 0 && (
              <div className="text-center py-4 text-muted-foreground">No records found for this class.</div>
            )}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
