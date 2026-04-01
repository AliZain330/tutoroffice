import { useAuth } from '@/contexts/AuthContext';
import { classBookings, classReports } from '@/data/mockData';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { AttendanceStatus, LEARNING_DOMAINS, DomainMark } from '@/types';
import { CheckCircle } from 'lucide-react';

export default function SubmitReportPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedClassId, setSelectedClassId] = useState('');
  const [topic, setTopic] = useState('');
  const [attendance, setAttendance] = useState<AttendanceStatus>('present');
  const [submitted, setSubmitted] = useState(false);

  // Domain marks
  const [domainMarks, setDomainMarks] = useState<DomainMark[]>(
    LEARNING_DOMAINS.map(domain => ({ domain, mark: 3 }))
  );

  // Teacher feedback
  const [learningObjectivesText, setLearningObjectivesText] = useState('');
  const [learningObjectivesMark, setLearningObjectivesMark] = useState(3);
  const [conceptsCovered, setConceptsCovered] = useState('');
  const [studentLearningObjectives, setStudentLearningObjectives] = useState('');
  const [internalNote, setInternalNote] = useState('');

  const completedClasses = classBookings.filter(
    c => c.tutorId === user?.id && c.status === 'completed' && !classReports.find(r => r.classId === c.id)
  );

  const selectedClass = classBookings.find(c => c.id === selectedClassId);

  const updateDomainMark = (index: number, mark: number) => {
    setDomainMarks(prev => prev.map((d, i) => i === index ? { ...d, mark } : d));
  };

  const updateDomainDetails = (index: number, details: string) => {
    setDomainMarks(prev => prev.map((d, i) => i === index ? { ...d, details } : d));
  };

  const totalScore = domainMarks.reduce((s, d) => s + d.mark, 0);
  const maxScore = LEARNING_DOMAINS.length * 5;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClassId || !topic) {
      toast({ title: 'Please fill required fields', variant: 'destructive' });
      return;
    }
    classReports.push({
      id: `r-${Date.now()}`,
      classId: selectedClassId,
      tutorId: user!.id,
      studentId: selectedClass!.studentId,
      topic,
      domainMarks,
      totalScore,
      maxScore,
      learningObjectivesText,
      learningObjectivesMark,
      conceptsCovered,
      studentLearningObjectives,
      topicsTaught: conceptsCovered,
      performanceSummary: learningObjectivesText,
      homeworkAssigned: '',
      nextSteps: studentLearningObjectives,
      attendanceStatus: attendance,
      internalNote: internalNote || undefined,
      submittedAt: new Date().toISOString(),
    });
    setSubmitted(true);
    toast({ title: 'Report submitted successfully!' });
  };

  if (submitted) {
    return (
      <div className="flex flex-col items-center justify-center py-20 animate-fade-in">
        <div className="w-16 h-16 rounded-full bg-success/10 flex items-center justify-center mb-4">
          <CheckCircle className="w-8 h-8 text-success" />
        </div>
        <h2 className="text-xl font-heading font-bold text-foreground mb-2">Report Submitted!</h2>
        <p className="text-muted-foreground mb-4">Your class report has been saved.</p>
        <Button onClick={() => { setSubmitted(false); setSelectedClassId(''); setTopic(''); setDomainMarks(LEARNING_DOMAINS.map(d => ({ domain: d, mark: 3 }))); setLearningObjectivesText(''); setConceptsCovered(''); setStudentLearningObjectives(''); setInternalNote(''); }}>
          Submit Another Report
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="text-xl sm:text-2xl font-heading font-bold text-foreground">Student Progress Report</h1>
        <p className="text-muted-foreground text-sm">Complete a detailed report for a finished class</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Section 1: Lesson Information */}
        <div className="rounded-xl border border-border bg-card p-4 sm:p-6 space-y-4">
          <h2 className="text-lg font-heading font-semibold text-primary">Section 1. Lesson Information</h2>
          <hr className="border-border" />

          <div className="space-y-2">
            <Label>Select Class *</Label>
            <Select value={selectedClassId} onValueChange={setSelectedClassId}>
              <SelectTrigger><SelectValue placeholder="Choose a completed class" /></SelectTrigger>
              <SelectContent>
                {completedClasses.map(c => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.subject} – {c.studentName} ({c.date})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {completedClasses.length === 0 && (
              <p className="text-sm text-muted-foreground">No completed classes awaiting reports</p>
            )}
          </div>

          {selectedClass && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div><span className="font-semibold text-foreground">Student:</span> <span className="text-muted-foreground">{selectedClass.studentName}</span></div>
              <div><span className="font-semibold text-foreground">Teacher:</span> <span className="text-muted-foreground">{selectedClass.tutorName}</span></div>
              <div><span className="font-semibold text-foreground">Date:</span> <span className="text-muted-foreground">{selectedClass.date}</span></div>
              <div><span className="font-semibold text-foreground">Duration:</span> <span className="text-muted-foreground">{selectedClass.duration} min</span></div>
              <div><span className="font-semibold text-foreground">Subject:</span> <span className="text-muted-foreground">{selectedClass.subject}</span></div>
            </div>
          )}

          <div className="space-y-2">
            <Label>Topic *</Label>
            <Input value={topic} onChange={e => setTopic(e.target.value)} placeholder="What topic was covered?" />
          </div>

          <div className="space-y-2">
            <Label>Attendance Status</Label>
            <Select value={attendance} onValueChange={v => setAttendance(v as AttendanceStatus)}>
              <SelectTrigger className="w-[160px]"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="present">Present</SelectItem>
                <SelectItem value="absent">Absent</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Section 2: Domains of Learning */}
        <div className="rounded-xl border border-border bg-card p-4 sm:p-6 space-y-4">
          <h2 className="text-lg font-heading font-semibold text-primary">Section 2. Analysis for Domains of Learning</h2>
          <p className="text-sm text-muted-foreground">5 = Outstanding, 4 = Very Good, 3 = Good, 2 = Fair, 1 = Requires Improvement</p>
          <hr className="border-border" />

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-2 pr-4 font-semibold text-foreground">Key Aspect</th>
                  <th className="text-center py-2 px-2 font-semibold text-foreground w-20">Mark</th>
                  <th className="text-left py-2 pl-4 font-semibold text-foreground">Details (if &lt; 2)</th>
                </tr>
              </thead>
              <tbody>
                {domainMarks.map((d, i) => (
                  <tr key={d.domain} className="border-b border-border/50">
                    <td className="py-2.5 pr-4 text-muted-foreground">{d.domain}</td>
                    <td className="py-2.5 px-2 text-center">
                      <Select value={String(d.mark)} onValueChange={v => updateDomainMark(i, Number(v))}>
                        <SelectTrigger className="w-16 h-8 mx-auto"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {[1, 2, 3, 4, 5].map(m => (
                            <SelectItem key={m} value={String(m)}>{m}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </td>
                    <td className="py-2.5 pl-4">
                      {d.mark < 2 && (
                        <Input
                          value={d.details || ''}
                          onChange={e => updateDomainDetails(i, e.target.value)}
                          placeholder="Explain..."
                          className="h-8 text-sm"
                        />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="text-right font-semibold text-foreground">
            Total Score: {totalScore} / {maxScore}
          </div>
        </div>

        {/* Section 3: Teacher Feedback */}
        <div className="rounded-xl border border-border bg-card p-4 sm:p-6 space-y-4">
          <h2 className="text-lg font-heading font-semibold text-primary">Section 3. Teacher Feedback</h2>
          <hr className="border-border" />

          <div className="space-y-2">
            <Label>Learning Objectives & Comprehension</Label>
            <div className="flex gap-3 items-start">
              <Textarea value={learningObjectivesText} onChange={e => setLearningObjectivesText(e.target.value)} placeholder="e.g. Understand core concepts" className="flex-1" rows={2} />
              <Select value={String(learningObjectivesMark)} onValueChange={v => setLearningObjectivesMark(Number(v))}>
                <SelectTrigger className="w-16 h-8"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {[1, 2, 3, 4, 5].map(m => (
                    <SelectItem key={m} value={String(m)}>{m}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label>What were the concepts covered in today's class?</Label>
            <Textarea value={conceptsCovered} onChange={e => setConceptsCovered(e.target.value)} placeholder="Describe concepts covered..." rows={3} />
          </div>

          <div className="space-y-2">
            <Label>What are the Student's Learning objectives?</Label>
            <Textarea value={studentLearningObjectives} onChange={e => setStudentLearningObjectives(e.target.value)} placeholder="Goals for next sessions..." rows={3} />
          </div>

          <div className="space-y-2">
            <Label>Internal Note (Admin only)</Label>
            <Textarea value={internalNote} onChange={e => setInternalNote(e.target.value)} placeholder="Private note for admin eyes only" rows={2} />
            <p className="text-xs text-muted-foreground">This note will NOT be visible to students or parents</p>
          </div>
        </div>

        <Button type="submit" className="w-full" disabled={!selectedClassId}>Submit Report</Button>
      </form>
    </div>
  );
}
