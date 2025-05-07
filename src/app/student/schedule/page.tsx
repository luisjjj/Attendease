"use client";
import { useState, useEffect } from 'react';
import type { Class, ClassScheduleEntry } from '@/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { CalendarDays, Clock, MapPin, User } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';

// Mock data - replace with API calls
const mockStudentClasses: Class[] = [
  { 
    id: 'math101', 
    name: 'Mathematics 101', 
    instructor: 'Dr. Emily Carter', 
    room: 'Room A301', 
    schedule: [
      { dayOfWeek: 'Monday', startTime: '09:00', endTime: '10:30' },
      { dayOfWeek: 'Wednesday', startTime: '09:00', endTime: '10:30' }
    ] 
  },
  { 
    id: 'phy202', 
    name: 'Physics for Engineers', 
    instructor: 'Prof. Robert Davis', 
    room: 'Lab 2B', 
    schedule: [
      { dayOfWeek: 'Tuesday', startTime: '13:00', endTime: '14:30' },
      { dayOfWeek: 'Thursday', startTime: '13:00', endTime: '14:30' }
    ] 
  },
  { 
    id: 'cs305', 
    name: 'Data Structures', 
    instructor: 'Dr. Sarah Lee', 
    room: 'CS Building 105', 
    schedule: [
      { dayOfWeek: 'Friday', startTime: '11:00', endTime: '12:30' }
    ] 
  },
  { 
    id: 'his100', 
    name: 'World History', 
    instructor: 'Dr. John Smith', 
    room: 'Humanities 210', 
    schedule: [
      { dayOfWeek: 'Monday', startTime: '14:00', endTime: '15:30' }
    ] 
  },
   { 
    id: 'eng250', 
    name: 'Creative Writing', 
    instructor: 'Ms. Anya Sharma', 
    room: 'Arts Hall 101', 
    schedule: [
      { dayOfWeek: 'Tuesday', startTime: '10:00', endTime: '11:30' },
       { dayOfWeek: 'Thursday', startTime: '10:00', endTime: '11:30' }
    ] 
  },
];

type OrganizedSchedule = {
  [day in ClassScheduleEntry['dayOfWeek']]?: (Class & { scheduleEntry: ClassScheduleEntry })[];
};

const daysOrder: ClassScheduleEntry['dayOfWeek'][] = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export default function StudentSchedulePage() {
  const [schedule, setSchedule] = useState<OrganizedSchedule>({});

  useEffect(() => {
    // Fetch and organize schedule
    const organized: OrganizedSchedule = {};
    mockStudentClasses.forEach(classItem => {
      classItem.schedule.forEach(entry => {
        if (!organized[entry.dayOfWeek]) {
          organized[entry.dayOfWeek] = [];
        }
        organized[entry.dayOfWeek]!.push({ ...classItem, scheduleEntry: entry });
      });
    });

    // Sort classes within each day by start time
    for (const day in organized) {
      organized[day as ClassScheduleEntry['dayOfWeek']]?.sort((a, b) => 
        a.scheduleEntry.startTime.localeCompare(b.scheduleEntry.startTime)
      );
    }
    setSchedule(organized);
  }, []);

  return (
    <AppShell pageTitle="My Class Schedule">
      <div className="space-y-8">
        {daysOrder.map(day => schedule[day] && schedule[day]!.length > 0 && (
          <div key={day}>
            <h2 className="text-2xl font-semibold mb-4 p-3 rounded-md bg-primary/10 text-primary flex items-center shadow">
              <CalendarDays className="mr-3 h-6 w-6" /> {day}
            </h2>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {schedule[day]!.map(classItem => (
                <Card key={`${classItem.id}-${classItem.scheduleEntry.startTime}`} className="shadow-md hover:shadow-lg transition-shadow duration-300">
                  <CardHeader>
                    <CardTitle className="text-xl text-primary">{classItem.name}</CardTitle>
                    <CardDescription className="text-sm text-muted-foreground">
                      {classItem.scheduleEntry.startTime} - {classItem.scheduleEntry.endTime}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm">
                    <div className="flex items-center">
                      <User className="h-4 w-4 mr-2 text-accent" />
                      <span>Instructor: {classItem.instructor}</span>
                    </div>
                    <div className="flex items-center">
                      <MapPin className="h-4 w-4 mr-2 text-accent" />
                      <span>Room: {classItem.room}</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        ))}
        {Object.keys(schedule).length === 0 && (
           <Card>
            <CardHeader>
              <CardTitle>No Classes Scheduled</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">Your class schedule is currently empty. Please check back later or contact administration if you believe this is an error.</p>
              <div className="flex justify-center mt-6">
                <CalendarDays className="h-24 w-24 text-primary/30" />
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </AppShell>
  );
}
