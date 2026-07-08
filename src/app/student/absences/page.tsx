"use client";

import { useQuery, useMutation } from 'convex/react';
import { api } from '../../../../convex/_generated/api';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, CheckCircle, Clock, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { AppShell } from '@/components/layout/app-shell';
import { useAuth } from '@/providers/custom-auth-provider';

export default function StudentAbsencesPage() {
  const { user } = useAuth();
  const studentData = user?.id ? useQuery(api.students.getByEmail, { email: user.email }) : undefined;

  const [reason, setReason] = useState('');
  const [isReportOpen, setIsReportOpen] = useState(false);

  const absencesData = useQuery(
    api.absences.listByStudent,
    studentData?._id ? { studentId: studentData._id } : "skip"
  );
  const reportAbsence = useMutation(api.absences.create);
  const acknowledgeAbsence = useMutation(api.absences.acknowledge);

  const handleReportAbsence = async () => {
    if (!studentData?._id || !reason) return;
    await reportAbsence({
      studentId: studentData._id,
      date: new Date().toISOString().split('T')[0],
      reason: reason,
    });
    setReason('');
    setIsReportOpen(false);
  };

  const handleAcknowledge = async (absenceId: string) => {
    await acknowledgeAbsence({ id: absenceId });
  };

  if (absencesData === undefined || studentData === undefined) {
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
        <p className="text-muted-foreground">View absence notifications from the admin and report your own absences.</p>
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
              <div className="grid gap-2">
                <Label htmlFor="reason">Reason</Label>
                <Textarea id="reason" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Enter reason for absence..." />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsReportOpen(false)}>Cancel</Button>
              <Button type="submit" onClick={handleReportAbsence} disabled={!reason}>Submit Report</Button>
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
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {absencesData.map((a) => (
                <TableRow key={a._id}>
                  <TableCell>{a.date}</TableCell>
                  <TableCell>{a.reason}</TableCell>
                  <TableCell>
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                      a.acknowledged ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {a.acknowledged ? "Acknowledged" : "Pending"}
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    {!a.acknowledged ? (
                      <Button variant="ghost" size="sm" onClick={() => handleAcknowledge(a._id)}>
                        <CheckCircle className="h-4 w-4 mr-1" /> Acknowledge
                      </Button>
                    ) : (
                      <span className="text-muted-foreground text-sm flex items-center justify-end">
                        <Clock className="h-4 w-4 mr-1" /> Acknowledged
                      </span>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {absencesData.length === 0 && (
            <div className="text-center py-4 text-muted-foreground">No absence notifications found.</div>
          )}
        </CardContent>
      </Card>
    </AppShell>
  );
}
