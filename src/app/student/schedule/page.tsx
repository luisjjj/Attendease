"use client";

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { CalendarDays, Loader2, User, MapPin } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { createClient } from '@/lib/supabase';
import { useAuth } from '@/providers/auth-provider';

interface DbClass {
  id: string;
  name: string;
  teacher_name: string;
  location: string;
  day_of_week: string;
  time: string;
}

type OrganizedSchedule = {
  [day: string]: DbClass[];
};

const daysOrder = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export default function StudentSchedulePage() {
  const { currentUser, loading: authLoading } = useAuth();
  const supabase = createClient();
  const [schedule, setSchedule] = useState<OrganizedSchedule>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading || !currentUser?.email) return;

    const loadClasses = async () => {
      const { data: classes } = await supabase
        .from('classes')
        .select('*')
        .order('day_of_week');

      if (!classes) { setLoading(false); return; }

      const organized: OrganizedSchedule = {};
      classes.forEach((cls: DbClass) => {
        const day = cls.day_of_week;
        if (!organized[day]) organized[day] = [];
        organized[day].push(cls);
      });

      for (const day in organized) {
        organized[day].sort((a: DbClass, b: DbClass) => a.time.localeCompare(b.time));
      }

      setSchedule(organized);
      setLoading(false);
    };

    loadClasses();
  }, [currentUser?.email, authLoading]);

  if (authLoading || loading) {
    return (
      <AppShell pageTitle="My Class Schedule">
        <div className="flex items-center justify-center min-h-[400px]">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </AppShell>
    );
  }

  const hasClasses = Object.keys(schedule).length > 0;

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
                <Card key={`${classItem.id}`} className="shadow-md hover:shadow-lg transition-shadow duration-300">
                  <CardHeader>
                    <CardTitle className="text-xl text-primary">{classItem.name}</CardTitle>
                    <CardDescription className="text-sm text-muted-foreground">
                      {classItem.time}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-2 text-sm">
                    <div className="flex items-center">
                      <User className="h-4 w-4 mr-2 text-accent" />
                      <span>Instructor: {classItem.teacher_name}</span>
                    </div>
                    <div className="flex items-center">
                      <MapPin className="h-4 w-4 mr-2 text-accent" />
                      <span>Room: {classItem.location}</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        ))}
        {!hasClasses && (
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
      </div>
    </AppShell>
  );
}
