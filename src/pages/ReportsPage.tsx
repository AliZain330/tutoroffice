import { useAuth } from '@/contexts/AuthContext';
import { classReports, classBookings, parentProfiles } from '@/data/mockData';
import { AttendanceBadge } from '@/components/StatusBadge';
import { useMemo, useState } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ChevronRight, ArrowLeft, Filter } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { LEARNING_DOMAINS } from '@/types';
import {
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer, Tooltip,
} from 'recharts';

export default function ReportsPage() {
  const { user } = useAuth();
  const [selectedSubject, setSelectedSubject] = useState<string | null>(null);
  const [attendanceFilter, setAttendanceFilter] = useState<string>('all');
  const [sortOrder, setSortOrder] = useState<'recent' | 'oldest'>('recent');
  const [expandedReport, setExpandedReport] = useState<string | null>(null);

  const reports = useMemo(() => {
    if (!user) return [];
    if (user.role === 'admin') return classReports;
    if (user.role === 'tutor') return classReports.filter(r => r.tutorId === user.id);
    if (user.role === 'student') return classReports.filter(r => r.studentId === user.id);
    if (user.role === 'parent') {
      const parent = parentProfiles.find(p => p.id === user.id);
      return classReports.filter(r => parent?.childrenIds.includes(r.studentId));
    }
    return [];
  }, [user]);

  const subjects = useMemo(() => {
    const subjectMap = new Map<string, { count: number; latestDate: string }>();
    reports.forEach(r => {
      const cls = classBookings.find(c => c.id === r.classId);
      if (cls) {
        const existing = subjectMap.get(cls.subject);
        if (!existing || r.submittedAt > existing.latestDate) {
          subjectMap.set(cls.subject, { count: (existing?.count || 0) + 1, latestDate: r.submittedAt });
        } else {
          subjectMap.set(cls.subject, { ...existing, count: existing.count + 1 });
        }
      }
    });
    return Array.from(subjectMap.entries()).map(([name, data]) => ({ name, ...data }));
  }, [reports]);

  const [studentFilter, setStudentFilter] = useState<string>('all');

  const studentsInSubject = useMemo(() => {
    if (!selectedSubject) return [];
    const studentIds = new Set<string>();
    reports.forEach(r => {
      const cls = classBookings.find(c => c.id === r.classId);
      if (cls?.subject === selectedSubject) studentIds.add(r.studentId);
    });
    return Array.from(studentIds).map(id => {
      const cls = classBookings.find(c => c.studentId === id);
      return { id, name: cls?.studentName || id };
    });
  }, [reports, selectedSubject]);

  const filteredReports = useMemo(() => {
    if (!selectedSubject) return [];
    let filtered = reports.filter(r => {
      const cls = classBookings.find(c => c.id === r.classId);
      return cls?.subject === selectedSubject;
    });
    if (studentFilter !== 'all') filtered = filtered.filter(r => r.studentId === studentFilter);
    if (attendanceFilter !== 'all') filtered = filtered.filter(r => r.attendanceStatus === attendanceFilter);
    filtered.sort((a, b) => sortOrder === 'recent'
      ? b.submittedAt.localeCompare(a.submittedAt)
      : a.submittedAt.localeCompare(b.submittedAt));
    return filtered;
  }, [reports, selectedSubject, studentFilter, attendanceFilter, sortOrder]);

  if (!selectedSubject) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div>
          <h1 className="text-xl sm:text-2xl font-heading font-bold text-foreground">Class Reports</h1>
          <p className="text-muted-foreground text-sm">Select a subject to view reports</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {subjects.map(s => (
            <button
              key={s.name}
              onClick={() => setSelectedSubject(s.name)}
              className="rounded-xl border border-border bg-card p-5 sm:p-6 shadow-card hover:shadow-card-hover hover:border-primary/30 transition-all text-left group animate-fade-in"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-heading font-semibold text-base sm:text-lg text-foreground group-hover:text-primary transition-colors">{s.name}</h3>
                  <p className="text-sm text-muted-foreground mt-1">{s.count} report{s.count !== 1 ? 's' : ''}</p>
                </div>
                <ChevronRight className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
              </div>
            </button>
          ))}
          {subjects.length === 0 && <p className="text-center text-muted-foreground py-12 col-span-full">No reports yet</p>}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => { setSelectedSubject(null); setAttendanceFilter('all'); setStudentFilter('all'); }}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="text-xl sm:text-2xl font-heading font-bold text-foreground">{selectedSubject}</h1>
          <p className="text-muted-foreground text-sm">{filteredReports.length} report{filteredReports.length !== 1 ? 's' : ''}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 sm:gap-3">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-muted-foreground" />
          <span className="text-sm font-medium text-muted-foreground">Filters:</span>
        </div>
        <Select value={attendanceFilter} onValueChange={setAttendanceFilter}>
          <SelectTrigger className="w-[140px] sm:w-[160px]"><SelectValue placeholder="Attendance" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Attendance</SelectItem>
            <SelectItem value="present">Present</SelectItem>
            <SelectItem value="absent">Absent</SelectItem>
          </SelectContent>
        </Select>
        {studentsInSubject.length > 1 && (
          <Select value={studentFilter} onValueChange={setStudentFilter}>
            <SelectTrigger className="w-[150px] sm:w-[180px]"><SelectValue placeholder="Student" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Students</SelectItem>
              {studentsInSubject.map(s => (
                <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
        <Select value={sortOrder} onValueChange={(v) => setSortOrder(v as 'recent' | 'oldest')}>
          <SelectTrigger className="w-[140px] sm:w-[160px]"><SelectValue placeholder="Sort" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="recent">Most Recent</SelectItem>
            <SelectItem value="oldest">Oldest First</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-4">
        {filteredReports.map(r => {
          const cls = classBookings.find(c => c.id === r.classId);
          const isExpanded = expandedReport === r.id;

          // Radar chart data - use short labels for mobile
          const radarData = r.domainMarks?.map(d => ({
            domain: d.domain.split(' ')[0], // first word as short label
            fullDomain: d.domain,
            mark: d.mark,
            fullMark: 5,
          })) || [];

          return (
            <div key={r.id} className="rounded-xl border border-border bg-card shadow-card animate-fade-in overflow-hidden">
              {/* Header - always visible */}
              <button
                onClick={() => setExpandedReport(isExpanded ? null : r.id)}
                className="w-full p-4 sm:p-6 text-left hover:bg-muted/30 transition-colors"
              >
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h3 className="font-heading font-semibold text-foreground">
                      {cls?.subject} — {r.topic || cls?.studentName}
                    </h3>
                    <p className="text-sm text-muted-foreground">{cls?.date} · {cls?.startTime} – {cls?.endTime} · {cls?.studentName}</p>
                    <p className="text-xs text-muted-foreground mt-1">Submitted {new Date(r.submittedAt).toLocaleDateString()}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <AttendanceBadge status={r.attendanceStatus} />
                    {r.totalScore > 0 && (
                      <span className="text-xs font-semibold text-primary bg-primary/10 px-2 py-1 rounded-full">
                        {r.totalScore}/{r.maxScore}
                      </span>
                    )}
                  </div>
                </div>
              </button>

              {/* Expanded detail */}
              {isExpanded && (
                <div className="border-t border-border p-4 sm:p-6 space-y-6">
                  {/* Section 1: Lesson Info */}
                  <div>
                    <h4 className="text-sm font-heading font-semibold text-primary mb-3">Section 1. Lesson Information</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                      <div><span className="font-semibold text-foreground">Student:</span> <span className="text-muted-foreground">{cls?.studentName}</span></div>
                      <div><span className="font-semibold text-foreground">Teacher:</span> <span className="text-muted-foreground">{cls?.tutorName}</span></div>
                      <div><span className="font-semibold text-foreground">Date:</span> <span className="text-muted-foreground">{cls?.date}</span></div>
                      <div><span className="font-semibold text-foreground">Duration:</span> <span className="text-muted-foreground">{cls?.duration} min</span></div>
                      <div><span className="font-semibold text-foreground">Subject:</span> <span className="text-muted-foreground">{cls?.subject}</span></div>
                      <div><span className="font-semibold text-foreground">Topic:</span> <span className="text-muted-foreground">{r.topic}</span></div>
                    </div>
                  </div>

                  {/* Section 2: Domains of Learning with Radar Chart */}
                  {r.domainMarks && r.domainMarks.length > 0 && (
                    <div>
                      <h4 className="text-sm font-heading font-semibold text-primary mb-3">Section 2. Analysis for Domains of Learning</h4>
                      <p className="text-xs text-muted-foreground mb-3">5 = Outstanding, 4 = Very Good, 3 = Good, 2 = Fair, 1 = Requires Improvement</p>

                      {/* Radar Chart */}
                      <div className="w-full max-w-md mx-auto mb-4" style={{ height: 280 }}>
                        <ResponsiveContainer width="100%" height="100%">
                          <RadarChart data={radarData} cx="50%" cy="50%" outerRadius="70%">
                            <PolarGrid stroke="hsl(var(--border))" />
                            <PolarAngleAxis dataKey="domain" tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} />
                            <PolarRadiusAxis angle={90} domain={[0, 5]} tick={{ fontSize: 9 }} tickCount={6} />
                            <Radar name="Score" dataKey="mark" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.25} strokeWidth={2} />
                            <Tooltip
                              content={({ active, payload }) => {
                                if (!active || !payload?.length) return null;
                                const d = payload[0].payload;
                                return (
                                  <div className="bg-card border border-border rounded-lg px-3 py-2 shadow-lg text-xs">
                                    <p className="font-semibold text-foreground">{d.fullDomain}</p>
                                    <p className="text-muted-foreground">Score: {d.mark}/5</p>
                                  </div>
                                );
                              }}
                            />
                          </RadarChart>
                        </ResponsiveContainer>
                      </div>

                      {/* Marks table */}
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="border-b border-border">
                              <th className="text-left py-2 pr-4 font-semibold text-foreground">Key Aspect</th>
                              <th className="text-center py-2 px-2 font-semibold text-foreground w-16">Mark</th>
                              <th className="text-left py-2 pl-4 font-semibold text-foreground">Details</th>
                            </tr>
                          </thead>
                          <tbody>
                            {r.domainMarks.map(d => (
                              <tr key={d.domain} className="border-b border-border/50">
                                <td className="py-2 pr-4 text-muted-foreground">{d.domain}</td>
                                <td className="py-2 px-2 text-center font-semibold text-foreground">{d.mark}</td>
                                <td className="py-2 pl-4 text-muted-foreground">{d.details || '—'}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                      <div className="text-right font-semibold text-foreground mt-2">
                        Total Score: {r.totalScore} / {r.maxScore}
                      </div>
                    </div>
                  )}

                  {/* Section 3: Teacher Feedback */}
                  <div>
                    <h4 className="text-sm font-heading font-semibold text-primary mb-3">Section 3. Teacher Feedback</h4>
                    <div className="space-y-3">
                      {r.learningObjectivesText && (
                        <div>
                          <p className="text-xs font-semibold text-foreground">Learning Objectives & Comprehension</p>
                          <p className="text-sm text-muted-foreground">{r.learningObjectivesText} <span className="font-semibold text-foreground">(Mark: {r.learningObjectivesMark}/5)</span></p>
                        </div>
                      )}
                      {r.conceptsCovered && (
                        <div>
                          <p className="text-xs font-semibold text-foreground">Concepts Covered</p>
                          <p className="text-sm text-muted-foreground">{r.conceptsCovered}</p>
                        </div>
                      )}
                      {r.studentLearningObjectives && (
                        <div>
                          <p className="text-xs font-semibold text-foreground">Student's Learning Objectives</p>
                          <p className="text-sm text-muted-foreground">{r.studentLearningObjectives}</p>
                        </div>
                      )}
                      {r.homeworkAssigned && (
                        <div>
                          <p className="text-xs font-semibold text-foreground">Homework Assigned</p>
                          <p className="text-sm text-muted-foreground">{r.homeworkAssigned}</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Admin internal note */}
                  {user?.role === 'admin' && r.internalNote && (
                    <div className="p-3 rounded-lg bg-destructive/5 border border-destructive/20">
                      <h4 className="text-sm font-semibold text-destructive mb-1">Internal Note (Admin Only)</h4>
                      <p className="text-sm text-muted-foreground">{r.internalNote}</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
        {filteredReports.length === 0 && <p className="text-center text-muted-foreground py-12">No reports match your filters</p>}
      </div>
    </div>
  );
}
