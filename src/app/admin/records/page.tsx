
"use client";

import { useState, useEffect } from 'react';
import type { AttendanceRecord, Student, Class } from '@/types';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableCaption,
} from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from '@/components/ui/button';
import { CheckCircle, XCircle, Clock, Hourglass, Filter, ListChecks, AlertTriangle } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { format as formatDateFns } from 'date-fns'; // Correct import
import { cn } from '@/lib/utils';


// Mock data - replace with API calls
const mockStudents: Student[] = [
  { id: 's001', name: 'Alice Wonderland', email: 'alice@example.com', studentIdNumber: 'S1001' },
  { id: 's002', name: 'Bob The Builder', email: 'bob@example.com', studentIdNumber: 'S1002' },
  { id: 's003', name: 'Charlie Brown', email: 'charlie@example.com', studentIdNumber: 'S1003' },
];

const mockClasses: Class[] = [
  { id: 'math101', name: 'Mathematics 101', instructor: 'Dr. Carter', room: 'A301', schedule: [] },
  { id: 'phy202', name: 'Physics for Engineers', instructor: 'Prof. Davis', room: 'Lab 2B', schedule: [] },
];

const mockAttendanceRecords: AttendanceRecord[] = [
  { id: 'att001', studentId: 's001', classId: 'math101', date: '2024-05-20', status: 'present', markedByStudent: true },
  { id: 'att002', studentId: 's002', classId: 'math101', date: '2024-05-20', status: 'absent', notes: 'Reported sick' },
  { id: 'att003', studentId: 's003', classId: 'math101', date: '2024-05-20', status: 'present' },
  { id: 'att004', studentId: 's001', classId: 'phy202', date: '2024-05-21', status: 'late', markedByStudent: true, notes: 'Traffic delay' },
  { id: 'att005', studentId: 's002', classId: 'phy202', date: '2024-05-21', status: 'present' },
  { id: 'att006', studentId: 's003', classId: 'phy202', date: '2024-05-21', status: 'pending' }, // Example of pending
];

const getStatusBadge = (status: AttendanceRecord['status']) => {
  switch (status) {
    case 'present': return <Badge variant="default" className="bg-primary text-primary-foreground hover:bg-primary/90"><CheckCircle className="mr-1 h-3 w-3" />Present</Badge>;
    case 'absent': return <Badge variant="destructive"><XCircle className="mr-1 h-3 w-3" />Absent</Badge>;
    case 'late': return <Badge variant="secondary" className="bg-accent text-accent-foreground hover:bg-accent/90"><Clock className="mr-1 h-3 w-3" />Late</Badge>;
    case 'pending': return <Badge variant="outline" className="text-muted-foreground border-muted-foreground/50"><Hourglass className="mr-1 h-3 w-3" />Pending</Badge>;
    default: return <Badge variant="outline">Unknown</Badge>;
  }
};

export default function AdminRecordsPage() {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [filteredRecords, setFilteredRecords] = useState<AttendanceRecord[]>([]);
  const [studentsMap, setStudentsMap] = useState<Record<string, Student>>({});
  const [classesMap, setClassesMap] = useState<Record<string, Class>>({});
  
  // Filters
  const [selectedClass, setSelectedClass] = useState<string>('all');
  const [selectedStudent, setSelectedStudent] = useState<string>('all');
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [selectedStatus, setSelectedStatus] = useState<AttendanceRecord['status'] | 'all'>('all');

  useEffect(() => {
    // Fetch data
    setRecords(mockAttendanceRecords);
    setStudentsMap(mockStudents.reduce((acc, s) => ({ ...acc, [s.id]: s }), {}));
    setClassesMap(mockClasses.reduce((acc, c) => ({ ...acc, [c.id]: c }), {}));
  }, []);

  useEffect(() => {
    let tempRecords = [...records];
    if (selectedClass !== 'all') {
      tempRecords = tempRecords.filter(r => r.classId === selectedClass);
    }
    if (selectedStudent !== 'all') {
      tempRecords = tempRecords.filter(r => r.studentId === selectedStudent);
    }
    if (selectedDate) {
      tempRecords = tempRecords.filter(r => r.date === formatDateFns(selectedDate, 'yyyy-MM-dd'));
    }
    if (selectedStatus !== 'all') {
      tempRecords = tempRecords.filter(r => r.status === selectedStatus);
    }
    setFilteredRecords(tempRecords);
  }, [records, selectedClass, selectedStudent, selectedDate, selectedStatus]);

  const clearFilters = () => {
    setSelectedClass('all');
    setSelectedStudent('all');
    setSelectedDate(undefined);
    setSelectedStatus('all');
  };

  const formatDateDisplay = (dateString: string) => {
    return formatDateFns(new Date(dateString), 'MMM dd, yyyy');
  };

  return (
    <AppShell pageTitle="Attendance Records">
      <Card>
        <CardHeader className="border-b">
          <CardTitle>Filter Attendance Records</CardTitle>
          <CardDescription>Refine the list of attendance records using the filters below.</CardDescription>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 pt-4">
            <Select value={selectedClass} onValueChange={setSelectedClass}>
              <SelectTrigger><SelectValue placeholder="Filter by Class" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Classes</SelectItem>
                {mockClasses.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={selectedStudent} onValueChange={setSelectedStudent}>
              <SelectTrigger><SelectValue placeholder="Filter by Student" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Students</SelectItem>
                {mockStudents.map(s => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
              </SelectContent>
            </Select>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant={"outline"}
                  className={cn(
                    "justify-start text-left font-normal w-full",
                    !selectedDate && "text-muted-foreground"
                  )}
                >
                  {selectedDate ? formatDateFns(selectedDate, "PPP") : <span>Pick a date</span>}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={setSelectedDate}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
            <Select value={selectedStatus} onValueChange={(value) => setSelectedStatus(value as AttendanceRecord['status'] | 'all')}>
              <SelectTrigger><SelectValue placeholder="Filter by Status" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="present">Present</SelectItem>
                <SelectItem value="absent">Absent</SelectItem>
                <SelectItem value="late">Late</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
              </SelectContent>
            </Select>
            <Button onClick={clearFilters} variant="outline" className="w-full">Clear Filters</Button>
          </div>
        </CardHeader>
        <CardContent className="pt-6">
          {filteredRecords.length > 0 ? (
            <Table>
              <TableCaption>A list of student attendance records.</TableCaption>
              <TableHeader>
                <TableRow>
                  <TableHead>Student</TableHead>
                  <TableHead className="hidden md:table-cell">Class</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="hidden sm:table-cell">Notes</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRecords.map((record) => (
                  <TableRow key={record.id}>
                    <TableCell className="font-medium">{studentsMap[record.studentId]?.name || 'N/A'}</TableCell>
                    <TableCell className="hidden md:table-cell">{classesMap[record.classId]?.name || 'N/A'}</TableCell>
                    <TableCell>{formatDateDisplay(record.date)}</TableCell>
                    <TableCell>{getStatusBadge(record.status)}</TableCell>
                    <TableCell className="hidden sm:table-cell text-xs">{record.notes || '-'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center py-10">
              <ListChecks className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">
                No attendance records match your current filters.
              </p>
              <Button onClick={clearFilters} variant="link" className="mt-2">Try clearing filters</Button>
            </div>
          )}
        </CardContent>
      </Card>
    </AppShell>
  );
}
