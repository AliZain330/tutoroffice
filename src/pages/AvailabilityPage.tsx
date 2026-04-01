import { useAuth } from '@/contexts/AuthContext';
import { availabilitySlots } from '@/data/mockData';
import { useState, useMemo, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Copy, Trash2, Check, ChevronLeft, ChevronRight, ZoomIn, ZoomOut } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { format, addDays, startOfWeek, isSameDay, isBefore, startOfDay } from 'date-fns';
import { cn } from '@/lib/utils';
import { useIsMobile } from '@/hooks/use-mobile';

const HOURS = Array.from({ length: 14 }, (_, i) => i + 7); // 7:00 – 20:00
const SLOT_HEIGHT_DEFAULT = 44;
const SLOT_HEIGHT_SMALL = 34;
const SLOT_HEIGHT_LARGE = 54;
const MOBILE_VISIBLE_DAYS = 3;

interface TimeSlot {
  id: string;
  tutorId: string;
  date: string;
  startTime: string;
  endTime: string;
  isBooked: boolean;
}

export default function AvailabilityPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const isMobile = useIsMobile();

  const [slots, setSlots] = useState<TimeSlot[]>(
    availabilitySlots.filter(s => s.tutorId === user?.id)
  );
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState<{ day: number; hour: number } | null>(null);
  const [dragEnd, setDragEnd] = useState<{ day: number; hour: number } | null>(null);
  const [mobileStartDay, setMobileStartDay] = useState<Date>(new Date());
  const [zoomLevel, setZoomLevel] = useState<'small' | 'default' | 'large'>('default');

  const slotHeight = zoomLevel === 'small' ? SLOT_HEIGHT_SMALL : zoomLevel === 'large' ? SLOT_HEIGHT_LARGE : SLOT_HEIGHT_DEFAULT;

  // Week view: 7 days starting from the week of selectedDate
  const weekStart = useMemo(() => startOfWeek(selectedDate, { weekStartsOn: 1 }), [selectedDate]);
  const allWeekDays = useMemo(() => Array.from({ length: 7 }, (_, i) => addDays(weekStart, i)), [weekStart]);

  // On mobile: show MOBILE_VISIBLE_DAYS days starting from mobileStartDay
  const mobileDays = useMemo(() =>
    Array.from({ length: MOBILE_VISIBLE_DAYS }, (_, i) => addDays(mobileStartDay, i)),
    [mobileStartDay]
  );

  const weekDays = isMobile ? mobileDays : allWeekDays;

  // Dates that have slots (for calendar dots)
  const datesWithSlots = useMemo(() => {
    const set = new Set<string>();
    slots.forEach(s => set.add(s.date));
    return set;
  }, [slots]);

  const getSlotsForDayHour = useCallback((dayIndex: number, hour: number) => {
    const dateStr = format(weekDays[dayIndex], 'yyyy-MM-dd');
    return slots.filter(s => {
      const sHour = parseInt(s.startTime.split(':')[0]);
      const eHour = parseInt(s.endTime.split(':')[0]);
      return s.date === dateStr && hour >= sHour && hour < eHour;
    });
  }, [slots, weekDays]);

  const isPastCell = (dayIndex: number, hour: number) => {
    const cellDate = new Date(weekDays[dayIndex]);
    cellDate.setHours(hour, 0, 0, 0);
    return isBefore(cellDate, new Date());
  };

  const handleMouseDown = (dayIndex: number, hour: number) => {
    if (isPastCell(dayIndex, hour)) return;
    const existing = getSlotsForDayHour(dayIndex, hour);
    if (existing.some(s => s.isBooked)) return;
    setIsDragging(true);
    setDragStart({ day: dayIndex, hour });
    setDragEnd({ day: dayIndex, hour });
  };

  const goToPrevWeek = () => setSelectedDate(prev => addDays(prev, -7));
  const goToNextWeek = () => setSelectedDate(prev => addDays(prev, 7));
  const goToPrevDay = () => setMobileStartDay(prev => addDays(prev, -1));
  const goToNextDay = () => setMobileStartDay(prev => addDays(prev, 1));

  const handleZoomIn = () => setZoomLevel(prev => prev === 'small' ? 'default' : 'large');
  const handleZoomOut = () => setZoomLevel(prev => prev === 'large' ? 'default' : 'small');

  const handleMouseEnter = (dayIndex: number, hour: number) => {
    if (!isDragging || !dragStart) return;
    // Lock to same day column
    if (dayIndex === dragStart.day) {
      setDragEnd({ day: dayIndex, hour });
    }
  };

  const handleMouseUp = () => {
    if (!isDragging || !dragStart || !dragEnd) {
      setIsDragging(false);
      setDragStart(null);
      setDragEnd(null);
      return;
    }

    const dayIndex = dragStart.day;
    const startHour = Math.min(dragStart.hour, dragEnd.hour);
    const endHour = Math.max(dragStart.hour, dragEnd.hour) + 1;
    const dateStr = format(weekDays[dayIndex], 'yyyy-MM-dd');

    // Check if we're clicking on an existing unbooked slot to remove it
    if (dragStart.hour === dragEnd.hour) {
      const existing = getSlotsForDayHour(dayIndex, startHour);
      const unbookedExisting = existing.filter(s => !s.isBooked);
      if (unbookedExisting.length > 0) {
        setSlots(prev => prev.filter(s => !unbookedExisting.map(u => u.id).includes(s.id)));
        toast({ title: 'Slot removed' });
        setIsDragging(false);
        setDragStart(null);
        setDragEnd(null);
        return;
      }
    }

    const newSlot: TimeSlot = {
      id: `av-${Date.now()}`,
      tutorId: user!.id,
      date: dateStr,
      startTime: `${String(startHour).padStart(2, '0')}:00`,
      endTime: `${String(endHour).padStart(2, '0')}:00`,
      isBooked: false,
    };

    setSlots(prev => [...prev, newSlot]);
    toast({
      title: 'Availability added',
      description: `${format(weekDays[dayIndex], 'EEE, MMM d')} · ${newSlot.startTime} – ${newSlot.endTime}`,
    });

    setIsDragging(false);
    setDragStart(null);
    setDragEnd(null);
  };

  const getDragRange = () => {
    if (!dragStart || !dragEnd) return null;
    return {
      day: dragStart.day,
      startHour: Math.min(dragStart.hour, dragEnd.hour),
      endHour: Math.max(dragStart.hour, dragEnd.hour),
    };
  };

  const isCellInDragRange = (dayIndex: number, hour: number) => {
    const range = getDragRange();
    if (!range) return false;
    return dayIndex === range.day && hour >= range.startHour && hour <= range.endHour;
  };

  const getCellState = (dayIndex: number, hour: number): 'empty' | 'available' | 'booked' | 'dragging' | 'past' => {
    if (isPastCell(dayIndex, hour)) return 'past';
    if (isDragging && isCellInDragRange(dayIndex, hour)) return 'dragging';
    const existing = getSlotsForDayHour(dayIndex, hour);
    if (existing.some(s => s.isBooked)) return 'booked';
    if (existing.some(s => !s.isBooked)) return 'available';
    return 'empty';
  };

  const copyToNextWeeks = () => {
    const unbookedSlots = slots.filter(s => !s.isBooked);
    const newSlots = [...slots];
    for (let week = 1; week <= 4; week++) {
      unbookedSlots.forEach(s => {
        const d = new Date(s.date);
        d.setDate(d.getDate() + week * 7);
        newSlots.push({
          ...s,
          id: `av-${Date.now()}-${week}-${s.id}`,
          date: format(d, 'yyyy-MM-dd'),
        });
      });
    }
    setSlots(newSlots);
    toast({ title: 'Availability copied', description: 'Copied to next 4 weeks' });
  };

  const clearDay = (dayIndex: number) => {
    const dateStr = format(weekDays[dayIndex], 'yyyy-MM-dd');
    setSlots(prev => prev.filter(s => s.date !== dateStr || s.isBooked));
    toast({ title: 'Day cleared' });
  };

  const roleLabel = user?.role === 'student' ? 'My Free Time' : 'My Availability';

  return (
    <div className="space-y-6 animate-fade-in" onMouseUp={handleMouseUp}>
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-heading font-bold text-foreground">{roleLabel}</h1>
          <p className="text-muted-foreground text-sm">
            Click and drag on the grid to mark when you're available
          </p>
        </div>
        {user?.role === 'tutor' && (
          <Button variant="outline" onClick={copyToNextWeeks}>
            <Copy className="w-4 h-4 mr-2" />Copy to Next 4 Weeks
          </Button>
        )}
      </div>

      <div className="flex gap-6 flex-col lg:flex-row">
        {/* Mini calendar for week selection */}
        <div className="shrink-0">
          <div className="rounded-xl border border-border bg-card shadow-card">
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={(d) => d && setSelectedDate(d)}
              className="p-3 pointer-events-auto"
              modifiers={{ hasSlots: (date) => datesWithSlots.has(format(date, 'yyyy-MM-dd')) }}
              modifiersClassNames={{ hasSlots: 'border-2 border-primary/40' }}
            />
          </div>

          {/* Legend */}
          <div className="mt-4 space-y-2 px-1">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Legend</p>
            <div className="flex items-center gap-2 text-sm text-foreground">
              <div className="w-4 h-4 rounded bg-primary/20 border border-primary/40" />
              <span>Available</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-foreground">
              <div className="w-4 h-4 rounded bg-accent border border-accent-foreground/20" />
              <span>Booked</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <div className="w-4 h-4 rounded border border-border bg-muted/30" />
              <span>Empty</span>
            </div>
          </div>
        </div>

        {/* Week time grid */}
        <div className="flex-1 rounded-xl border border-border bg-card shadow-card overflow-hidden">
          {/* Mobile zoom controls */}
          {isMobile && (
            <div className="flex items-center justify-end gap-1 p-2 border-b border-border bg-muted/20">
              <button onClick={handleZoomOut} className="p-1.5 rounded-lg hover:bg-muted transition-colors" title="Zoom out">
                <ZoomOut className="w-4 h-4 text-muted-foreground" />
              </button>
              <span className="text-[10px] text-muted-foreground px-1 capitalize">{zoomLevel}</span>
              <button onClick={handleZoomIn} className="p-1.5 rounded-lg hover:bg-muted transition-colors" title="Zoom in">
                <ZoomIn className="w-4 h-4 text-muted-foreground" />
              </button>
            </div>
          )}

          <div className="overflow-x-auto">
            <div className={isMobile ? '' : 'min-w-[700px]'}>
              {/* Day headers */}
              <div className={cn(
                'border-b border-border grid',
                isMobile
                  ? `grid-cols-[48px_repeat(${MOBILE_VISIBLE_DAYS},1fr)]`
                  : 'grid-cols-[60px_repeat(7,1fr)]'
              )}>
                <div className="p-2 flex items-center justify-center gap-1">
                  <button
                    onClick={isMobile ? goToPrevDay : goToPrevWeek}
                    className="p-0.5 rounded hover:bg-muted transition-colors"
                    title={isMobile ? 'Previous day' : 'Previous week'}
                  >
                    <ChevronLeft className="w-4 h-4 text-muted-foreground" />
                  </button>
                  <button
                    onClick={isMobile ? goToNextDay : goToNextWeek}
                    className="p-0.5 rounded hover:bg-muted transition-colors"
                    title={isMobile ? 'Next day' : 'Next week'}
                  >
                    <ChevronRight className="w-4 h-4 text-muted-foreground" />
                  </button>
                </div>
                {weekDays.map((day, i) => (
                  <div
                    key={i}
                    className={cn(
                      'p-2 text-center border-l border-border',
                      isSameDay(day, new Date()) && 'bg-primary/5'
                    )}
                  >
                    <p className="text-xs font-semibold text-muted-foreground">{format(day, 'EEE')}</p>
                    <p className={cn(
                      isMobile ? 'text-base font-bold' : 'text-lg font-bold',
                      isSameDay(day, new Date()) ? 'text-primary' : 'text-foreground'
                    )}>
                      {format(day, 'd')}
                    </p>
                    <button
                      onClick={() => clearDay(i)}
                      className="text-[10px] text-muted-foreground hover:text-destructive transition-colors mt-0.5"
                      title="Clear day"
                    >
                      <Trash2 className="w-3 h-3 mx-auto" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Time rows */}
              <div className="relative select-none">
                {HOURS.map(hour => (
                  <div
                    key={hour}
                    className={cn(
                      'grid',
                      isMobile
                        ? `grid-cols-[48px_repeat(${MOBILE_VISIBLE_DAYS},1fr)]`
                        : 'grid-cols-[60px_repeat(7,1fr)]'
                    )}
                    style={{ height: isMobile ? slotHeight : SLOT_HEIGHT_DEFAULT }}
                  >
                    <div className={cn(
                      'flex items-center justify-end pr-2 text-xs text-muted-foreground font-medium border-r border-border',
                      isMobile && 'text-[10px] pr-1'
                    )}>
                      {`${String(hour).padStart(2, '0')}:00`}
                    </div>
                    {weekDays.map((_, dayIndex) => {
                      const state = getCellState(dayIndex, hour);
                      return (
                        <div
                          key={dayIndex}
                          onMouseDown={() => handleMouseDown(dayIndex, hour)}
                          onMouseEnter={() => handleMouseEnter(dayIndex, hour)}
                          onTouchStart={() => handleMouseDown(dayIndex, hour)}
                          className={cn(
                            'border-l border-b border-border transition-colors duration-100 flex items-center justify-center',
                            state === 'past' && 'bg-muted/40 cursor-not-allowed',
                            state === 'empty' && 'cursor-pointer hover:bg-primary/10',
                            state === 'available' && 'bg-primary/15 border-primary/20 cursor-pointer hover:bg-primary/25',
                            state === 'booked' && 'bg-accent cursor-not-allowed',
                            state === 'dragging' && 'bg-primary/30 ring-1 ring-inset ring-primary/50',
                          )}
                        >
                          {state === 'available' && (
                            <Check className={cn('text-primary/60', isMobile ? 'w-2.5 h-2.5' : 'w-3 h-3')} />
                          )}
                          {state === 'booked' && (
                            <span className="text-[10px] font-medium text-accent-foreground/60">Booked</span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
