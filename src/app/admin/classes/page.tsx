
"use client";

import { useState, useEffect } from 'react';
import type { Class, ClassScheduleEntry } from '@/types';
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PlusCircle, Edit, Trash2, BookOpen, AlertTriangle } from 'lucide-react'; // Changed BookOpenText to BookOpen
import { useForm, useFieldArray, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useToast } from '@/hooks/use-toast';
import { AppShell } from '@/components/layout/app-shell';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

// Mock data - replace with API calls
const mockClassesData: Class[] = [
  { id: 'math101', name: 'Mathematics 101', instructor: 'Dr. Emily Carter', room: 'A301', schedule: [{ dayOfWeek: 'Monday', startTime: '09:00', endTime: '10:30' }, { dayOfWeek: 'Wednesday', startTime: '09:00', endTime: '10:30' }], totalStudents: 30 },
  { id: 'phy202', name: 'Physics for Engineers', instructor: 'Prof. Robert Davis', room: 'Lab 2B', schedule: [{ dayOfWeek: 'Tuesday', startTime: '13:00', endTime: '14:30' }, { dayOfWeek: 'Thursday', startTime: '13:00', endTime: '14:30' }], totalStudents: 25 },
  { id: 'cs305', name: 'Data Structures', instructor: 'Dr. Sarah Lee', room: 'CS105', schedule: [{ dayOfWeek: 'Friday', startTime: '11:00', endTime: '12:30' }], totalStudents: 40 },
];

const daysOfWeek: ClassScheduleEntry['dayOfWeek'][] = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

const scheduleEntrySchema = z.object({
  dayOfWeek: z.enum(daysOfWeek),
  startTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, "Invalid time format (HH:MM)"), // Adjusted regex for 20-23 hours
  endTime: z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, "Invalid time format (HH:MM)"), // Adjusted regex for 20-23 hours
});

const classFormSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(3, "Class name must be at least 3 characters"),
  instructor: z.string().min(3, "Instructor name must be at least 3 characters"),
  room: z.string().min(1, "Room/Location is required"),
  schedule: z.array(scheduleEntrySchema).min(1, "At least one schedule entry is required"),
});

type ClassFormData = z.infer<typeof classFormSchema>;

