
"use client";

import { useState, useEffect } from 'react';
import type { AbsenceNotification } from '@/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { AlertTriangle, CheckCircle, MessageSquareWarning, CalendarX2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { AppShell } from '@/components/layout/app-shell';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from '@/hooks/use-toast';

// Mock data - replace with API calls
const mockAbsenceNotifications: AbsenceNotification[] = [
  { id: 'abs1', studentId: 's123', classId: 'math101', className: 'Mathematics 101', date: '2024-05-10', reason: 'Feeling unwell', acknowledged: false, absenceType: 'Full Day' },
  { id: 'abs2', studentId: 's123', classId: 'phy202', className: 'Physics for Engineers', date: '2024-05-12', acknowledged: true, absenceType: 'Partial Day - Late' },
  { id: 'abs3', studentId: 's123', classId: 'cs305', className: 'Data Structures', date: '2024-05-15', reason: 'Doctor\'s appointment', acknowledged: false, absenceType: 'Full Day' },
];

export default function StudentAbsencesPage() {
  const [absences, setAbsences] = useState<AbsenceNotification[]>([]);
  const { toast } = useToast();
  const [currentDate, setCurrentDate] = useState<string | null>(null);

  useEffect(() => {
    // Fetch absences
    setAbsences(mockAbsenceNotifications);
    setCurrentDate(new Date().toLocaleDateString(undefined, {
      year: 'numeric', month: 'long', day: 'numeric'
    }));
  }, []);

  const handleAcknowledge = (absenceId: string) => {
    // Simulate API call to acknowledge absence
    setAbsences(prevAbsences =>
      prevAbsences.map(absence =>
        absence.id === absenceId ? { ...absence, acknowledged: true } : absence
      )
    );
    toast({
      title: "Absence Acknowledged",
      description: "You have successfully acknowledged the absence record.",
      variant: "default",
    });
  };

  const formatDate = (dateString: string) => {
    if(!currentDate) return dateString; // fallback if currentDate is not set yet
    return new Date(dateString).toLocaleDateString(undefined, {
      year: 'numeric', month: 'long', day: 'numeric'
    });
  };

  return (
    <AppShell pageTitle="My Absences">
      <div className="space-y-6">
        {absences.length > 0 ? (
          absences.map((absence) => (
            <Card key={absence.id} className={`shadow-md ${absence.acknowledged ? 'opacity-70' : ''}`}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-xl flex items-center">
                    {absence.acknowledged ? <CheckCircle className="h-6 w-6 mr-2 text-primary" /> : <AlertTriangle className="h-6 w-6 mr-2 text-accent" />}
                    Absence for {absence.className}
                  </CardTitle>
                  <Badge variant={absence.acknowledged ? "secondary" : "default"} className={absence.acknowledged ? "" : "bg-accent text-accent-foreground"}>
                    {absence.acknowledged ? 'Acknowledged' : 'Needs Acknowledgement'}
                  </Badge>
                </div>
                <CardDescription>
                  Date: {formatDate(absence.date)} | Type: {absence.absenceType}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {absence.reason && <p className="text-sm text-muted-foreground">Reason: {absence.reason}</p>}
                {!absence.reason && <p className="text-sm text-muted-foreground italic">No reason provided.</p>}
              </CardContent>
              {!absence.acknowledged && (
                <CardFooter>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button className="w-full sm:w-auto">
                        <MessageSquareWarning className="mr-2 h-4 w-4" /> Acknowledge Absence
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Acknowledge Absence?</AlertDialogTitle>
                        <AlertDialogDescription>
                          By acknowledging this absence for {absence.className} on {formatDate(absence.date)}, you confirm you have seen this record.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={() => handleAcknowledge(absence.id)}>
                          Confirm Acknowledgement
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </CardFooter>
              )}
            </Card>
          ))
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>No Absences Recorded</CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <CalendarX2 className="h-24 w-24 text-primary/50 mx-auto mb-4" />
              <p className="text-muted-foreground">Great job! You have no recorded absences. Keep up the excellent attendance!</p>
            </CardContent>
          </Card>
        )}
      </div>
    </AppShell>
  );
}

