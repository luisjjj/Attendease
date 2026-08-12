
"use client";

import { useState, useEffect } from 'react';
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
import { CheckCircle, XCircle, Clock, Hourglass, ListChecks, Loader2 } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { format as formatDateFns } from 'date-fns';
import { cn } from '@/lib/utils';
import { createClient } from '@/lib/supabase';

interface StudentRow {
  id: string;
  name: string;
  email: string;
  student_id: string;
}

interface ClassRow {
  id: string;
  name: string;
  teacher_name: string;
  location: string;
}

interface AttendanceRow {
  id: string;
  student_id: string;
  class_id: string;
  date: string;
  status: 'present' | 'absent' | 'late' | 'pending';
  marked_by_student: boolean;
  notes: string | null;
}

const getStatusBadge = (status: AttendanceRow['status']) => {
  switch (status) {
    case 'present': return <Badge variant="default" className="bg-primary text-primary-foreground hover:bg-primary/90"><CheckCircle className="mr-1 h-3 w-3" />Present</Badge>;
    case 'absent': return <Badge variant="destructive"><XCircle className="mr-1 h-3 w-3" />Absent</Badge>;
    case 'late': return <Badge variant="secondary" className="bg-accent text-accent-foreground hover:bg-accent/90"><Clock className="mr-1 h-3 w-3" />Late</Badge>;
    case 'pending': return <Badge variant="outline" className="text-muted-foreground border-muted-foreground/50"><Hourglass className="mr-1 h-3 w-3" />Pending</Badge>;
    default: return <Badge variant="outline">Unknown</Badge>;
  }
};

export default function AdminRecordsPage() {
  const [records, setRecords] = useState<AttendanceRow[]>([]);
  const [filteredRecords, setFilteredRecords] = useState<AttendanceRow[]>([]);
  const [studentsMap, setStudentsMap] = useState<Record<string, StudentRow>>({});
  const [classesMap, setClassesMap] = useState<Record<string, ClassRow>>({});
  const [studentsList, setStudentsList] = useState<StudentRow[]>([]);
  const [classesList, setClassesList] = useState<ClassRow[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedClass, setSelectedClass] = useState<string>('all');
  const [selectedStudent, setSelectedStudent] = useState<string>('all');
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [selectedStatus, setSelectedStatus] = useState<string>('all');

  const supabase = createClient();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    const [recordsRes, studentsRes, classesRes] = await Promise.all([
      supabase.from('attendance_records').select('*'),
      supabase.from('students').select('*'),
      supabase.from('classes').select('*'),
    ]);

    if (recordsRes.data) setRecords(recordsRes.data as AttendanceRow[]);
    if (studentsRes.data) {
      const list = studentsRes.data as StudentRow[];
      setStudentsList(list);
      setStudentsMap(list.reduce((acc, s) => ({ ...acc, [s.id]: s }), {}));
    }
    if (classesRes.data) {
      const list = classesRes.data as ClassRow[];
      setClassesList(list);
      setClassesMap(list.reduce((acc, c) => ({ ...acc, [c.id]: c }), {}));
    }

    setLoading(false);
  };

  useEffect(() => {
    let tempRecords = [...records];
    if (selectedClass !== 'all') {
      tempRecords = tempRecords.filter(r => r.class_id === selectedClass);
    }
    if (selectedStudent !== 'all') {
      tempRecords = tempRecords.filter(r => r.student_id === selectedStudent);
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

  if (loading) {
    return (
      <AppShell pageTitle="Attendance Records">
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </AppShell>
    );
  }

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
                {classesList.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={selectedStudent} onValueChange={setSelectedStudent}>
              <SelectTrigger><SelectValue placeholder="Filter by Student" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Students</SelectItem>
                {studentsList.map(s => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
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
            <Select value={selectedStatus} onValueChange={(value) => setSelectedStatus(value)}>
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
                    <TableCell className="font-medium">{studentsMap[record.student_id]?.name || 'N/A'}</TableCell>
                    <TableCell className="hidden md:table-cell">{classesMap[record.class_id]?.name || 'N/A'}</TableCell>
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
