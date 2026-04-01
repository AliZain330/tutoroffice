import { useAuth } from '@/contexts/AuthContext';
import { classReports, classBookings, parentProfiles } from '@/data/mockData';
import { AttendanceBadge } from '@/components/StatusBadge';
import { useMemo } from 'react';
import { CheckCircle, XCircle } from 'lucide-react';

export default function AttendancePage() {
  const { user } = useAuth();

  const reports = useMemo(() => {
    if (!user) return [];
    if (user.role === 'parent') {
      const parent = parentProfiles.find(p => p.id === user.id);
      return classReports.filter(r => parent?.childrenIds.includes(r.studentId));
    }
    return classReports;
  }, [user]);

  const present = reports.filter(r => r.attendanceStatus === 'present').length;
  const absent = reports.filter(r => r.attendanceStatus === 'absent').length;

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-heading font-bold text-foreground">Attendance History</h1>
        <p className="text-muted-foreground">Track class attendance records</p>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="rounded-xl border border-border bg-success/5 p-5 text-center">
          <CheckCircle className="w-8 h-8 text-success mx-auto mb-2" />
          <p className="text-2xl font-heading font-bold text-foreground">{present}</p>
          <p className="text-sm text-muted-foreground">Present</p>
        </div>
        <div className="rounded-xl border border-border bg-destructive/5 p-5 text-center">
          <XCircle className="w-8 h-8 text-destructive mx-auto mb-2" />
          <p className="text-2xl font-heading font-bold text-foreground">{absent}</p>
          <p className="text-sm text-muted-foreground">Absent</p>
        </div>
      </div>
      <div className="rounded-xl border border-border bg-card shadow-card overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="bg-muted/30">
              <th className="text-left p-3 text-sm font-semibold text-foreground">Date</th>
              <th className="text-left p-3 text-sm font-semibold text-foreground">Subject</th>
              <th className="text-left p-3 text-sm font-semibold text-foreground">Tutor</th>
              <th className="text-left p-3 text-sm font-semibold text-foreground">Status</th>
            </tr>
          </thead>
          <tbody>
            {reports.map(r => {
              const cls = classBookings.find(c => c.id === r.classId);
              return (
                <tr key={r.id} className="border-t border-border">
                  <td className="p-3 text-sm text-foreground">{cls?.date}</td>
                  <td className="p-3 text-sm text-foreground">{cls?.subject}</td>
                  <td className="p-3 text-sm text-muted-foreground">{cls?.tutorName}</td>
                  <td className="p-3"><AttendanceBadge status={r.attendanceStatus} /></td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {reports.length === 0 && <p className="text-center text-muted-foreground py-12">No attendance records</p>}
      </div>
    </div>
  );
}
