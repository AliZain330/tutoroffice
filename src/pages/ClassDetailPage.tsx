import { useParams, useNavigate } from 'react-router-dom';
import { classBookings, classReports } from '@/data/mockData';
import { useAuth } from '@/contexts/AuthContext';
import { ClassStatusBadge, AttendanceBadge } from '@/components/StatusBadge';
import { ArrowLeft, Clock, User, Video, MapPin, BookOpen, CalendarPlus, Pencil, Check, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { buildGoogleCalendarUrl } from '@/lib/googleCalendar';
import { useState } from 'react';

export default function ClassDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const booking = classBookings.find(c => c.id === id);
  const report = classReports.find(r => r.classId === id);

  const [editingLink, setEditingLink] = useState(false);
  const [linkDraft, setLinkDraft] = useState('');
  const [currentLink, setCurrentLink] = useState(booking?.meetingLink || '');
  const [currentLocation, setCurrentLocation] = useState(booking?.location || '');
  const [editingVenue, setEditingVenue] = useState(false);
  const [venueDraft, setVenueDraft] = useState('');

  const canEdit = user?.role === 'admin' || user?.role === 'tutor';

  if (!booking) {
    return (
      <div className="text-center py-20">
        <p className="text-muted-foreground">Class not found</p>
        <Button variant="outline" className="mt-4" onClick={() => navigate(-1)}>Go Back</Button>
      </div>
    );
  }

  const handleStartEditLink = () => {
    setLinkDraft(currentLink);
    setEditingLink(true);
  };

  const handleSaveLink = () => {
    setCurrentLink(linkDraft.trim());
    booking.meetingLink = linkDraft.trim() || undefined;
    setEditingLink(false);
  };

  const handleStartEditVenue = () => {
    setVenueDraft(currentLocation);
    setEditingVenue(true);
  };

  const handleSaveVenue = () => {
    setCurrentLocation(venueDraft.trim());
    booking.location = venueDraft.trim() || undefined;
    setEditingVenue(false);
  };

  const displayLink = currentLink || 'No link';
  const displayLocation = currentLocation || 'TBD';

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back
      </button>

      <div className="rounded-xl border border-border bg-card p-6 shadow-card">
        <div className="flex items-start justify-between mb-6">
          <div>
            <h1 className="text-2xl font-heading font-bold text-foreground">{booking.subject}</h1>
            <p className="text-muted-foreground">{booking.grade} · {booking.classType} · {booking.duration} min</p>
          </div>
          <ClassStatusBadge status={booking.status} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex items-center gap-3 text-sm">
            <Clock className="w-4 h-4 text-muted-foreground" />
            <div>
              <p className="font-medium text-foreground">{booking.date}</p>
              <p className="text-muted-foreground">{booking.startTime} – {booking.endTime}</p>
            </div>
          </div>

          {/* Meeting Link / Venue — editable for admin & tutor */}
          <div className="flex items-start gap-3 text-sm">
            {booking.mode === 'online' ? <Video className="w-4 h-4 text-muted-foreground mt-0.5" /> : <MapPin className="w-4 h-4 text-muted-foreground mt-0.5" />}
            <div className="flex-1 min-w-0">
              <p className="font-medium text-foreground capitalize">{booking.mode}</p>
              {booking.mode === 'online' ? (
                editingLink ? (
                  <div className="flex items-center gap-1.5 mt-1">
                    <Input
                      value={linkDraft}
                      onChange={e => setLinkDraft(e.target.value)}
                      placeholder="https://meet.google.com/..."
                      className="h-8 text-xs"
                      autoFocus
                      onKeyDown={e => e.key === 'Enter' && handleSaveLink()}
                    />
                    <Button size="icon" variant="ghost" className="h-7 w-7 shrink-0" onClick={handleSaveLink}>
                      <Check className="w-3.5 h-3.5 text-success" />
                    </Button>
                    <Button size="icon" variant="ghost" className="h-7 w-7 shrink-0" onClick={() => setEditingLink(false)}>
                      <X className="w-3.5 h-3.5 text-destructive" />
                    </Button>
                  </div>
                ) : (
                  <div className="flex items-center gap-1.5 group/link">
                    <p className="text-muted-foreground truncate">{displayLink}</p>
                    {canEdit && (
                      <button onClick={handleStartEditLink} className="opacity-0 group-hover/link:opacity-100 transition-opacity shrink-0">
                        <Pencil className="w-3.5 h-3.5 text-muted-foreground hover:text-primary" />
                      </button>
                    )}
                  </div>
                )
              ) : (
                editingVenue ? (
                  <div className="flex items-center gap-1.5 mt-1">
                    <Input
                      value={venueDraft}
                      onChange={e => setVenueDraft(e.target.value)}
                      placeholder="e.g. Room 204, Main Building"
                      className="h-8 text-xs"
                      autoFocus
                      onKeyDown={e => e.key === 'Enter' && handleSaveVenue()}
                    />
                    <Button size="icon" variant="ghost" className="h-7 w-7 shrink-0" onClick={handleSaveVenue}>
                      <Check className="w-3.5 h-3.5 text-success" />
                    </Button>
                    <Button size="icon" variant="ghost" className="h-7 w-7 shrink-0" onClick={() => setEditingVenue(false)}>
                      <X className="w-3.5 h-3.5 text-destructive" />
                    </Button>
                  </div>
                ) : (
                  <div className="flex items-center gap-1.5 group/venue">
                    <p className="text-muted-foreground truncate">{displayLocation}</p>
                    {canEdit && (
                      <button onClick={handleStartEditVenue} className="opacity-0 group-hover/venue:opacity-100 transition-opacity shrink-0">
                        <Pencil className="w-3.5 h-3.5 text-muted-foreground hover:text-primary" />
                      </button>
                    )}
                  </div>
                )
              )}
            </div>
          </div>

          <div className="flex items-center gap-3 text-sm">
            <User className="w-4 h-4 text-muted-foreground" />
            <div>
              <p className="font-medium text-foreground">Tutor</p>
              <p className="text-muted-foreground">{booking.tutorName}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <User className="w-4 h-4 text-muted-foreground" />
            <div>
              <p className="font-medium text-foreground">Student</p>
              <p className="text-muted-foreground">{booking.studentName}</p>
            </div>
          </div>
        </div>
        {booking.notes && (
          <div className="mt-4 p-3 rounded-lg bg-muted/50">
            <p className="text-sm text-muted-foreground">{booking.notes}</p>
          </div>
        )}
        {booking.status === 'upcoming' && (
          <div className="mt-4 pt-4 border-t border-border">
            <a
              href={buildGoogleCalendarUrl(booking)}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button variant="outline" size="sm">
                <CalendarPlus className="w-4 h-4 mr-2" />
                Add to Google Calendar
              </Button>
            </a>
          </div>
        )}
      </div>

      {report && (
        <div className="rounded-xl border border-border bg-card p-6 shadow-card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-heading font-semibold text-foreground flex items-center gap-2">
              <BookOpen className="w-5 h-5" /> Class Report
            </h2>
            <AttendanceBadge status={report.attendanceStatus} />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h4 className="text-sm font-semibold text-foreground mb-1">Topics Taught</h4>
              <p className="text-sm text-muted-foreground">{report.topicsTaught}</p>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-foreground mb-1">Performance</h4>
              <p className="text-sm text-muted-foreground">{report.performanceSummary}</p>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-foreground mb-1">Homework</h4>
              <p className="text-sm text-muted-foreground">{report.homeworkAssigned}</p>
            </div>
            <div>
              <h4 className="text-sm font-semibold text-foreground mb-1">Next Steps</h4>
              <p className="text-sm text-muted-foreground">{report.nextSteps}</p>
            </div>
          </div>
          {user?.role === 'admin' && report.internalNote && (
            <div className="mt-4 p-3 rounded-lg bg-destructive/5 border border-destructive/20">
              <h4 className="text-sm font-semibold text-destructive mb-1">Internal Note</h4>
              <p className="text-sm text-muted-foreground">{report.internalNote}</p>
            </div>
          )}
        </div>
      )}

      {!report && booking.status === 'completed' && user?.role === 'tutor' && (
        <div className="rounded-xl border-2 border-dashed border-border p-8 text-center">
          <p className="text-muted-foreground mb-3">No report submitted yet for this class</p>
          <Button onClick={() => navigate('/submit-report')}>Submit Report</Button>
        </div>
      )}
    </div>
  );
}
