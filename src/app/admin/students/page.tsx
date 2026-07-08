"use client";

import { useQuery, useMutation } from 'convex/react';
import { api } from '../../../../convex/_generated/api';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, MoreHorizontal, Pencil, Trash2, Loader2 } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useState } from 'react';
import { AppShell } from '@/components/layout/app-shell';

export default function ManageStudentsPage() {
  const [newStudentName, setNewStudentName] = useState('');
  const [newStudentEmail, setNewStudentEmail] = useState('');
  const [newStudentId, setNewStudentId] = useState('');
  const [isAddStudentOpen, setIsAddStudentOpen] = useState(false);

  const [editingStudent, setEditingStudent] = useState<any>(null);
  const [isEditStudentOpen, setIsEditStudentOpen] = useState(false);

  const studentsData = useQuery(api.students.list);
  const addStudent = useMutation(api.students.create);
  const updateStudent = useMutation(api.students.update);
  const deleteStudent = useMutation(api.students.remove);

  const handleAddStudent = async () => {
    if (newStudentName && newStudentEmail && newStudentId) {
      await addStudent({
        name: newStudentName,
        email: newStudentEmail,
        studentId: newStudentId,
        role: "student",
      });
      setNewStudentName('');
      setNewStudentEmail('');
      setNewStudentId('');
      setIsAddStudentOpen(false);
    }
  };

  const handleEditStudent = async () => {
    if (editingStudent && newStudentName && newStudentEmail && newStudentId) {
      await updateStudent({
        id: editingStudent._id,
        name: newStudentName,
        email: newStudentEmail,
        studentId: newStudentId,
      });
      setNewStudentName('');
      setNewStudentEmail('');
      setNewStudentId('');
      setIsEditStudentOpen(false);
      setEditingStudent(null);
    }
  };

  const openEditDialog = (s: any) => {
    setEditingStudent(s);
    setNewStudentName(s.name);
    setNewStudentEmail(s.email);
    setNewStudentId(s.studentId);
    setIsEditStudentOpen(true);
  };

  const handleDeleteStudent = async (studentId: string) => {
    if (window.confirm('Are you sure you want to delete this student?')) {
      await deleteStudent({ id: studentId });
    }
  };

  if (studentsData === undefined) {
    return (
      <AppShell pageTitle="Manage Students">
        <div className="flex flex-1 items-center justify-center">
          <Loader2 className="h-16 w-16 animate-spin text-primary" />
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell pageTitle="Manage Students">
      <div className="flex items-center justify-between mb-6">
        <p className="text-muted-foreground">Add, edit, or remove students from the system database.</p>
        <Dialog open={isAddStudentOpen} onOpenChange={setIsAddStudentOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" /> Add New Student
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Add New Student</DialogTitle>
              <DialogDescription>Enter the details for the new student.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="studentName" className="text-right">Name</Label>
                <Input id="studentName" value={newStudentName} onChange={(e) => setNewStudentName(e.target.value)} className="col-span-3" />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="studentEmail" className="text-right">Email</Label>
                <Input id="studentEmail" type="email" value={newStudentEmail} onChange={(e) => setNewStudentEmail(e.target.value)} className="col-span-3" />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="studentId" className="text-right">Student ID</Label>
                <Input id="studentId" value={newStudentId} onChange={(e) => setNewStudentId(e.target.value)} className="col-span-3" />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAddStudentOpen(false)}>Cancel</Button>
              <Button type="submit" onClick={handleAddStudent} disabled={!newStudentName || !newStudentEmail || !newStudentId}>Save Student</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader className="border-b">
          <CardTitle>Student List</CardTitle>
          <CardDescription>A list of all students currently in the system.</CardDescription>
        </CardHeader>
        <CardContent className="pt-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[250px]">Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Student ID</TableHead>
                <TableHead>Role</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {studentsData.map((s) => (
                <TableRow key={s._id}>
                  <TableCell className="font-medium">{s.name}</TableCell>
                  <TableCell>{s.email}</TableCell>
                  <TableCell>{s.studentId}</TableCell>
                  <TableCell>{s.role}</TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <span className="sr-only">Open menu</span>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => openEditDialog(s)}>
                          <Pencil className="mr-2 h-4 w-4" /> Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleDeleteStudent(s._id)} className="text-destructive focus:text-destructive">
                          <Trash2 className="mr-2 h-4 w-4" /> Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {studentsData.length === 0 && (
            <div className="text-center py-4 text-muted-foreground">No students found. Click &quot;Add New Student&quot; to get started.</div>
          )}
        </CardContent>
      </Card>

      <Dialog open={isEditStudentOpen} onOpenChange={setIsEditStudentOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Edit Student</DialogTitle>
            <DialogDescription>Update the student details.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="editStudentName" className="text-right">Name</Label>
              <Input id="editStudentName" value={newStudentName} onChange={(e) => setNewStudentName(e.target.value)} className="col-span-3" />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="editStudentEmail" className="text-right">Email</Label>
              <Input id="editStudentEmail" type="email" value={newStudentEmail} onChange={(e) => setNewStudentEmail(e.target.value)} className="col-span-3" />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="editStudentId" className="text-right">Student ID</Label>
              <Input id="editStudentId" value={newStudentId} onChange={(e) => setNewStudentId(e.target.value)} className="col-span-3" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditStudentOpen(false)}>Cancel</Button>
            <Button type="submit" onClick={handleEditStudent} disabled={!newStudentName || !newStudentEmail || !newStudentId}>Update Student</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
