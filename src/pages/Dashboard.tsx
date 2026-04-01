import { useAuth } from '@/contexts/AuthContext';
import { classBookings, classReports, tutorProfiles, studentProfiles, availabilitySlots, parentProfiles } from '@/data/mockData';
import { StatCard } from '@/components/StatCard';
import { ClassCard } from '@/components/ClassCard';
import { Calendar, BookOpen, Users, FileText, Clock, GraduationCap, ClipboardList, CheckCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';

function getWeekStart() {
  const now = new Date();
  const day = now.getDay();
  const diff = now.getDate() - day + (day === 0 ? -6 : 1);
  return new Date(now.getFullYear(), now.getMonth(), diff);
}

function AdminDashboard() {
  const today = new Date().toISOString().split('T')[0];
  const todayClasses = classBookings.filter(c => c.date === today);
  const upcomingClasses = classBookings.filter(c => c.status === 'upcoming');
  const weekStart = getWeekStart();
  const reportsThisWeek = classReports.filter(r => new Date(r.submittedAt) >= weekStart);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-heading font-bold text-foreground">Admin Dashboard</h1>
        <p className="text-muted-foreground">Overview of your tutoring operations</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Today's Classes" value={todayClasses.length} icon={Calendar} variant="primary" />
        <StatCard title="Upcoming Classes" value={upcomingClasses.length} icon={BookOpen} variant="secondary" />
        <StatCard title="Active Tutors" value={tutorProfiles.length} icon={GraduationCap} variant="accent" />
        <StatCard title="Reports Filed This Week" value={reportsThisWeek.length} icon={FileText} />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <h2 className="text-lg font-heading font-semibold text-foreground mb-3">Upcoming Classes</h2>
          <div className="space-y-3">
            {upcomingClasses.slice(0, 4).map(c => <ClassCard key={c.id} booking={c} />)}
            {upcomingClasses.length === 0 && <p className="text-sm text-muted-foreground py-8 text-center">No upcoming classes</p>}
          </div>
        </div>
        <div>
          <h2 className="text-lg font-heading font-semibold text-foreground mb-3">Recent Reports</h2>
          <div className="space-y-3">
            {classReports.slice(0, 3).map(r => {
              const cls = classBookings.find(c => c.id === r.classId);
              return (
                <div key={r.id} className="rounded-xl border border-border bg-card p-4 shadow-card animate-fade-in">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-heading font-semibold text-foreground text-sm">{cls?.subject}</h3>
                    <span className="text-xs text-muted-foreground">{new Date(r.submittedAt).toLocaleDateString()}</span>
                  </div>
                  <p className="text-xs text-muted-foreground mb-1">Student: {cls?.studentName}</p>
                  <p className="text-sm text-foreground line-clamp-2">{r.topicsTaught}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

function TutorDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const today = new Date().toISOString().split('T')[0];
  const myClasses = classBookings.filter(c => c.tutorId === user?.id);
  const todayClasses = myClasses.filter(c => c.date === today);
  const upcomingClasses = myClasses.filter(c => c.status === 'upcoming');
  const thisWeek = myClasses.filter(c => {
    const d = new Date(c.date);
    const now = new Date();
    const weekEnd = new Date(now);
    weekEnd.setDate(weekEnd.getDate() + 7);
    return d >= now && d <= weekEnd;
  });
  const nextClass = upcomingClasses.sort((a, b) => a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime))[0];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-heading font-bold text-foreground">Welcome, {user?.name?.split(' ')[0]}</h1>
          <p className="text-muted-foreground text-sm">Here's your teaching schedule</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Button variant="outline" size="sm" onClick={() => navigate('/availability')}><Clock className="w-4 h-4 mr-1.5" />Availability</Button>
          <Button size="sm" onClick={() => navigate('/submit-report')}><ClipboardList className="w-4 h-4 mr-1.5" />Submit Report</Button>
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Today's Classes" value={todayClasses.length} icon={Calendar} variant="primary" />
        <StatCard title="This Week" value={thisWeek.length} icon={BookOpen} variant="secondary" />
        <StatCard title="Upcoming" value={upcomingClasses.length} icon={Clock} variant="accent" />
        <StatCard title="Reports Filed This Week" value={classReports.filter(r => r.tutorId === user?.id && new Date(r.submittedAt) >= getWeekStart()).length} icon={FileText} />
      </div>
      {nextClass && (
        <div className="rounded-xl border-2 border-primary/20 bg-primary/5 p-5">
          <h2 className="text-sm font-semibold text-primary mb-2 uppercase tracking-wider">Next Class</h2>
          <ClassCard booking={nextClass} showTutor={false} />
        </div>
      )}

      <div>
        <h2 className="text-lg font-heading font-semibold text-foreground mb-3">Upcoming Classes</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {upcomingClasses.map(c => <ClassCard key={c.id} booking={c} showTutor={false} />)}
          {upcomingClasses.length === 0 && <p className="text-sm text-muted-foreground py-8 text-center">No upcoming classes</p>}
        </div>
      </div>
    </div>
  );
}

function StudentDashboard() {
  const { user } = useAuth();
  const today = new Date().toISOString().split('T')[0];
  const myClasses = classBookings.filter(c => c.studentId === user?.id);
  const todayUpcoming = myClasses.filter(c => c.date === today && c.status === 'upcoming');
  const todayCompleted = myClasses.filter(c => c.date === today && c.status === 'completed');
  const upcomingClasses = myClasses.filter(c => c.status === 'upcoming');
  const nextClass = upcomingClasses.sort((a, b) => a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime))[0];

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-heading font-bold text-foreground">Hi, {user?.name?.split(' ')[0]}! 👋</h1>
        <p className="text-muted-foreground">Here's what's coming up in your studies</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <StatCard title="Today's Upcoming Classes" value={todayUpcoming.length} icon={BookOpen} variant="primary" />
        <StatCard title="Classes Completed Today" value={todayCompleted.length} icon={CheckCircle} variant="secondary" />
      </div>
      {nextClass && (
        <div className="rounded-xl border-2 border-secondary/30 bg-secondary/5 p-5">
          <h2 className="text-sm font-semibold text-secondary mb-2 uppercase tracking-wider">Your Next Class</h2>
          <ClassCard booking={nextClass} showStudent={false} />
        </div>
      )}
      <div>
        <h2 className="text-lg font-heading font-semibold text-foreground mb-3">Upcoming Classes</h2>
        <div className="space-y-3">
          {upcomingClasses.map(c => <ClassCard key={c.id} booking={c} showStudent={false} />)}
          {upcomingClasses.length === 0 && <p className="text-sm text-muted-foreground py-8 text-center">No upcoming classes</p>}
        </div>
      </div>
    </div>
  );
}

function ParentDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const today = new Date().toISOString().split('T')[0];
  const parentProfile = parentProfiles.find(p => p.id === user?.id);
  const childIds = parentProfile?.childrenIds || [];
  const childClasses = classBookings.filter(c => childIds.includes(c.studentId));
  const todayUpcoming = childClasses.filter(c => c.date === today && c.status === 'upcoming');
  const todayCompleted = childClasses.filter(c => c.date === today && c.status === 'completed');
  const upcomingClasses = childClasses.filter(c => c.status === 'upcoming');
  const reports = classReports.filter(r => childIds.includes(r.studentId));

  // This month's attendance
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const monthReports = reports.filter(r => new Date(r.submittedAt) >= monthStart);
  const monthPresent = monthReports.filter(r => r.attendanceStatus === 'present').length;
  const monthAbsent = monthReports.filter(r => r.attendanceStatus === 'absent').length;

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-heading font-bold text-foreground">Parent Dashboard</h1>
        <p className="text-muted-foreground">Track your child's learning progress</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard title="Today's Upcoming Classes" value={todayUpcoming.length} icon={BookOpen} variant="primary" />
        <StatCard title="Classes Completed Today" value={todayCompleted.length} icon={CheckCircle} variant="secondary" />
        <StatCard title="This Month's Attendance" value={monthReports.length > 0 ? `${Math.round(monthPresent / monthReports.length * 100)}%` : 'N/A'} icon={Users} variant="accent" description={`${monthPresent} present · ${monthAbsent} absent`} />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <h2 className="text-lg font-heading font-semibold text-foreground mb-3">Upcoming Classes</h2>
          <div className="space-y-3">
            {upcomingClasses.map(c => <ClassCard key={c.id} booking={c} showStudent={true} showTutor={true} />)}
            {upcomingClasses.length === 0 && <p className="text-sm text-muted-foreground py-8 text-center">No upcoming classes</p>}
          </div>
        </div>
        <div>
          <h2 className="text-lg font-heading font-semibold text-foreground mb-3">Recent Reports</h2>
          <div className="space-y-3">
            {reports.map(r => {
              const cls = classBookings.find(c => c.id === r.classId);
              return (
                <div key={r.id} className="rounded-xl border border-border bg-card p-4 shadow-card">
                  <div className="flex justify-between items-start">
                    <h3 className="font-heading font-semibold text-sm text-foreground">{cls?.subject}</h3>
                    <span className="text-xs text-muted-foreground">{new Date(r.submittedAt).toLocaleDateString()}</span>
                  </div>
                  <p className="text-sm text-foreground mt-2">{r.performanceSummary}</p>
                  <p className="text-sm text-muted-foreground mt-1"><strong>Homework:</strong> {r.homeworkAssigned}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  if (!user) return null;

  switch (user.role) {
    case 'admin': return <AdminDashboard />;
    case 'tutor': return <TutorDashboard />;
    case 'student': return <StudentDashboard />;
    case 'parent': return <ParentDashboard />;
    default: return null;
  }
}
