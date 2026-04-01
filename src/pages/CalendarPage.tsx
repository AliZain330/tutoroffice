import { useAuth } from '@/contexts/AuthContext';
import { classBookings, parentProfiles } from '@/data/mockData';
import { ClassStatusBadge } from '@/components/StatusBadge';
import { ChevronLeft, ChevronRight, Clock, MapPin, Video, X } from 'lucide-react';
import { useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { ClassBooking } from '@/types';
import ClassEventDialog from '@/components/ClassEventDialog';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export default function CalendarPage() {
  const { user } = useAuth();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedBooking, setSelectedBooking] = useState<ClassBooking | null>(null);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const fmt = (d: Date) => d.toISOString().split('T')[0];

  const filteredBookings = useMemo(() => {
    if (!user) return [];
    if (user.role === 'admin') return classBookings;
    if (user.role === 'tutor') return classBookings.filter(c => c.tutorId === user.id);
    if (user.role === 'student') return classBookings.filter(c => c.studentId === user.id);
    if (user.role === 'parent') {
      const parent = parentProfiles.find(p => p.id === user.id);
      return classBookings.filter(c => parent?.childrenIds.includes(c.studentId));
    }
    return [];
  }, [user]);

  const prev = () => setCurrentDate(new Date(year, month - 1, 1));
  const next = () => setCurrentDate(new Date(year, month + 1, 1));

  const selectedDayBookings = useMemo(() => {
    if (!selectedDate) return [];
    return filteredBookings
      .filter(c => c.date === selectedDate)
      .sort((a, b) => a.startTime.localeCompare(b.startTime));
  }, [selectedDate, filteredBookings]);

  const selectedDateObj = selectedDate ? new Date(selectedDate + 'T00:00:00') : null;
  const selectedLabel = selectedDateObj
    ? `${DAYS[selectedDateObj.getDay()]}, ${MONTHS[selectedDateObj.getMonth()]} ${selectedDateObj.getDate()}, ${selectedDateObj.getFullYear()}`
    : '';

  const calendarDays: (number | null)[] = [];
  for (let i = 0; i < firstDay; i++) calendarDays.push(null);
  for (let i = 1; i <= daysInMonth; i++) calendarDays.push(i);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-heading font-bold text-foreground">Calendar</h1>
        <p className="text-muted-foreground">Click on a day to view its schedule</p>
      </div>

      <div className="rounded-xl border border-border bg-card shadow-card overflow-hidden">
        <div className="flex items-center justify-between p-4 border-b border-border">
          <Button variant="ghost" size="icon" onClick={prev}><ChevronLeft className="w-4 h-4" /></Button>
          <h2 className="font-heading font-semibold text-foreground">{MONTHS[month]} {year}</h2>
          <Button variant="ghost" size="icon" onClick={next}><ChevronRight className="w-4 h-4" /></Button>
        </div>

        <div className="grid grid-cols-7">
          {DAYS.map(d => (
            <div key={d} className="p-2 text-center text-xs font-semibold text-muted-foreground border-b border-border bg-muted/30">
              {d}
            </div>
          ))}
          {calendarDays.map((day, i) => {
            if (day === null) return <div key={`empty-${i}`} className="min-h-[100px] border-b border-r border-border bg-muted/10" />;
            const dateStr = fmt(new Date(year, month, day));
            const dayBookings = filteredBookings.filter(c => c.date === dateStr);
            const isToday = dateStr === fmt(new Date());
            const isSelected = dateStr === selectedDate;
            return (
              <div
                key={day}
                onClick={() => setSelectedDate(dateStr)}
                className={`min-h-[100px] border-b border-r border-border p-1.5 cursor-pointer transition-colors hover:bg-accent/50 ${isToday ? 'bg-primary/5' : ''} ${isSelected ? 'ring-2 ring-inset ring-primary bg-primary/10' : ''}`}
              >
                <span className={`text-xs font-medium inline-flex w-6 h-6 items-center justify-center rounded-full ${isToday ? 'bg-primary text-primary-foreground' : 'text-foreground'}`}>
                  {day}
                </span>
                <div className="mt-1 space-y-0.5">
                  {dayBookings.slice(0, 2).map(b => (
                    <div key={b.id} onClick={(e) => { e.stopPropagation(); setSelectedBooking(b); }} className="text-[10px] px-1.5 py-0.5 rounded bg-primary/10 text-primary truncate font-medium hover:bg-primary/20 transition-colors">
                      {b.startTime} {b.subject}
                    </div>
                  ))}
                  {dayBookings.length > 2 && (
                    <div className="text-[10px] text-muted-foreground px-1.5">+{dayBookings.length - 2} more</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Event detail dialog */}
      <ClassEventDialog
        booking={selectedBooking}
        open={!!selectedBooking}
        onOpenChange={(v) => { if (!v) setSelectedBooking(null); }}
      />
    </div>
  );
}
