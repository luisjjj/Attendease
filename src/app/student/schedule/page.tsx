"use client";

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Clock, Calendar, CheckCircle, X, Plus } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { useAuth } from '@/providers/auth-provider';
import { useToast } from '@/hooks/use-toast';

export default function StudentSchedulePage() {
  const { currentUser } = useAuth();
  const supabase = createClient();
  const { toast } = useToast();

  const [classesData, setClassesData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!currentUser?.email) return;
    setLoading(true);

    const fetchClasses = async () => {
      const { data: classes } = await supabase
        .from('classes')
        .select('*')
        .order('created_at', { ascending: false });
      setClassesData(classes || []);
    };

    fetchClasses();
    setLoading(false);
  }, [currentUser?.email]);

  if (loading) {
    return (
      <AppShell pageTitle="Class Schedule">
        <div className="flex flex-1 items-center justify-center">
          <Loader2 className="h-16 w-16 animate-spin text-primary" />
        </div>
      </AppShell>
    );
  }

  const organizedSchedule: Record<string, typeof classesData> = {};
  const daysOrder = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  daysOrder.forEach(day => {
    const dayClasses = classesData.filter(c => c.day_of_week === day);
    if (dayClasses.length > 0) {
      organizedSchedule[day] = dayClasses;
    }
  });

  return (
    <AppShell pageTitle="Class Schedule">
      <p className="text-slate-500 mb-6">View all classes organized by day of the week.</p>

      <div className="space-y-6">
        {Object.keys(organizedSchedule).length === 0 ? (
          <Card>
            <CardHeader className="items-center text-center">
              <CardTitle>No Classes Found</CardTitle>
              <CardDescription>There are currently no classes in the system.</CardDescription>
            </CardHeader>
          </Card>
        ) : (
          Object.keys(organizedSchedule).map(day => (
            <Card key={day}>
              <CardHeader className="border-b">
                <CardTitle>{day}</CardTitle>
                <CardDescription>{organizedSchedule[day].length} class(es)</CardDescription>
              </CardHeader>
              <CardContent className="pt-6">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[250px]">Class Name</TableHead>
                      <TableHead>Time</TableHead>
                      <TableHead>Location</TableHead>
                      <TableHead>Teacher</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {organizedSchedule[day].map(c => (
                      <TableRow key={c.id}>
                        <TableCell className="font-medium">{c.name}</TableCell>
                        <TableCell>{c.time}</TableCell>
                        <TableCell>{c.location}</TableCell>
                        <TableCell>{c.teacher_name}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </AppShell>
  );
}
