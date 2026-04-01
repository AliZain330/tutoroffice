import { useState, useMemo } from 'react';
import { tutorProfiles, studentProfiles, availabilitySlots, classBookings, parentProfiles } from '@/data/mockData';
import { TutorProfile, StudentProfile, ClassBooking } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { ArrowLeft, Search, User, GraduationCap, Check, X, Clock, Users } from 'lucide-react';
import { format, addDays, startOfWeek, isSameDay } from 'date-fns';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';

const HOURS = Array.from({ length: 14 }, (_, i) => i + 7);
const SLOT_HEIGHT = 40;

type Step = 'select-tutor' | 'select-students' | 'view-overlap' | 'confirm';

interface SelectedSlot {
  date: string;
  hour: number;
  key: string;
}

interface NewBookingWizardProps {
  open: boolean;
  onClose: () => void;
  onBookingCreated: (booking: ClassBooking) => void;
}

export function NewBookingWizard({ open, onClose, onBookingCreated }: NewBookingWizardProps) {
  const { toast } = useToast();
  const [step, setStep] = useState<Step>('select-tutor');
  const [searchTutor, setSearchTutor] = useState('');
  const [searchStudent, setSearchStudent] = useState('');
  const [selectedTutor, setSelectedTutor] = useState<TutorProfile | null>(null);
  const [selectedStudents, setSelectedStudents] = useState<StudentProfile[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [selectedSlots, setSelectedSlots] = useState<SelectedSlot[]>([]);
  const [bookingMode, setBookingMode] = useState<'online' | 'in-person'>('online');
  const [bookingSubject, setBookingSubject] = useState('');
  const [bookingLink, setBookingLink] = useState('');
  const [bookingVenue, setBookingVenue] = useState('');

  const weekStart = useMemo(() => startOfWeek(selectedDate, { weekStartsOn: 1 }), [selectedDate]);
  const weekDays = useMemo(() => Array.from({ length: 7 }, (_, i) => addDays(weekStart, i)), [weekStart]);

  const reset = () => {
    setStep('select-tutor');
    setSearchTutor('');
    setSearchStudent('');
    setSelectedTutor(null);
    setSelectedStudents([]);
    setSelectedDate(new Date());
    setSelectedSlots([]);
    setBookingMode('online');
    setBookingSubject('');
    setBookingLink('');
    setBookingVenue('');
  };

  const handleClose = () => { reset(); onClose(); };

  const filteredTutors = useMemo(() =>
    tutorProfiles.filter(t =>
      t.name.toLowerCase().includes(searchTutor.toLowerCase()) ||
      t.subjects.some(s => s.toLowerCase().includes(searchTutor.toLowerCase()))
    ), [searchTutor]);

  const filteredStudents = useMemo(() =>
    studentProfiles.filter(s =>
      s.name.toLowerCase().includes(searchStudent.toLowerCase()) ||
      s.grade.toLowerCase().includes(searchStudent.toLowerCase())
    ), [searchStudent]);

  const tutorFreeSlots = useMemo(() => {
    if (!selectedTutor) return [];
    return availabilitySlots.filter(s => s.tutorId === selectedTutor.id && !s.isBooked);
  }, [selectedTutor]);

  const tutorBookedSlots = useMemo(() => {
    if (!selectedTutor) return [];
    return classBookings.filter(c => c.tutorId === selectedTutor.id && c.status !== 'cancelled');
  }, [selectedTutor]);

  const studentsBookedSlots = useMemo(() => {
    if (selectedStudents.length === 0) return [];
    const studentIds = selectedStudents.map(s => s.id);
    return classBookings.filter(c => studentIds.includes(c.studentId) && c.status !== 'cancelled');
  }, [selectedStudents]);

  const getCellState = (dayIndex: number, hour: number): 'empty' | 'free' | 'tutor-busy' | 'student-busy' | 'both-busy' => {
    const dateStr = format(weekDays[dayIndex], 'yyyy-MM-dd');
    const hourStr = `${String(hour).padStart(2, '0')}:00`;

    const tutorBusy = tutorBookedSlots.some(c =>
      c.date === dateStr && c.startTime <= hourStr && c.endTime > hourStr
    );
    const studentBusy = studentsBookedSlots.some(c =>
      c.date === dateStr && c.startTime <= hourStr && c.endTime > hourStr
    );

    if (tutorBusy && studentBusy) return 'both-busy';
    if (tutorBusy) return 'tutor-busy';
    if (studentBusy) return 'student-busy';

    const tutorFree = tutorFreeSlots.some(s => {
      const sHour = parseInt(s.startTime.split(':')[0]);
      const eHour = parseInt(s.endTime.split(':')[0]);
      return s.date === dateStr && hour >= sHour && hour < eHour;
    });

    if (tutorFree) return 'free';
    return 'empty';
  };

  const isSlotSelected = (date: string, hour: number) =>
    selectedSlots.some(s => s.key === `${date}|${hour}`);

  const handleCellClick = (dayIndex: number, hour: number) => {
    const state = getCellState(dayIndex, hour);
    if (state !== 'free') return;
    const dateStr = format(weekDays[dayIndex], 'yyyy-MM-dd');
    const key = `${dateStr}|${hour}`;

    setSelectedSlots(prev => {
      const exists = prev.find(s => s.key === key);
      if (exists) return prev.filter(s => s.key !== key);
      return [...prev, { date: dateStr, hour, key }];
    });
  };

  const removeSlot = (key: string) => {
    setSelectedSlots(prev => prev.filter(s => s.key !== key));
  };

  const toggleStudent = (student: StudentProfile) => {
    setSelectedStudents(prev => {
      const exists = prev.find(s => s.id === student.id);
      if (exists) return prev.filter(s => s.id !== student.id);
      return [...prev, student];
    });
  };

  const handleDone = () => {
    if (selectedSlots.length === 0) return;
    if (!bookingSubject && selectedTutor?.subjects.length) {
      setBookingSubject(selectedTutor.subjects[0]);
    }
    setStep('confirm');
  };

  const handleConfirmAll = () => {
    if (!selectedTutor || selectedStudents.length === 0 || selectedSlots.length === 0) return;
    const isGroup = selectedStudents.length > 1;

    const sorted = [...selectedSlots].sort((a, b) => a.date.localeCompare(b.date) || a.hour - b.hour);

    let count = 0;
    sorted.forEach((slot, i) => {
      selectedStudents.forEach((student, j) => {
        const parent = parentProfiles.find(p => p.childrenIds.includes(student.id));
        const newBooking: ClassBooking = {
          id: `c-${Date.now()}-${i}-${j}`,
          tutorId: selectedTutor.id,
          tutorName: selectedTutor.name,
          studentId: student.id,
          studentName: student.name,
          parentId: parent?.id || '',
          parentName: parent?.name || '',
          subject: bookingSubject,
          grade: student.grade,
          date: slot.date,
          startTime: `${String(slot.hour).padStart(2, '0')}:00`,
          endTime: `${String(slot.hour + 1).padStart(2, '0')}:00`,
          duration: 60,
          classType: isGroup ? 'group' : '1:1',
          mode: bookingMode,
          meetingLink: bookingMode === 'online' && bookingLink ? bookingLink : undefined,
          location: bookingMode === 'in-person' && bookingVenue ? bookingVenue : undefined,
          status: 'upcoming',
        };
        onBookingCreated(newBooking);
        count++;
      });
    });

    const studentNames = selectedStudents.map(s => s.name).join(', ');
    toast({
      title: `${count} booking${count > 1 ? 's' : ''} created`,
      description: `${bookingSubject} · ${selectedTutor.name} ↔ ${studentNames}`,
    });
    handleClose();
  };

  const sortedSelectedSlots = [...selectedSlots].sort((a, b) => a.date.localeCompare(b.date) || a.hour - b.hour);

  return (
    <Dialog open={open} onOpenChange={(o) => !o && handleClose()}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-heading text-xl">
            {step === 'select-tutor' && 'Step 1: Select a Tutor'}
            {step === 'select-students' && 'Step 2: Select Students'}
            {step === 'view-overlap' && 'Step 3: Select Available Slots'}
            {step === 'confirm' && 'Step 4: Confirm Bookings'}
          </DialogTitle>
          <DialogDescription>
            {step === 'select-tutor' && 'Search or choose a tutor to see their calendar'}
            {step === 'select-students' && 'Select one or more students for this class'}
            {step === 'view-overlap' && 'Click green slots to select multiple sessions, then press Done'}
            {step === 'confirm' && `Review and confirm ${selectedSlots.length} slot${selectedSlots.length > 1 ? 's' : ''} × ${selectedStudents.length} student${selectedStudents.length > 1 ? 's' : ''}`}
          </DialogDescription>
        </DialogHeader>

        {/* STEP 1: Select Tutor */}
        {step === 'select-tutor' && (
          <div className="space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Search by name or subject..." value={searchTutor} onChange={e => setSearchTutor(e.target.value)} className="pl-10" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[400px] overflow-y-auto">
              {filteredTutors.map(t => (
                <button key={t.id} onClick={() => { setSelectedTutor(t); setStep('select-students'); }}
                  className="flex items-start gap-3 p-4 rounded-xl border border-border bg-card hover:bg-muted/50 hover:border-primary/30 transition-all text-left">
                  <div className="w-10 h-10 rounded-full gradient-primary flex items-center justify-center text-sm font-semibold text-primary-foreground shrink-0">
                    {t.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{t.name}</p>
                    <p className="text-xs text-muted-foreground">{t.subjects.join(', ')}</p>
                    <p className="text-xs text-muted-foreground">{t.qualifications.join(' · ')}</p>
                  </div>
                </button>
              ))}
              {filteredTutors.length === 0 && <p className="col-span-2 text-center text-muted-foreground py-8">No tutors found</p>}
            </div>
          </div>
        )}

        {/* STEP 2: Select Students (multi-select) */}
        {step === 'select-students' && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50 text-sm">
              <GraduationCap className="w-4 h-4 text-primary" />
              <span className="text-muted-foreground">Tutor:</span>
              <span className="font-medium text-foreground">{selectedTutor?.name}</span>
              <Button variant="ghost" size="sm" className="ml-auto h-7 text-xs" onClick={() => setStep('select-tutor')}>
                <ArrowLeft className="w-3 h-3 mr-1" /> Change
              </Button>
            </div>

            {/* Selected students chips */}
            {selectedStudents.length > 0 && (
              <div className="flex flex-wrap gap-1.5 p-3 rounded-lg border border-primary/30 bg-primary/5">
                <span className="text-xs font-semibold text-foreground mr-1 flex items-center gap-1">
                  <Users className="w-3.5 h-3.5" /> {selectedStudents.length} selected:
                </span>
                {selectedStudents.map(s => (
                  <Badge key={s.id} variant="secondary" className="gap-1 text-xs">
                    {s.name}
                    <button onClick={() => toggleStudent(s)} className="ml-0.5 hover:text-destructive">
                      <X className="w-3 h-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}

            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Search by name or grade..." value={searchStudent} onChange={e => setSearchStudent(e.target.value)} className="pl-10" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[400px] overflow-y-auto">
              {filteredStudents.map(s => {
                const isSelected = selectedStudents.some(sel => sel.id === s.id);
                return (
                  <button key={s.id} onClick={() => toggleStudent(s)}
                    className={cn(
                      "flex items-start gap-3 p-4 rounded-xl border transition-all text-left",
                      isSelected
                        ? "border-primary/50 bg-primary/5 ring-1 ring-primary/30"
                        : "border-border bg-card hover:bg-muted/50 hover:border-primary/30"
                    )}>
                    <Checkbox checked={isSelected} className="mt-1 pointer-events-none" />
                    <div className="w-10 h-10 rounded-full gradient-secondary flex items-center justify-center text-sm font-semibold text-secondary-foreground shrink-0">
                      {s.name.split(' ').map(n => n[0]).join('')}
                    </div>
                    <div>
                      <p className="font-medium text-foreground">{s.name}</p>
                      <p className="text-xs text-muted-foreground">{s.grade}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex justify-end">
              <Button onClick={() => setStep('view-overlap')} disabled={selectedStudents.length === 0}>
                Continue with {selectedStudents.length} student{selectedStudents.length !== 1 ? 's' : ''}
              </Button>
            </div>
          </div>
        )}

        {/* STEP 3: Overlap Calendar with Multi-Select */}
        {step === 'view-overlap' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2 p-3 rounded-lg bg-muted/50 text-sm">
              <GraduationCap className="w-4 h-4 text-primary" />
              <span className="font-medium text-foreground">{selectedTutor?.name}</span>
              <span className="text-muted-foreground">↔</span>
              {selectedStudents.length === 1 ? (
                <>
                  <User className="w-4 h-4 text-secondary" />
                  <span className="font-medium text-foreground">{selectedStudents[0].name}</span>
                </>
              ) : (
                <>
                  <Users className="w-4 h-4 text-secondary" />
                  <span className="font-medium text-foreground">{selectedStudents.length} students</span>
                </>
              )}
              <Button variant="ghost" size="sm" className="ml-auto h-7 text-xs" onClick={() => setStep('select-students')}>
                <ArrowLeft className="w-3 h-3 mr-1" /> Back
              </Button>
            </div>

            {/* Legend */}
            <div className="flex flex-wrap gap-4 text-xs">
              <div className="flex items-center gap-1.5">
                <div className="w-4 h-4 rounded bg-success/30 border border-success/50" />
                <span className="text-foreground">Both Free</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-4 h-4 rounded bg-primary/40 border border-primary/60" />
                <span className="text-foreground">Selected</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-4 h-4 rounded bg-destructive/25 border border-destructive/40" />
                <span className="text-foreground">Busy</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-4 h-4 rounded border border-border bg-muted/30" />
                <span className="text-muted-foreground">No availability</span>
              </div>
            </div>

            {/* Selected slots summary */}
            {selectedSlots.length > 0 && (
              <div className="p-3 rounded-lg border border-primary/30 bg-primary/5 space-y-2">
                <p className="text-xs font-semibold text-foreground">{selectedSlots.length} slot{selectedSlots.length > 1 ? 's' : ''} selected</p>
                <div className="flex flex-wrap gap-1.5">
                  {sortedSelectedSlots.map(s => (
                    <Badge key={s.key} variant="secondary" className="gap-1 text-xs">
                      {s.date} {String(s.hour).padStart(2, '0')}:00
                      <button onClick={() => removeSlot(s.key)} className="ml-0.5 hover:text-destructive">
                        <X className="w-3 h-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            <div className="flex gap-4 flex-col lg:flex-row">
              <div className="shrink-0">
                <Calendar mode="single" selected={selectedDate} onSelect={(d) => d && setSelectedDate(d)} className="rounded-xl border border-border p-3" />
              </div>

              <div className="flex-1 rounded-xl border border-border bg-card overflow-hidden">
                <div className="overflow-x-auto">
                  <div className="min-w-[600px]">
                    <div className="grid grid-cols-[50px_repeat(7,1fr)] border-b border-border">
                      <div className="p-2" />
                      {weekDays.map((day, i) => (
                        <div key={i} className={cn('p-2 text-center border-l border-border', isSameDay(day, new Date()) && 'bg-primary/5')}>
                          <p className="text-[10px] font-semibold text-muted-foreground">{format(day, 'EEE')}</p>
                          <p className={cn('text-sm font-bold', isSameDay(day, new Date()) ? 'text-primary' : 'text-foreground')}>{format(day, 'd')}</p>
                        </div>
                      ))}
                    </div>
                    <div className="select-none">
                      {HOURS.map(hour => (
                        <div key={hour} className="grid grid-cols-[50px_repeat(7,1fr)]" style={{ height: SLOT_HEIGHT }}>
                          <div className="flex items-center justify-end pr-2 text-[10px] text-muted-foreground font-medium border-r border-border">
                            {`${String(hour).padStart(2, '0')}:00`}
                          </div>
                          {weekDays.map((_, dayIndex) => {
                            const state = getCellState(dayIndex, hour);
                            const dateStr = format(weekDays[dayIndex], 'yyyy-MM-dd');
                            const selected = isSlotSelected(dateStr, hour);
                            return (
                              <div
                                key={dayIndex}
                                onClick={() => handleCellClick(dayIndex, hour)}
                                className={cn(
                                  'border-l border-b border-border transition-colors flex items-center justify-center text-[10px] font-medium',
                                  state === 'empty' && 'bg-muted/10',
                                  state === 'free' && !selected && 'bg-success/20 border-success/30 cursor-pointer hover:bg-success/35',
                                  state === 'free' && selected && 'bg-primary/30 border-primary/50 cursor-pointer ring-1 ring-inset ring-primary/60',
                                  state === 'tutor-busy' && 'bg-destructive/15 cursor-not-allowed',
                                  state === 'student-busy' && 'bg-destructive/15 cursor-not-allowed',
                                  state === 'both-busy' && 'bg-destructive/25 cursor-not-allowed',
                                )}
                              >
                                {state === 'free' && selected && <Check className="w-3.5 h-3.5 text-primary" />}
                                {state === 'free' && !selected && <span className="text-success/50">+</span>}
                                {(state === 'tutor-busy' || state === 'student-busy' || state === 'both-busy') && (
                                  <span className="text-destructive/60">✕</span>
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

            {/* Done button */}
            <div className="flex justify-end">
              <Button onClick={handleDone} disabled={selectedSlots.length === 0} size="lg">
                <Check className="w-4 h-4 mr-2" />
                Done — {selectedSlots.length} slot{selectedSlots.length !== 1 ? 's' : ''} selected
              </Button>
            </div>
          </div>
        )}

        {/* STEP 4: Confirm All */}
        {step === 'confirm' && (
          <div className="space-y-4">
            <Button variant="ghost" size="sm" className="text-xs" onClick={() => setStep('view-overlap')}>
              <ArrowLeft className="w-3 h-3 mr-1" /> Back to calendar
            </Button>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl border border-border bg-muted/30">
              <div>
                <p className="text-xs text-muted-foreground mb-1">Tutor</p>
                <p className="font-medium text-foreground">{selectedTutor?.name}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">
                  {selectedStudents.length > 1 ? `Students (${selectedStudents.length})` : 'Student'}
                </p>
                <div className="flex flex-wrap gap-1">
                  {selectedStudents.map(s => (
                    <Badge key={s.id} variant="secondary" className="text-xs">{s.name}</Badge>
                  ))}
                </div>
              </div>
              {selectedStudents.length > 1 && (
                <div className="sm:col-span-2">
                  <p className="text-xs text-muted-foreground mb-1">Class Type</p>
                  <Badge className="text-xs">Group ({selectedStudents.length} students)</Badge>
                </div>
              )}
            </div>

            {/* List of selected slots */}
            <div className="rounded-xl border border-border overflow-hidden">
              <div className="px-4 py-2 bg-muted/30 border-b border-border">
                <p className="text-sm font-semibold text-foreground">
                  {sortedSelectedSlots.length} Session{sortedSelectedSlots.length > 1 ? 's' : ''}
                  {selectedStudents.length > 1 && ` × ${selectedStudents.length} students = ${sortedSelectedSlots.length * selectedStudents.length} bookings`}
                </p>
              </div>
              <div className="divide-y divide-border max-h-[200px] overflow-y-auto">
                {sortedSelectedSlots.map(slot => (
                  <div key={slot.key} className="flex items-center justify-between px-4 py-2.5">
                    <div className="flex items-center gap-3">
                      <Clock className="w-4 h-4 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium text-foreground">{slot.date}</p>
                        <p className="text-xs text-muted-foreground">{String(slot.hour).padStart(2, '0')}:00 – {String(slot.hour + 1).padStart(2, '0')}:00</p>
                      </div>
                    </div>
                    <button onClick={() => removeSlot(slot.key)} className="text-muted-foreground hover:text-destructive transition-colors">
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <div className="space-y-2">
                <Label>Subject</Label>
                <Select value={bookingSubject} onValueChange={setBookingSubject}>
                  <SelectTrigger><SelectValue placeholder="Select subject" /></SelectTrigger>
                  <SelectContent>
                    {(selectedTutor?.subjects || []).map(s => (
                      <SelectItem key={s} value={s}>{s}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Mode</Label>
                <Select value={bookingMode} onValueChange={(v: 'online' | 'in-person') => setBookingMode(v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="online">Online</SelectItem>
                    <SelectItem value="in-person">In-person</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {bookingMode === 'online' && (
                <div className="space-y-2">
                  <Label>Meeting Link <span className="text-muted-foreground text-xs">(optional)</span></Label>
                  <Input placeholder="https://meet.google.com/..." value={bookingLink} onChange={e => setBookingLink(e.target.value)} />
                  <p className="text-xs text-muted-foreground">Leave empty — tutor can add it later</p>
                </div>
              )}
              {bookingMode === 'in-person' && (
                <div className="space-y-2">
                  <Label>Venue <span className="text-muted-foreground text-xs">(optional)</span></Label>
                  <Input placeholder="e.g. Room 204, Main Building" value={bookingVenue} onChange={e => setBookingVenue(e.target.value)} />
                  <p className="text-xs text-muted-foreground">Leave empty — tutor can add it later</p>
                </div>
              )}
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={handleClose}>Cancel</Button>
              <Button onClick={handleConfirmAll} disabled={!bookingSubject || selectedSlots.length === 0}>
                <Check className="w-4 h-4 mr-2" /> Confirm {selectedSlots.length * selectedStudents.length} Booking{selectedSlots.length * selectedStudents.length > 1 ? 's' : ''}
              </Button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
