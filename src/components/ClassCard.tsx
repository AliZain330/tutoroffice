import { ClassBooking } from '@/types';
import { cn } from '@/lib/utils';
import { ClassStatusBadge } from './StatusBadge';
import { Clock, MapPin, Video, User, AlertTriangle, Users, CalendarPlus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { buildGoogleCalendarUrl } from '@/lib/googleCalendar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';

interface ClassCardProps {
  booking: ClassBooking;
  showTutor?: boolean;
  showStudent?: boolean;
  onUpdateBooking?: (updated: ClassBooking) => void;
}

export function ClassCard({ booking, showTutor = true, showStudent = true, onUpdateBooking }: ClassCardProps) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [showFillDialog, setShowFillDialog] = useState(false);
  const [linkValue, setLinkValue] = useState(booking.meetingLink || '');
  const [venueValue, setVenueValue] = useState(booking.location || '');

  const isTutor = user?.role === 'tutor';
  const isUpcoming = booking.status === 'upcoming';
  const missingLink = booking.mode === 'online' && !booking.meetingLink && isUpcoming;
  const missingVenue = booking.mode === 'in-person' && !booking.location && isUpcoming;
  const hasMissing = missingLink || missingVenue;

  const handleMissingClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isTutor && onUpdateBooking) {
      setShowFillDialog(true);
    }
  };

  const handleSave = () => {
    if (!onUpdateBooking) return;
    const updated = { ...booking };
    if (missingLink && linkValue.trim()) {
      updated.meetingLink = linkValue.trim();
    }
    if (missingVenue && venueValue.trim()) {
      updated.location = venueValue.trim();
    }
    onUpdateBooking(updated);
    setShowFillDialog(false);
  };

  return (
    <>
      <div
        onClick={() => navigate(`/class/${booking.id}`)}
        className="group rounded-xl border border-border bg-card p-4 shadow-card hover:shadow-card-hover transition-all cursor-pointer animate-fade-in"
      >
        <div className="flex items-start justify-between mb-3">
          <div>
            <h3 className="font-heading font-semibold text-foreground group-hover:text-primary transition-colors">
              {booking.subject}
            </h3>
            <div className="flex items-center gap-2 mt-0.5">
              <p className="text-xs text-muted-foreground">{booking.grade}</p>
              <span className={cn(
                'text-[10px] font-medium px-1.5 py-0.5 rounded-full',
                booking.classType === 'group'
                  ? 'bg-secondary/10 text-secondary'
                  : 'bg-primary/10 text-primary'
              )}>
                {booking.classType === 'group' ? 'Group' : '1:1'}
              </span>
            </div>
          </div>
          <ClassStatusBadge status={booking.status} />
        </div>
        <div className="space-y-1.5 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <Clock className="w-3.5 h-3.5" />
            <span>{booking.date} · {booking.startTime} – {booking.endTime}</span>
          </div>
          {showTutor && (
            <div className="flex items-center gap-2">
              <User className="w-3.5 h-3.5" />
              <span>Tutor: {booking.tutorName}</span>
            </div>
          )}
          {showStudent && (
            <div className="flex items-center gap-2">
              <User className="w-3.5 h-3.5" />
              <span>Student: {booking.studentName}</span>
            </div>
          )}
          <div className="flex items-center gap-2">
            {booking.mode === 'online' ? <Video className="w-3.5 h-3.5" /> : <MapPin className="w-3.5 h-3.5" />}
            <span className="capitalize">{booking.mode}{booking.mode === 'online' && booking.meetingLink ? ' · Link available' : ''}{booking.mode === 'in-person' && booking.location ? ` · ${booking.location}` : ''}</span>
          </div>
          {hasMissing && (
            <div
              onClick={handleMissingClick}
              className={`flex items-center gap-2 mt-1.5 px-2 py-1.5 rounded-lg border border-warning/40 bg-warning/10 ${isTutor && onUpdateBooking ? 'cursor-pointer hover:bg-warning/20 transition-colors' : ''}`}
            >
              <AlertTriangle className="w-3.5 h-3.5 text-warning shrink-0" />
              <span className="text-xs font-medium text-warning">
                {missingLink ? 'Meeting link missing' : 'Venue missing'}
                {isTutor && onUpdateBooking && ' — click to add'}
              </span>
            </div>
          )}
          {booking.status === 'upcoming' && (
            <a
              href={buildGoogleCalendarUrl(booking)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="flex items-center gap-1.5 mt-2 text-xs font-medium text-primary hover:underline transition-colors"
            >
              <CalendarPlus className="w-3.5 h-3.5" />
              Add to Google Calendar
            </a>
          )}
        </div>
      </div>

      {/* Fill-in dialog for tutors */}
      <Dialog open={showFillDialog} onOpenChange={setShowFillDialog}>
        <DialogContent className="max-w-md" onClick={e => e.stopPropagation()}>
          <DialogHeader>
            <DialogTitle>{missingLink ? 'Add Meeting Link' : 'Add Venue'}</DialogTitle>
            <DialogDescription>
              {missingLink
                ? 'Provide the online meeting link for this class'
                : 'Provide the venue/location for this class'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div className="text-sm text-muted-foreground">
              <p><strong>{booking.subject}</strong> · {booking.date} · {booking.startTime}–{booking.endTime}</p>
              <p>Student: {booking.studentName}</p>
            </div>
            {missingLink && (
              <div className="space-y-2">
                <Label>Meeting Link</Label>
                <Input placeholder="https://meet.google.com/..." value={linkValue} onChange={e => setLinkValue(e.target.value)} />
              </div>
            )}
            {missingVenue && (
              <div className="space-y-2">
                <Label>Venue</Label>
                <Input placeholder="e.g. Room 204, Main Building" value={venueValue} onChange={e => setVenueValue(e.target.value)} />
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowFillDialog(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={missingLink ? !linkValue.trim() : !venueValue.trim()}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
