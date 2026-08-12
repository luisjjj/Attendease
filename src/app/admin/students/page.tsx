
"use client";

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PlusCircle, Edit, Trash2, UsersRound, Eye, Search, Loader2 } from 'lucide-react';
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useToast } from '@/hooks/use-toast';
import { AppShell } from '@/components/layout/app-shell';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { createClient } from '@/lib/supabase';

const studentFormSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(3, "Student name must be at least 3 characters"),
  email: z.string().email("Invalid email address"),
  studentIdNumber: z.string().min(3, "Student ID must be at least 3 characters"),
});

type StudentFormData = z.infer<typeof studentFormSchema>;

interface StudentRow {
  id: string;
  user_id: string;
  name: string;
  email: string;
  student_id: string;
  role: string;
}

export default function AdminStudentsPage() {
  const [students, setStudents] = useState<StudentRow[]>([]);
  const [filteredStudents, setFilteredStudents] = useState<StudentRow[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<StudentRow | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();
  const supabase = createClient();

  const form = useForm<StudentFormData>({
    resolver: zodResolver(studentFormSchema),
    defaultValues: {
      name: '',
      email: '',
      studentIdNumber: '',
    },
  });

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    setLoading(true);
    const { data, error } = await supabase.from('students').select('*');
    if (error) {
      toast({ title: "Error", description: "Failed to load students.", variant: 'destructive' });
    } else {
      setStudents(data || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    const results = students.filter(student =>
      student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.student_id.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredStudents(results);
  }, [searchTerm, students]);

  useEffect(() => {
    if (isDialogOpen) {
      if (editingStudent) {
        form.reset({
          name: editingStudent.name,
          email: editingStudent.email,
          studentIdNumber: editingStudent.student_id,
        });
      } else {
        form.reset({ name: '', email: '', studentIdNumber: '' });
      }
    }
  }, [editingStudent, isDialogOpen, form]);

  const onSubmit = async (data: StudentFormData) => {
    setSaving(true);

    if (editingStudent) {
      const { error } = await supabase
        .from('students')
        .update({
          name: data.name,
          email: data.email,
          student_id: data.studentIdNumber,
        })
        .eq('id', editingStudent.id);

      if (error) {
        toast({ title: "Error", description: "Failed to update student.", variant: 'destructive' });
      } else {
        toast({ title: "Student Updated", description: `${data.name} has been successfully updated.` });
        await fetchStudents();
      }
    } else {
      const { error } = await supabase.from('students').insert({
        name: data.name,
        email: data.email,
        student_id: data.studentIdNumber,
        role: 'student',
      });

      if (error) {
        toast({ title: "Error", description: "Failed to add student.", variant: 'destructive' });
      } else {
        toast({ title: "Student Added", description: `${data.name} has been successfully added.` });
        await fetchStudents();
      }
    }

    setSaving(false);
    setEditingStudent(null);
    setIsDialogOpen(false);
    form.reset();
  };

  const handleEdit = (student: StudentRow) => {
    setEditingStudent(student);
    setIsDialogOpen(true);
  };

  const handleDelete = async (studentId: string) => {
    const { error } = await supabase.from('students').delete().eq('id', studentId);
    if (error) {
      toast({ title: "Error", description: "Failed to delete student.", variant: 'destructive' });
    } else {
      toast({ title: "Student Deleted", description: "The student has been successfully deleted.", variant: 'destructive' });
      await fetchStudents();
    }
  };

  if (loading) {
    return (
      <AppShell pageTitle="Manage Students">
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell pageTitle="Manage Students">
      <Dialog open={isDialogOpen} onOpenChange={(open) => { setIsDialogOpen(open); if(!open) { setEditingStudent(null); form.reset({ name: '', email: '', studentIdNumber: '' }); } }}>
        <DialogTrigger asChild>
          <Button className="mb-6 hover:bg-primary/90 transition-colors">
            <PlusCircle className="mr-2 h-4 w-4" /> Add New Student
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>{editingStudent ? 'Edit Student' : 'Add New Student'}</DialogTitle>
            <DialogDescription>
              {editingStudent ? 'Update student details.' : 'Enter new student information.'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <Label htmlFor="name">Full Name</Label>
              <Input id="name" {...form.register("name")} />
              {form.formState.errors.name && <p className="text-sm text-destructive mt-1">{form.formState.errors.name.message}</p>}
            </div>
            <div>
              <Label htmlFor="email">Email Address</Label>
              <Input id="email" type="email" {...form.register("email")} />
              {form.formState.errors.email && <p className="text-sm text-destructive mt-1">{form.formState.errors.email.message}</p>}
            </div>
            <div>
              <Label htmlFor="studentIdNumber">Student ID</Label>
              <Input id="studentIdNumber" {...form.register("studentIdNumber")} />
              {form.formState.errors.studentIdNumber && <p className="text-sm text-destructive mt-1">{form.formState.errors.studentIdNumber.message}</p>}
            </div>
            <DialogFooter>
               <DialogClose asChild>
                <Button type="button" variant="outline" onClick={() => { setEditingStudent(null); form.reset({ name: '', email: '', studentIdNumber: ''}); setIsDialogOpen(false); }} className="hover:bg-accent hover:text-accent-foreground transition-colors">Cancel</Button>
              </DialogClose>
              <Button type="submit" disabled={saving} className="hover:bg-primary/90 transition-colors">
                {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {editingStudent ? 'Save Changes' : 'Add Student'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Card className="hover:shadow-xl transition-shadow duration-300 ease-in-out">
        <CardHeader className="border-b">
          <CardTitle>Student List</CardTitle>
          <CardDescription>View, add, edit, or remove student records.</CardDescription>
          <div className="relative mt-4">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search students..."
              className="pl-8 w-full sm:w-64"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </CardHeader>
        <CardContent className="pt-6">
          {filteredStudents.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead className="hidden md:table-cell">Email</TableHead>
                  <TableHead className="hidden sm:table-cell">Student ID</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredStudents.map((student) => (
                  <TableRow key={student.id} className="hover:bg-muted/50 transition-colors">
                    <TableCell className="font-medium">{student.name}</TableCell>
                    <TableCell className="hidden md:table-cell">{student.email}</TableCell>
                    <TableCell className="hidden sm:table-cell">{student.student_id}</TableCell>
                    <TableCell className="text-right space-x-1 sm:space-x-2">
                       <Button variant="outline" size="icon" title="View Details (Placeholder)">
                          <Eye className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleEdit(student)} title="Edit" className="hover:bg-accent transition-colors">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(student.id)} title="Delete" className="hover:bg-destructive/20 transition-colors">
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center py-10">
              <UsersRound className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">
                {searchTerm ? 'No students match your search criteria.' : 'No students found. Add a new student to get started.'}
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </AppShell>
  );
}
