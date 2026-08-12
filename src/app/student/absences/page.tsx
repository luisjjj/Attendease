"use client";

import { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { AlertTriangle, CheckCircle, MessageSquareWarning, CalendarX2, Loader2, Plus } from 'lucide-react';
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { createClient } from '@/lib/supabase';
import { useAuth } from '@/providers/auth-provider';

interface DbAbsence {
  id: string;
  student_id: string;
  class_id: string;
  date: string;
  reason: string | null;
  acknowledged: boolean;
  absence_type: string;
  classes?: { name: string } | null;
}

export default function StudentAbsencesPage() {
  const { currentUser, loading: authLoading } = useAuth();
  const supabase = createClient();
  const { toast } = useToast();

  const [absences, setAbsences] = useState<DbAbsence[]>([]);
  const [loading, setLoading] = useState(true);
  const [reportDialogOpen, setReportDialogOpen] = useState(false);
  const [reportClassId, setReportClassId] = useState('');
  const [reportReason, setReportReason] = useState('');
  const [reportAbsenceType, setReportAbsenceType] = useState<'Full Day' | 'Partial Day - Late' | 'Partial Day - Left Early'>('Full Day');
  const [reportDate, setReportDate] = useState(new Date().toISOString().split('T')[0]);
  const [submitting, setSubmitting] = useState(false);

  const loadAbsences = useCallback(async () => {
    if (!currentUser?.email) return;

    const { data: student } = await supabase
      .from('students')
      .select('id')
      .eq('email', currentUser.email)
      .single();

    if (!student) { setLoading(false); return; }

    const { data } = await supabase
      .from('absence_notifications')
      .select('*, classes(name)')
      .eq('student_id', student.id)
      .order('date', { ascending: false });

    if (data) setAbsences(data);
    setLoading(false);
  }, [currentUser?.email]);

  useEffect(() => {
    if (!authLoading) loadAbsences();
  }, [authLoading, loadAbsences]);

  const handleAcknowledge = async (absenceId: string) => {
    const { error } = await supabase
      .from('absence_notifications')
      .update({ acknowledged: true })
      .eq('id', absenceId);

    if (!error) {
      setAbsences(prev =>
        prev.map(a => a.id === absenceId ? { ...a, acknowledged: true } : a)
      );
      toast({
        title: "Absence Acknowledged",
        description: "You have successfully acknowledged the absence record.",
        variant: "default",
      });
    }
  };

  const handleReportAbsence = async () => {
    if (!currentUser?.email || !reportClassId) return;
    setSubmitting(true);

    const { data: student } = await supabase
      .from('students')
      .select('id')
      .eq('email', currentUser.email)
      .single();

    if (!student) { setSubmitting(false); return; }

    const { error } = await supabase
      .from('absence_notifications')
      .insert({
        student_id: student.id,
        class_id: reportClassId,
        date: reportDate,
        reason: reportReason || null,
        absence_type: reportAbsenceType,
        acknowledged: false,
      });

    if (!error) {
      toast({
        title: "Absence Reported",
        description: "Your absence has been submitted for review.",
        variant: "default",
      });
      setReportDialogOpen(false);
      setReportClassId('');
      setReportReason('');
      setReportAbsenceType('Full Day');
      setReportDate(new Date().toISOString().split('T')[0]);
      await loadAbsences();
    }
    setSubmitting(false);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString(undefined, {
      year: 'numeric', month: 'long', day: 'numeric'
    });
  };

  if (authLoading || loading) {
    return (
      <AppShell pageTitle="My Absences">
        <div className="flex items-center justify-center min-h-[400px]">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell pageTitle="My Absences">
      <div className="space-y-6">
        <div className="flex justify-end">
          <Dialog open={reportDialogOpen} onOpenChange={setReportDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" /> Report Absence
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Report New Absence</DialogTitle>
                <DialogDescription>
                  Fill in the details below to report an absence.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Date</label>
                  <Input
                    type="date"
                    value={reportDate}
                    onChange={(e) => setReportDate(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Absence Type</label>
                  <select
                    value={reportAbsenceType}
                    onChange={(e) => setReportAbsenceType(e.target.value as any)}
                    className="w-full border rounded-md px-3 py-2 text-sm bg-background"
                  >
                    <option value="Full Day">Full Day</option>
                    <option value="Partial Day - Late">Partial Day - Late</option>
                    <option value="Partial Day - Left Early">Partial Day - Left Early</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Reason (optional)</label>
                  <Textarea
                    placeholder="Describe the reason for your absence..."
                    value={reportReason}
                    onChange={(e) => setReportReason(e.target.value)}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setReportDialogOpen(false)}>Cancel</Button>
                <Button onClick={handleReportAbsence} disabled={submitting}>
                  {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Submit Report
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {absences.length > 0 ? (
          absences.map((absence) => (
            <Card key={absence.id} className={`shadow-md ${absence.acknowledged ? 'opacity-70' : ''}`}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-xl flex items-center">
                    {absence.acknowledged ? <CheckCircle className="h-6 w-6 mr-2 text-primary" /> : <AlertTriangle className="h-6 w-6 mr-2 text-accent" />}
                    Absence for {absence.classes?.name || 'Unknown Class'}
                  </CardTitle>
                  <Badge variant={absence.acknowledged ? "secondary" : "default"} className={absence.acknowledged ? "" : "bg-accent text-accent-foreground"}>
                    {absence.acknowledged ? 'Acknowledged' : 'Needs Acknowledgement'}
                  </Badge>
                </div>
                <CardDescription>
                  Date: {formatDate(absence.date)} | Type: {absence.absence_type}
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
                          By acknowledging this absence for {absence.classes?.name || 'this class'} on {formatDate(absence.date)}, you confirm you have seen this record.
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