export default function AdminClassesPage() {
  const [classes, setClasses] = useState<Class[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingClass, setEditingClass] = useState<Class | null>(null);
  const { toast } = useToast();

  const form = useForm<ClassFormData>({
    resolver: zodResolver(classFormSchema),
    defaultValues: {
      name: '',
      instructor: '',
      room: '',
      schedule: [{ dayOfWeek: 'Monday', startTime: '09:00', endTime: '10:00' }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "schedule",
  });

  useEffect(() => {
    setClasses(mockClassesData);
  }, []);
  
  useEffect(() => {
    if (editingClass) {
      form.reset({
        id: editingClass.id,
        name: editingClass.name,
        instructor: editingClass.instructor,
        room: editingClass.room,
        schedule: editingClass.schedule.map(s => ({ dayOfWeek: s.dayOfWeek, startTime: s.startTime, endTime: s.endTime})),
      });
    } else {
      form.reset({
        name: '',
        instructor: '',
        room: '',
        schedule: [{ dayOfWeek: 'Monday', startTime: '09:00', endTime: '10:00' }],
      });
    }
  }, [editingClass, form, isDialogOpen]);


  const onSubmit = (data: ClassFormData) => {
    // Simulate API call
    if (editingClass) {
      // Update class
      setClasses(prev => prev.map(c => c.id === editingClass.id ? { ...c, ...data, id: editingClass.id } : c));
      toast({ title: "Class Updated", description: `${data.name} has been successfully updated.` });
    } else {
      // Add new class
      const newClass = { ...data, id: `class-${Date.now()}`, totalStudents: 0 }; // Mock ID and student count
      setClasses(prev => [...prev, newClass]);
      toast({ title: "Class Added", description: `${data.name} has been successfully added.` });
    }
    setEditingClass(null);
    setIsDialogOpen(false);
    form.reset();
  };

  const handleEdit = (classItem: Class) => {
    setEditingClass(classItem);
    setIsDialogOpen(true);
  };

  const handleDelete = (classId: string) => {
    // Simulate API call
    setClasses(prev => prev.filter(c => c.id !== classId));
    toast({ title: "Class Deleted", description: "The class has been successfully deleted.", variant: 'destructive' });
  };

  return (
    <AppShell pageTitle="Manage Classes">
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogTrigger asChild>
          <Button className="mb-6">
            <PlusCircle className="mr-2 h-4 w-4" /> Add New Class
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-[625px] max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingClass ? 'Edit Class' : 'Add New Class'}</DialogTitle>
            <DialogDescription>
              {editingClass ? 'Update the details of the existing class.' : 'Fill in the details for the new class.'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <Label htmlFor="name">Class Name</Label>
              <Input id="name" {...form.register("name")} />
              {form.formState.errors.name && <p className="text-sm text-destructive mt-1">{form.formState.errors.name.message}</p>}
            </div>
            <div>
              <Label htmlFor="instructor">Instructor</Label>
              <Input id="instructor" {...form.register("instructor")} />
              {form.formState.errors.instructor && <p className="text-sm text-destructive mt-1">{form.formState.errors.instructor.message}</p>}
            </div>
            <div>
              <Label htmlFor="room">Room/Location</Label>
              <Input id="room" {...form.register("room")} />
              {form.formState.errors.room && <p className="text-sm text-destructive mt-1">{form.formState.errors.room.message}</p>}
            </div>

            <div className="space-y-2">
              <Label>Schedule</Label>
              {fields.map((item, index) => (
                <div key={item.id} className="grid grid-cols-4 gap-2 items-end p-2 border rounded-md">
                  <div className="col-span-4 sm:col-span-1">
                    <Label htmlFor={`schedule.${index}.dayOfWeek`} className="text-xs">Day</Label>
                    <Controller
                      control={form.control}
                      name={`schedule.${index}.dayOfWeek`}
                      render={({ field }) => (
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <SelectTrigger id={`schedule.${index}.dayOfWeek`}>
                            <SelectValue placeholder="Select day" />
                          </SelectTrigger>
                          <SelectContent>
                            {daysOfWeek.map(day => <SelectItem key={day} value={day}>{day}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      )}
                    />
                     {form.formState.errors.schedule?.[index]?.dayOfWeek && <p className="text-sm text-destructive mt-1">{form.formState.errors.schedule?.[index]?.dayOfWeek?.message}</p>}
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <Label htmlFor={`schedule.${index}.startTime`} className="text-xs">Start Time</Label>
                    <Input id={`schedule.${index}.startTime`} type="time" {...form.register(`schedule.${index}.startTime`)} />
                    {form.formState.errors.schedule?.[index]?.startTime && <p className="text-sm text-destructive mt-1">{form.formState.errors.schedule?.[index]?.startTime?.message}</p>}
                  </div>
                  <div className="col-span-2 sm:col-span-1">
                    <Label htmlFor={`schedule.${index}.endTime`} className="text-xs">End Time</Label>
                    <Input id={`schedule.${index}.endTime`} type="time" {...form.register(`schedule.${index}.endTime`)} />
                    {form.formState.errors.schedule?.[index]?.endTime && <p className="text-sm text-destructive mt-1">{form.formState.errors.schedule?.[index]?.endTime?.message}</p>}
                  </div>
                  <div className="col-span-4 sm:col-span-1 flex justify-end">
                    <Button 
                      type="button" 
                      variant="destructive" 
                      size="sm" 
                      onClick={() => fields.length > 1 && remove(index)}
                    >
                      <Trash2 className="mr-1 h-3 w-3" /> Remove
                    </Button>
                  </div>
                </div>
              ))}
              <Button type="button" variant="outline" size="sm" onClick={() => append({ dayOfWeek: 'Monday', startTime: '09:00', endTime: '10:00' })}>
                <PlusCircle className="mr-2 h-4 w-4" /> Add Schedule Entry
              </Button>
              {form.formState.errors.schedule && typeof form.formState.errors.schedule === 'object' && !Array.isArray(form.formState.errors.schedule) && <p className="text-sm text-destructive mt-1">{form.formState.errors.schedule.message}</p>}
            </div>
            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" variant="outline" onClick={() => { setEditingClass(null); form.reset(); }}>Cancel</Button>
              </DialogClose>
              <Button type="submit">{editingClass ? 'Save Changes' : 'Add Class'}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {classes.length > 0 ? (
        <Card>
          <CardHeader className="border-b">
            <CardTitle>Existing Classes</CardTitle>
            <CardDescription>A list of all classes currently in the system.</CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead className="hidden md:table-cell">Instructor</TableHead>
                  <TableHead className="hidden sm:table-cell">Room</TableHead>
                  <TableHead className="hidden lg:table-cell">Schedule</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {classes.map((classItem) => (
                  <TableRow key={classItem.id}>
                    <TableCell className="font-medium">{classItem.name}</TableCell>
                    <TableCell className="hidden md:table-cell">{classItem.instructor}</TableCell>
                    <TableCell className="hidden sm:table-cell">{classItem.room}</TableCell>
                    <TableCell className="hidden lg:table-cell text-xs">
                      {classItem.schedule.map(s => `${s.dayOfWeek.substring(0,3)} ${s.startTime}-${s.endTime}`).join(', ')}
                    </TableCell>
                    <TableCell className="text-right space-x-2">
                      <Button variant="ghost" size="icon" onClick={() => handleEdit(classItem)}>
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(classItem.id)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      ) : (
        <Card>
            <CardHeader className="items-center text-center">
              <BookOpen className="h-16 w-16 text-primary/70 mx-auto mb-4" /> 
              <CardTitle>No Classes Found</CardTitle>
              <CardDescription>There are no classes configured in the system yet. <br/> Click the "Add New Class" button to get started.</CardDescription>
            </CardHeader>
          </Card>
      )}
    </AppShell>
  );
}

