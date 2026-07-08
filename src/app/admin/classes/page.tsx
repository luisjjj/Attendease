"use client";

import { useQuery, useMutation } from 'convex/react';
import { api } from '../../../../convex/_generated/api';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, MoreHorizontal, Pencil, Trash2, Loader2 } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useState } from 'react';
import { AppShell } from '@/components/layout/app-shell';

export default function ManageClassesPage() {
  const [newClassName, setNewClassName] = useState('');
  const [newClassDay, setNewClassDay] = useState<string>('');
  const [newClassTime, setNewClassTime] = useState('');
  const [newClassLocation, setNewClassLocation] = useState('');
  const [newClassTeacher, setNewClassTeacher] = useState('');
  const [isAddClassOpen, setIsAddClassOpen] = useState(false);

  const [editingClass, setEditingClass] = useState<any>(null);
  const [isEditClassOpen, setIsEditClassOpen] = useState(false);

  const classesData = useQuery(api.classes.list);
  const addClass = useMutation(api.classes.create);
  const updateClass = useMutation(api.classes.update);
  const deleteClass = useMutation(api.classes.remove);

  const handleAddClass = async () => {
    if (newClassName && newClassDay && newClassTime) {
      await addClass({
        name: newClassName,
        dayOfWeek: newClassDay as any,
        time: newClassTime,
        location: newClassLocation,
        teacherName: newClassTeacher,
      });
      setNewClassName('');
      setNewClassDay('');
      setNewClassTime('');
      setNewClassLocation('');
      setNewClassTeacher('');
      setIsAddClassOpen(false);
    }
  };

  const handleEditClass = async () => {
    if (editingClass && newClassName && newClassDay && newClassTime) {
      await updateClass({
        id: editingClass._id,
        name: newClassName,
        dayOfWeek: newClassDay as any,
        time: newClassTime,
        location: newClassLocation,
        teacherName: newClassTeacher,
      });
      setNewClassName('');
      setNewClassDay('');
      setNewClassTime('');
      setNewClassLocation('');
      setNewClassTeacher('');
      setIsEditClassOpen(false);
      setEditingClass(null);
    }
  };

  const openEditDialog = (c: any) => {
    setEditingClass(c);
    setNewClassName(c.name);
    setNewClassDay(c.dayOfWeek);
    setNewClassTime(c.time);
    setNewClassLocation(c.location);
    setNewClassTeacher(c.teacherName);
    setIsEditClassOpen(true);
  };

  const handleDeleteClass = async (classId: string) => {
    if (window.confirm('Are you sure you want to delete this class?')) {
      await deleteClass({ id: classId });
    }
  };

  if (classesData === undefined) {
    return (
      <AppShell pageTitle="Manage Classes">
        <div className="flex flex-1 items-center justify-center">
          <Loader2 className="h-16 w-16 animate-spin text-primary" />
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell pageTitle="Manage Classes">
      <div className="flex items-center justify-between mb-6">
        <p className="text-muted-foreground">Add, edit, or remove scheduled classes from the system.</p>
        <Dialog open={isAddClassOpen} onOpenChange={setIsAddClassOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" /> Add New Class
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Add New Class</DialogTitle>
              <DialogDescription>Enter the details for the new class schedule.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="className" className="text-right">Name</Label>
                <Input id="className" value={newClassName} onChange={(e) => setNewClassName(e.target.value)} className="col-span-3" />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="dayOfWeek" className="text-right">Day</Label>
                <Select value={newClassDay} onValueChange={setNewClassDay}>
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder="Select day" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Mon">Monday</SelectItem>
                    <SelectItem value="Tue">Tuesday</SelectItem>
                    <SelectItem value="Wed">Wednesday</SelectItem>
                    <SelectItem value="Thu">Thursday</SelectItem>
                    <SelectItem value="Fri">Friday</SelectItem>
                    <SelectItem value="Sat">Saturday</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="time" className="text-right">Time</Label>
                <Input id="time" type="time" value={newClassTime} onChange={(e) => setNewClassTime(e.target.value)} className="col-span-3" />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="location" className="text-right">Location</Label>
                <Input id="location" value={newClassLocation} onChange={(e) => setNewClassLocation(e.target.value)} className="col-span-3" />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="teacherName" className="text-right">Teacher</Label>
                <Input id="teacherName" value={newClassTeacher} onChange={(e) => setNewClassTeacher(e.target.value)} className="col-span-3" />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAddClassOpen(false)}>Cancel</Button>
              <Button type="submit" onClick={handleAddClass} disabled={!newClassName || !newClassDay || !newClassTime}>Save Class</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader className="border-b">
          <CardTitle>Class List</CardTitle>
          <CardDescription>A list of all currently configured classes in the system.</CardDescription>
        </CardHeader>
        <CardContent className="pt-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[250px]">Class Name</TableHead>
                <TableHead>Day</TableHead>
                <TableHead>Time</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Teacher</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {classesData.map((c) => (
                <TableRow key={c._id}>
                  <TableCell className="font-medium">{c.name}</TableCell>
                  <TableCell>{c.dayOfWeek}</TableCell>
                  <TableCell>{c.time}</TableCell>
                  <TableCell>{c.location}</TableCell>
                  <TableCell>{c.teacherName}</TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <span className="sr-only">Open menu</span>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => openEditDialog(c)}>
                          <Pencil className="mr-2 h-4 w-4" /> Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleDeleteClass(c._id)} className="text-destructive focus:text-destructive">
                          <Trash2 className="mr-2 h-4 w-4" /> Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {classesData.length === 0 && (
            <div className="text-center py-4 text-muted-foreground">No classes found. Click &quot;Add New Class&quot; to get started.</div>
          )}
        </CardContent>
      </Card>

      <Dialog open={isEditClassOpen} onOpenChange={setIsEditClassOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Edit Class</DialogTitle>
            <DialogDescription>Update the class details.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="editClassName" className="text-right">Name</Label>
              <Input id="editClassName" value={newClassName} onChange={(e) => setNewClassName(e.target.value)} className="col-span-3" />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="editDayOfWeek" className="text-right">Day</Label>
              <Select value={newClassDay} onValueChange={setNewClassDay}>
                <SelectTrigger className="col-span-3">
                  <SelectValue placeholder="Select day" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Mon">Monday</SelectItem>
                  <SelectItem value="Tue">Tuesday</SelectItem>
                  <SelectItem value="Wed">Wednesday</SelectItem>
                  <SelectItem value="Thu">Thursday</SelectItem>
                  <SelectItem value="Fri">Friday</SelectItem>
                  <SelectItem value="Sat">Saturday</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="editTime" className="text-right">Time</Label>
              <Input id="editTime" type="time" value={newClassTime} onChange={(e) => setNewClassTime(e.target.value)} className="col-span-3" />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="editLocation" className="text-right">Location</Label>
              <Input id="editLocation" value={newClassLocation} onChange={(e) => setNewClassLocation(e.target.value)} className="col-span-3" />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="editTeacher" className="text-right">Teacher</Label>
              <Input id="editTeacher" value={newClassTeacher} onChange={(e) => setNewClassTeacher(e.target.value)} className="col-span-3" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditClassOpen(false)}>Cancel</Button>
            <Button type="submit" onClick={handleEditClass} disabled={!newClassName || !newClassDay || !newClassTime}>Update Class</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
