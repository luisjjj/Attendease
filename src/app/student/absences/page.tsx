"use client";

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { CheckCircle, Loader2 } from 'lucide-react';
import { AppShell } from '@/components/layout/app-shell';
import { useAuth } from '@/providers/auth-provider';
import { useToast } from '@/hooks/use-toast';

export default function StudentAbsencesPage() {
  const { currentUser } = useAuth();
  const supabase = createClient();
  const { toast } = useToast();

  const [absencesData, setAbsencesData] = useState<any[]>([]);
  const [reason, setReason] = useState('');
  const [isReportOpen, setIsReportOpen] = useState(false);

  useEffect(() => {
    if (!currentUser?.email) return;

    const fetchAbsences = async () => {
      const { data: absences } = await supabase
        .from('absence_notifications')
        .select('*')
        .eq('student_id', currentUser.email)
        .order('date', { ascending: false });
      setAbsencesData(absences || []);
    };

    fetchAbsences();
  }, [currentUser?.email]);

  const handleReport = async () => {
    if (!currentUser?.email || !reason) return;
    try {
      await supabase
        .from('absence_notifications')
        .insert({
          student_id: currentUser.email,
          date: new Date().toISOString().split('T')[0],
          reason,
        });
      setReason('');
      setIsReportOpen(false);
      toast({ title: "Absence Reported", description: "Your absence has been reported." });
    } catch (e) {
      toast({ title: "Error", description: "Failed to report absence.", variant: "destructive" });
    }
  };

  if (absencesData.length === 0) {
    return (
      <AppShell pageTitle="Absence Notifications">
        <div className="flex flex-1 items-center justify-center">
          <Loader2 className="h-16 w-16 animate-spin text-primary" />
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell pageTitle="Absence Notifications">
      <div className="flex items-center justify-between mb-6">
        <p className="text-slate-500">View absence notifications from the admin and report your own absences.</p>
        <Dialog open={isReportOpen} onOpenChange={setIsReportOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="h-4 w-4" /> Report Absence
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Report Absence</DialogTitle>
              <DialogDescription>Please provide a reason for your absence.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="reason" className="text-right">Reason</Label>
                <Textarea id="reason" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Enter reason for absence..." className="col-span-3" />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsReportOpen(false)}>Cancel</Button>
              <Button type="submit" onClick={handleReport} disabled={!reason}>Submit Report</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader className="border-b">
          <CardTitle>Your Absence Notifications</CardTitle>
          <CardDescription>Notifications and reports regarding your attendance.</CardDescription>
        </CardHeader>
        <CardContent className="pt-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Reason</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {absencesData.map(a => (
                <TableRow key={a.id}>
                  <TableCell>{a.date}</TableCell>
                  <TableCell>{a.reason}</TableCell>
                  <TableCell>
                    <span className="text-xs text-muted-foreground">Pending</span>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </AppShell>
  );
}
