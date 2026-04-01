import { ClassBooking, ClassReport, AttendanceStatus, LEARNING_DOMAINS } from '@/types';
import { classReports } from '@/data/mockData';
import { useAuth } from '@/contexts/AuthContext';
import { useState, useMemo } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { ClassStatusBadge } from '@/components/StatusBadge';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Clock, MapPin, Video, FileText, CheckCircle, AlertCircle } from 'lucide-react';

interface ClassEventDialogProps {
  booking: ClassBooking | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function ClassEventDialog({ booking, open, onOpenChange }: ClassEventDialogProps) {
  const { user } = useAuth();
  const { toast } = useToast();

  const existingReport = useMemo(() => {
    if (!booking) return null;
    return classReports.find(r => r.classId === booking.id) || null;
  }, [booking]);

  const isWithin24Hours = useMemo(() => {
    if (!booking) return false;
    const classDateTime = new Date(`${booking.date}T${booking.endTime}:00`);
    const now = new Date();
    const diffMs = now.getTime() - classDateTime.getTime();
    return diffMs >= 0 && diffMs <= 24 * 60 * 60 * 1000;
  }, [booking]);

  const canSubmitReport = user?.role === 'tutor' && !existingReport && (booking?.status === 'completed' || isWithin24Hours);

  // Report form state
  const [topicsTaught, setTopicsTaught] = useState('');
  const [performanceSummary, setPerformanceSummary] = useState('');
  const [homeworkAssigned, setHomeworkAssigned] = useState('');
  const [nextSteps, setNextSteps] = useState('');
  const [attendance, setAttendance] = useState<AttendanceStatus>('present');
  const [internalNote, setInternalNote] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const resetForm = () => {
    setTopicsTaught('');
    setPerformanceSummary('');
    setHomeworkAssigned('');
    setNextSteps('');
    setAttendance('present');
    setInternalNote('');
    setSubmitted(false);
    setShowForm(false);
  };

  const handleOpenChange = (v: boolean) => {
    if (!v) resetForm();
    onOpenChange(v);
  };

  const handleSubmitReport = () => {
    if (!topicsTaught || !performanceSummary) {
      toast({ title: 'Please fill required fields', variant: 'destructive' });
      return;
    }
    // In a real app this would save to DB
    const defaultDomainMarks = LEARNING_DOMAINS.map(domain => ({ domain, mark: 3 }));
    const newReport: ClassReport = {
      id: `r-${Date.now()}`,
      classId: booking!.id,
      tutorId: user!.id,
      studentId: booking!.studentId,
      topic: topicsTaught,
      domainMarks: defaultDomainMarks,
      totalScore: defaultDomainMarks.reduce((s, d) => s + d.mark, 0),
      maxScore: LEARNING_DOMAINS.length * 5,
      learningObjectivesText: performanceSummary,
      learningObjectivesMark: 3,
      conceptsCovered: topicsTaught,
      studentLearningObjectives: nextSteps,
      topicsTaught,
      performanceSummary,
      homeworkAssigned,
      nextSteps,
      attendanceStatus: attendance,
      internalNote: internalNote || undefined,
      submittedAt: new Date().toISOString(),
    };
    classReports.push(newReport);
    setSubmitted(true);
    toast({ title: 'Report submitted successfully!' });
  };

  if (!booking) return null;

  const showInternalNote = user?.role === 'admin';

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {booking.subject}
            <ClassStatusBadge status={booking.status} />
          </DialogTitle>
          <DialogDescription>
            {booking.date} · {booking.startTime} – {booking.endTime}
          </DialogDescription>
        </DialogHeader>

        {/* Class Details */}
        <div className="space-y-3 text-sm">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="text-muted-foreground text-xs">Student</p>
              <p className="font-medium text-foreground">{booking.studentName}</p>
            </div>
            <div>
              <p className="text-muted-foreground text-xs">Tutor</p>
              <p className="font-medium text-foreground">{booking.tutorName}</p>
            </div>
            <div>
              <p className="text-muted-foreground text-xs">Grade</p>
              <p className="font-medium text-foreground">{booking.grade}</p>
            </div>
            <div>
              <p className="text-muted-foreground text-xs">Mode</p>
              <p className="font-medium text-foreground flex items-center gap-1">
                {booking.mode === 'online' ? <><Video className="w-3 h-3" /> Online</> : <><MapPin className="w-3 h-3" /> {booking.location || 'In-person'}</>}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground text-xs">Duration</p>
              <p className="font-medium text-foreground flex items-center gap-1"><Clock className="w-3 h-3" /> {booking.duration} min</p>
            </div>
            <div>
              <p className="text-muted-foreground text-xs">Type</p>
              <p className="font-medium text-foreground">{booking.classType}</p>
            </div>
          </div>
        </div>

        {/* Existing Report - View Mode */}
        {existingReport && !submitted && (
          <div className="mt-4 space-y-3 border-t border-border pt-4">
            <h4 className="font-semibold text-foreground flex items-center gap-2">
              <FileText className="w-4 h-4 text-primary" /> Class Report
            </h4>
            <div className="space-y-2 text-sm">
              <div>
                <p className="text-muted-foreground text-xs">Topics Taught</p>
                <p className="text-foreground">{existingReport.topicsTaught}</p>
              </div>
              <div>
                <p className="text-muted-foreground text-xs">Student Performance</p>
                <p className="text-foreground">{existingReport.performanceSummary}</p>
              </div>
              {existingReport.homeworkAssigned && (
                <div>
                  <p className="text-muted-foreground text-xs">Homework Assigned</p>
                  <p className="text-foreground">{existingReport.homeworkAssigned}</p>
                </div>
              )}
              {existingReport.nextSteps && (
                <div>
                  <p className="text-muted-foreground text-xs">Next Steps</p>
                  <p className="text-foreground">{existingReport.nextSteps}</p>
                </div>
              )}
              <div>
                <p className="text-muted-foreground text-xs">Attendance</p>
                <p className="text-foreground capitalize">{existingReport.attendanceStatus}</p>
              </div>
              {showInternalNote && existingReport.internalNote && (
                <div className="bg-muted/50 p-2 rounded-lg">
                  <p className="text-muted-foreground text-xs flex items-center gap-1"><AlertCircle className="w-3 h-3" /> Internal Note (Admin only)</p>
                  <p className="text-foreground text-sm">{existingReport.internalNote}</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* No Report Yet - Non-tutor view */}
        {!existingReport && !canSubmitReport && !submitted && (
          <div className="mt-4 border-t border-border pt-4 text-center text-muted-foreground text-sm py-4">
            <FileText className="w-5 h-5 mx-auto mb-1 opacity-50" />
            No report submitted yet
          </div>
        )}

        {/* Tutor: Submit Report */}
        {canSubmitReport && !submitted && !showForm && (
          <div className="mt-4 border-t border-border pt-4">
            <Button onClick={() => setShowForm(true)} className="w-full">
              <FileText className="w-4 h-4 mr-2" /> Submit Class Report
            </Button>
          </div>
        )}

        {canSubmitReport && showForm && !submitted && (
          <div className="mt-4 border-t border-border pt-4 space-y-3">
            <h4 className="font-semibold text-foreground">Submit Report</h4>
            <div className="space-y-2">
              <Label className="text-xs">Topics Taught *</Label>
              <Textarea value={topicsTaught} onChange={e => setTopicsTaught(e.target.value)} placeholder="What topics were covered?" rows={2} />
            </div>
            <div className="space-y-2">
              <Label className="text-xs">Student Performance *</Label>
              <Textarea value={performanceSummary} onChange={e => setPerformanceSummary(e.target.value)} placeholder="How did the student perform?" rows={2} />
            </div>
            <div className="space-y-2">
              <Label className="text-xs">Homework Assigned</Label>
              <Textarea value={homeworkAssigned} onChange={e => setHomeworkAssigned(e.target.value)} placeholder="What homework was assigned?" rows={1} />
            </div>
            <div className="space-y-2">
              <Label className="text-xs">Next Steps</Label>
              <Textarea value={nextSteps} onChange={e => setNextSteps(e.target.value)} placeholder="Plan for next class" rows={1} />
            </div>
            <div className="space-y-2">
              <Label className="text-xs">Attendance</Label>
              <Select value={attendance} onValueChange={v => setAttendance(v as AttendanceStatus)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="present">Present</SelectItem>
                  <SelectItem value="absent">Absent</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-xs">Internal Note (Admin only)</Label>
              <Textarea value={internalNote} onChange={e => setInternalNote(e.target.value)} placeholder="Private note" rows={1} />
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setShowForm(false)} className="flex-1">Cancel</Button>
              <Button onClick={handleSubmitReport} className="flex-1" disabled={!topicsTaught || !performanceSummary}>Submit</Button>
            </div>
          </div>
        )}

        {/* Submitted confirmation */}
        {submitted && (
          <div className="mt-4 border-t border-border pt-4 text-center py-6">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3">
              <CheckCircle className="w-6 h-6 text-primary" />
            </div>
            <p className="font-semibold text-foreground">Report Submitted!</p>
            <p className="text-sm text-muted-foreground mt-1">The report is now visible to the student and parent.</p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
