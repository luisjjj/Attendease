
"use client";
import { useState, useEffect } from 'react';
import type { Class, ClassScheduleEntry } from '@/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { CalendarDays, Clock, MapPin, User } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';

const CLASSES_STORAGE_KEY = 'attendeaseClasses';

type OrganizedSchedule = {
  [day in ClassScheduleEntry['dayOfWeek']]?: (Class & { scheduleEntry: ClassScheduleEntry })[];
};

const daysOrder: ClassScheduleEntry['dayOfWeek'][] = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export default function StudentSchedulePage() {
  const [schedule, setSchedule] = useState<OrganizedSchedule>({});
  const [allClasses, setAllClasses] = useState<Class[]>([]);

  useEffect(() => {
    let loadedClasses: Class[] = [];
    if (typeof window !== 'undefined') {
      const storedClasses = localStorage.getItem(CLASSES_STORAGE_KEY);
      if (storedClasses) {
        loadedClasses = JSON.parse(storedClasses);
        setAllClasses(loadedClasses);
      }
    }

    const organized: OrganizedSchedule = {};
    loadedClasses.forEach(classItem => {
      if (classItem.schedule && Array.isArray(classItem.schedule)) { // Ensure schedule exists and is an array
        classItem.schedule.forEach(entry => {
          if (!organized[entry.dayOfWeek]) {
            organized[entry.dayOfWeek] = [];
          }
          organized[entry.dayOfWeek]!.push({ ...classItem, scheduleEntry: entry });
        });
      }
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
        {Object.keys(schedule).length === 0 && allClasses.length === 0 && (
           <Card className="hover:shadow-lg transition-shadow duration-300">
            <CardHeader>
              <CardTitle>No Classes Scheduled</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">Your class schedule is currently empty. This might be because no classes have been added to the system yet. Please check back later or contact administration if you believe this is an error.</p>
              <div className="flex justify-center mt-6">
                <CalendarDays className="h-24 w-24 text-primary/30" />
              </div>
            </CardContent>
          </Card>
        )}
         {Object.keys(schedule).length === 0 && allClasses.length > 0 && (
           <Card className="hover:shadow-lg transition-shadow duration-300">
            <CardHeader>
              <CardTitle>No Classes Scheduled For You</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">While there are classes in the system, none appear to be on your schedule currently. Please check back later or contact administration if you believe this is an error.</p>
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

