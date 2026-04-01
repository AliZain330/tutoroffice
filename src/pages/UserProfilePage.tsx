import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { tutorProfiles, studentProfiles, parentProfiles, classBookings, classReports, availabilitySlots } from '@/data/mockData';
import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ClassCard } from '@/components/ClassCard';
import { ClassStatusBadge, AttendanceBadge } from '@/components/StatusBadge';
import { ArrowLeft, Calendar, BookOpen, FileText, GraduationCap, User, Clock, Video, MapPin, Mail, X, DollarSign, StickyNote, Send, Phone, Home, Briefcase, MessageSquare } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { format, startOfWeek, addDays, isSameDay } from 'date-fns';
import { cn } from '@/lib/utils';
import { Navigate } from 'react-router-dom';
import { ClassBooking } from '@/types';
import { useTutorWage, usePaymentRecords } from '@/hooks/usePayments';
import { useTutorNotes, useAddTutorNote } from '@/hooks/useTutorNotes';
import { Textarea } from '@/components/ui/textarea';
import { PaymentDueModal } from '@/components/PaymentDueModal';

const HOURS = Array.from({ length: 14 }, (_, i) => i + 7);
const SLOT_HEIGHT = 36;

export default function UserProfilePage() {
  const { userId } = useParams<{ userId: string }>();
  const { user: currentUser } = useAuth();
  const navigate = useNavigate();
  const [calendarDate, setCalendarDate] = useState(new Date());
  const [selectedSlot, setSelectedSlot] = useState<{ bookings: ClassBooking[]; dayLabel: string; hour: number } | null>(null);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [newNote, setNewNote] = useState('');
  const [showParentDialog, setShowParentDialog] = useState(false);

  const tutor = tutorProfiles.find(t => t.id === userId);
  const student = studentProfiles.find(s => s.id === userId);
  const person = tutor || student;
  const isTutor = !!tutor;
  const parent = !isTutor && person ? parentProfiles.find(p => p.childrenIds.includes(person.id)) : null;

  // Payment hooks (must be called before any early returns)
  const { data: wage } = useTutorWage(isTutor ? userId : undefined);
  const { data: payments = [] } = usePaymentRecords(isTutor ? userId : undefined, 5);
  const { data: tutorNotes = [] } = useTutorNotes(isTutor ? userId : undefined);
  const addNoteMutation = useAddTutorNote();

  const personBookings = useMemo(() => {
    if (!person) return [];
    return classBookings
      .filter(c => isTutor ? c.tutorId === person.id : c.studentId === person.id)
      .sort((a, b) => b.date.localeCompare(a.date) || b.startTime.localeCompare(a.startTime));
  }, [person?.id, isTutor]
  );

  const upcomingBookings = personBookings.filter(c => c.status === 'upcoming');
  const completedBookings = personBookings.filter(c => c.status === 'completed');

  const personReports = useMemo(() => {
    if (!person) return [];
    return classReports
      .filter(r => isTutor ? r.tutorId === person.id : r.studentId === person.id)
      .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
  }, [person?.id, isTutor]);

  const weekStart = useMemo(() => startOfWeek(calendarDate, { weekStartsOn: 1 }), [calendarDate]);
  const weekDays = useMemo(() => Array.from({ length: 7 }, (_, i) => addDays(weekStart, i)), [weekStart]);

  const getBookingsForDayHour = (dayIndex: number, hour: number) => {
    const dateStr = format(weekDays[dayIndex], 'yyyy-MM-dd');
    return personBookings.filter(c => {
      const sHour = parseInt(c.startTime.split(':')[0]);
      return c.date === dateStr && sHour === hour;
    });
  };

  const getAvailabilityForDayHour = (dayIndex: number, hour: number) => {
    if (!person) return false;
    const dateStr = format(weekDays[dayIndex], 'yyyy-MM-dd');
    return availabilitySlots.some(s => {
      const sHour = parseInt(s.startTime.split(':')[0]);
      const eHour = parseInt(s.endTime.split(':')[0]);
      return s.tutorId === person.id && s.date === dateStr && hour >= sHour && hour < eHour && !s.isBooked;
    });
  };

  // Only admin can access
  if (currentUser?.role !== 'admin') return <Navigate to="/dashboard" replace />;

  if (!person) return (
    <div className="text-center py-12">
      <p className="text-muted-foreground">User not found</p>
      <Button variant="outline" className="mt-4" onClick={() => navigate(-1)}>Go back</Button>
    </div>
  );

  // Stats
  const totalClasses = personBookings.length;
  const presentCount = personReports.filter(r => r.attendanceStatus === 'present').length;
  const attendanceRate = personReports.length > 0 ? Math.round((presentCount / personReports.length) * 100) : 0;

  // Weekly stats for tutors
  const now = new Date();
  const weekStartDate = startOfWeek(now, { weekStartsOn: 1 });
  const weekEndDate = addDays(weekStartDate, 7);
  const thisWeekClasses = personBookings.filter(c => {
    const d = new Date(c.date);
    return d >= weekStartDate && d < weekEndDate;
  });
  const thisWeekUpcoming = thisWeekClasses.filter(c => c.status === 'upcoming');
  const thisWeekCompleted = thisWeekClasses.filter(c => c.status === 'completed');

  // Payment calculations for tutors
  const hourlyRate = wage?.hourly_rate ?? 0;
  const totalCompletedHours = completedBookings.reduce((sum, c) => sum + c.duration / 60, 0);
  const confirmedPaidHours = payments
    .filter(p => p.status === 'confirmed')
    .reduce((sum, p) => sum + p.hours_paid, 0);
  const pendingPaidHours = payments
    .filter(p => p.status === 'pending')
    .reduce((sum, p) => sum + p.hours_paid, 0);
  const unpaidHours = Math.max(0, totalCompletedHours - confirmedPaidHours - pendingPaidHours);
  const paymentDue = unpaidHours * hourlyRate;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-start gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="mt-1">
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div className="flex items-center gap-4 flex-1">
          <div className={cn(
            'w-16 h-16 rounded-2xl flex items-center justify-center text-xl font-bold shrink-0',
            isTutor ? 'gradient-primary text-primary-foreground' : 'gradient-secondary text-secondary-foreground'
          )}>
            {person.name.split(' ').map(n => n[0]).join('')}
          </div>
          <div>
            <h1 className="text-2xl font-heading font-bold text-foreground">{person.name}</h1>
            <div className="flex flex-wrap items-center gap-3 mt-1 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1 capitalize">
                {isTutor ? <GraduationCap className="w-4 h-4" /> : <User className="w-4 h-4" />}
                {person.role}
              </span>
              <span className="inline-flex items-center gap-1">
                <Mail className="w-4 h-4" />
                {person.email}
              </span>
              {student && <span>{student.grade}</span>}
              {parent && (
                <button
                  onClick={() => setShowParentDialog(true)}
                  className="inline-flex items-center gap-1 text-primary hover:underline cursor-pointer transition-colors"
                >
                  <User className="w-4 h-4" />
                  Parent: {parent.name}
                </button>
              )}
            </div>
            {tutor && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {tutor.subjects.map(s => (
                  <span key={s} className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium">{s}</span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      {isTutor ? (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-xl border border-border bg-card p-4 shadow-card">
            <p className="text-xs text-muted-foreground">Total Classes This Week</p>
            <p className="text-2xl font-heading font-bold text-foreground">{thisWeekClasses.length}</p>
          </div>
          <div className="rounded-xl border border-border bg-card p-4 shadow-card">
            <p className="text-xs text-muted-foreground">Upcoming This Week</p>
            <p className="text-2xl font-heading font-bold text-primary">{thisWeekUpcoming.length}</p>
          </div>
          <div className="rounded-xl border border-border bg-card p-4 shadow-card">
            <p className="text-xs text-muted-foreground">Completed This Week</p>
            <p className="text-2xl font-heading font-bold text-secondary">{thisWeekCompleted.length}</p>
          </div>
          <div
            className="rounded-xl border-2 border-primary/20 bg-primary/5 p-4 cursor-pointer hover:bg-primary/10 transition-colors"
            onClick={() => setPaymentModalOpen(true)}
          >
            <p className="text-xs text-primary">Payment Due</p>
            <p className="text-2xl font-heading font-bold text-primary">${paymentDue.toFixed(2)}</p>
            <p className="text-[10px] text-muted-foreground">{unpaidHours.toFixed(1)}h unpaid · Click to manage</p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-xl border border-border bg-card p-4 shadow-card">
            <p className="text-xs text-muted-foreground">Total Classes This Week</p>
            <p className="text-2xl font-heading font-bold text-foreground">{thisWeekClasses.length}</p>
          </div>
          <div className="rounded-xl border border-border bg-card p-4 shadow-card">
            <p className="text-xs text-muted-foreground">Upcoming</p>
            <p className="text-2xl font-heading font-bold text-primary">{upcomingBookings.length}</p>
          </div>
          <div className="rounded-xl border border-border bg-card p-4 shadow-card">
            <p className="text-xs text-muted-foreground">Completed</p>
            <p className="text-2xl font-heading font-bold text-secondary">{completedBookings.length}</p>
          </div>
          <div className="rounded-xl border border-border bg-card p-4 shadow-card">
            <p className="text-xs text-muted-foreground">Attendance</p>
            <p className="text-2xl font-heading font-bold text-foreground">{attendanceRate}%</p>
          </div>
        </div>
      )}

      {/* Tabs */}
      <Tabs defaultValue="calendar" className="space-y-4">
        <TabsList>
          <TabsTrigger value="calendar"><Calendar className="w-4 h-4 mr-1.5" />Calendar</TabsTrigger>
          <TabsTrigger value="bookings"><BookOpen className="w-4 h-4 mr-1.5" />Bookings</TabsTrigger>
          <TabsTrigger value="reports"><FileText className="w-4 h-4 mr-1.5" />Reports</TabsTrigger>
          {isTutor && <TabsTrigger value="payments"><DollarSign className="w-4 h-4 mr-1.5" />Payments</TabsTrigger>}
          {isTutor && <TabsTrigger value="notes"><StickyNote className="w-4 h-4 mr-1.5" />Notes</TabsTrigger>}
        </TabsList>

        {/* Calendar Tab */}
        <TabsContent value="calendar">
          <div className="rounded-xl border border-border bg-card shadow-card overflow-hidden">
            <div className="flex items-center justify-between p-3 border-b border-border">
              <Button variant="ghost" size="sm" onClick={() => setCalendarDate(addDays(calendarDate, -7))}>← Prev Week</Button>
              <p className="text-sm font-semibold text-foreground">
                {format(weekDays[0], 'MMM d')} – {format(weekDays[6], 'MMM d, yyyy')}
              </p>
              <Button variant="ghost" size="sm" onClick={() => setCalendarDate(addDays(calendarDate, 7))}>Next Week →</Button>
            </div>
            <div className="overflow-x-auto overflow-y-visible">
              <div className="min-w-[650px]">
                <div className="grid grid-cols-[50px_repeat(7,1fr)] border-b border-border">
                  <div className="p-2" />
                  {weekDays.map((day, i) => (
                    <div key={i} className={cn('p-2 text-center border-l border-border', isSameDay(day, new Date()) && 'bg-primary/5')}>
                      <p className="text-[10px] font-semibold text-muted-foreground">{format(day, 'EEE')}</p>
                      <p className={cn('text-sm font-bold', isSameDay(day, new Date()) ? 'text-primary' : 'text-foreground')}>{format(day, 'd')}</p>
                    </div>
                  ))}
                </div>
                <div className="select-none relative">
                  {HOURS.map(hour => (
                    <div key={hour} className="grid grid-cols-[50px_repeat(7,1fr)] relative" style={{ height: SLOT_HEIGHT }}>
                      <div className="flex items-center justify-end pr-2 text-[10px] text-muted-foreground font-medium border-r border-border">
                        {`${String(hour).padStart(2, '0')}:00`}
                      </div>
                      {weekDays.map((day, dayIndex) => {
                        const bookings = getBookingsForDayHour(dayIndex, hour);
                        const hasFreeSlot = getAvailabilityForDayHour(dayIndex, hour);
                        const slotLabel = bookings.length > 0
                          ? isTutor
                            ? `${bookings[0].subject} - ${bookings[0].studentName.split(' ')[0]}`
                            : `${bookings[0].subject} - ${bookings[0].tutorName.split(' ')[0]}`
                          : null;
                        return (
                          <div
                            key={dayIndex}
                            onClick={() => {
                              if (bookings.length > 0) {
                                setSelectedSlot({ bookings, dayLabel: format(day, 'EEE, MMM d'), hour });
                              }
                            }}
                            className={cn(
                              'border-l border-b border-border flex items-center px-1 text-[10px] relative group',
                              bookings.length > 0 && 'bg-primary/10 cursor-pointer transition-all duration-200 hover:z-30 hover:scale-[1.35] hover:rounded-lg hover:shadow-lg hover:bg-primary/20 hover:border-primary/30',
                              hasFreeSlot && bookings.length === 0 && 'bg-success/10',
                            )}
                          >
                            {slotLabel ? (
                              <>
                                <span className="text-primary font-medium w-full overflow-hidden text-ellipsis whitespace-nowrap group-hover:hidden">{slotLabel}</span>
                                <span className="hidden text-primary font-semibold whitespace-nowrap px-1 group-hover:block">{slotLabel}</span>
                              </>
                            ) : hasFreeSlot ? (
                              <span className="text-success/60">Free</span>
                            ) : null}
                          </div>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </TabsContent>

          {/* Slot detail popup */}
          {selectedSlot && (
            <div className="rounded-xl border border-border bg-card shadow-card overflow-hidden animate-fade-in mt-4">
              <div className="flex items-center justify-between p-4 border-b border-border">
                <h3 className="font-heading font-semibold text-foreground">
                  {selectedSlot.dayLabel} · {String(selectedSlot.hour).padStart(2, '0')}:00
                </h3>
                <Button variant="ghost" size="icon" onClick={() => setSelectedSlot(null)}>
                  <X className="w-4 h-4" />
                </Button>
              </div>
              <div className="divide-y divide-border">
                {selectedSlot.bookings.map(b => (
                  <div key={b.id} className="p-4 flex items-start gap-4 hover:bg-muted/30 transition-colors cursor-pointer" onClick={() => navigate(`/class/${b.id}`)}>
                    <div className="text-center min-w-[60px]">
                      <p className="text-sm font-semibold text-foreground">{b.startTime}</p>
                      <p className="text-xs text-muted-foreground">{b.endTime}</p>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-medium text-foreground">{b.subject}</p>
                        <ClassStatusBadge status={b.status} />
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {isTutor ? `Student: ${b.studentName}` : `Tutor: ${b.tutorName}`} · {b.grade}
                      </p>
                      <div className="flex items-center gap-1 mt-1 text-xs text-muted-foreground">
                        {b.mode === 'online' ? (
                          <><Video className="w-3 h-3" /> Online</>
                        ) : (
                          <><MapPin className="w-3 h-3" /> {b.location || 'In-person'}</>
                        )}
                        <span className="mx-1">·</span>
                        <Clock className="w-3 h-3" /> {b.duration} min
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        {/* Bookings Tab */}
        <TabsContent value="bookings">
          <div className="space-y-4">
            {upcomingBookings.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-muted-foreground mb-3 uppercase tracking-wider">Upcoming</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {upcomingBookings.map(c => (
                    <ClassCard key={c.id} booking={c} showTutor={!isTutor} showStudent={isTutor} />
                  ))}
                </div>
              </div>
            )}
            {completedBookings.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-muted-foreground mb-3 uppercase tracking-wider">Completed</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {completedBookings.map(c => (
                    <ClassCard key={c.id} booking={c} showTutor={!isTutor} showStudent={isTutor} />
                  ))}
                </div>
              </div>
            )}
            {personBookings.length === 0 && (
              <p className="text-center text-muted-foreground py-12">No bookings found</p>
            )}
          </div>
        </TabsContent>

        {/* Reports Tab */}
        <TabsContent value="reports">
          <div className="space-y-3">
            {personReports.length === 0 && (
              <p className="text-center text-muted-foreground py-12">No reports found</p>
            )}
            {personReports.map(r => {
              const booking = classBookings.find(c => c.id === r.classId);
              return (
                <div key={r.id} className="rounded-xl border border-border bg-card p-4 shadow-card space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-foreground">{booking?.subject || 'Class'}</p>
                      <p className="text-xs text-muted-foreground">{new Date(r.submittedAt).toLocaleDateString()}</p>
                    </div>
                    <AttendanceBadge status={r.attendanceStatus} />
                  </div>
                  <div className="text-sm text-muted-foreground space-y-1">
                    <p><span className="font-medium text-foreground">Topics:</span> {r.topicsTaught}</p>
                    <p><span className="font-medium text-foreground">Performance:</span> {r.performanceSummary}</p>
                    <p><span className="font-medium text-foreground">Homework:</span> {r.homeworkAssigned}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </TabsContent>

        {/* Payments Tab (Tutor only) */}
        {isTutor && (
          <TabsContent value="payments">
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="rounded-xl border border-border bg-card p-4 shadow-card">
                  <p className="text-xs text-muted-foreground">Total Completed Hours</p>
                  <p className="text-2xl font-heading font-bold text-foreground">{totalCompletedHours.toFixed(1)}h</p>
                </div>
                <div className="rounded-xl border border-border bg-card p-4 shadow-card">
                  <p className="text-xs text-muted-foreground">Hourly Rate</p>
                  <p className="text-2xl font-heading font-bold text-foreground">${hourlyRate.toFixed(2)}</p>
                </div>
                <div className="rounded-xl border-2 border-primary/20 bg-primary/5 p-4">
                  <p className="text-xs text-primary">Unpaid Amount</p>
                  <p className="text-2xl font-heading font-bold text-primary">${paymentDue.toFixed(2)}</p>
                  <p className="text-[10px] text-muted-foreground">{unpaidHours.toFixed(1)} unpaid hours</p>
                </div>
              </div>

              <h3 className="text-lg font-heading font-semibold text-foreground">Payment History</h3>
              {payments.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">No payment records yet</p>
              ) : (
                <div className="space-y-3">
                  {payments.map(p => (
                    <div key={p.id} className="rounded-xl border border-border bg-card p-4 shadow-card flex items-center justify-between">
                      <div>
                        <p className="font-medium text-foreground">${p.amount.toFixed(2)}</p>
                        <p className="text-xs text-muted-foreground">{p.hours_paid.toFixed(1)}h × ${p.hourly_rate_at_payment.toFixed(2)}/hr · {new Date(p.paid_at).toLocaleDateString()}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        {p.proof_url && (
                          <a href={p.proof_url} target="_blank" rel="noopener noreferrer" className="text-xs text-primary underline">View Proof</a>
                        )}
                        <span className={cn(
                          'text-xs font-medium px-2 py-1 rounded-full',
                          p.status === 'confirmed' ? 'bg-accent/10 text-accent-foreground' : 'bg-muted text-muted-foreground'
                        )}>
                          {p.status === 'confirmed' ? '✓ Confirmed' : 'Pending'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </TabsContent>
        )}

        {/* Notes Tab (Tutor only) */}
        {isTutor && (
          <TabsContent value="notes">
            <div className="space-y-4">
              <div className="rounded-xl border border-border bg-card p-4 shadow-card space-y-3">
                <h3 className="text-sm font-semibold text-foreground">Add Performance Note</h3>
                <Textarea
                  placeholder="Write a note about this tutor's performance..."
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  rows={3}
                />
                <div className="flex justify-end">
                  <Button
                    size="sm"
                    disabled={!newNote.trim() || addNoteMutation.isPending}
                    onClick={() => {
                      if (!userId || !newNote.trim()) return;
                      addNoteMutation.mutate({ tutorId: userId, content: newNote.trim() }, {
                        onSuccess: () => setNewNote(''),
                      });
                    }}
                  >
                    <Send className="w-4 h-4 mr-1.5" />
                    {addNoteMutation.isPending ? 'Saving...' : 'Save Note'}
                  </Button>
                </div>
              </div>

              {tutorNotes.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">No notes yet. Add a performance note above.</p>
              ) : (
                <div className="space-y-3">
                  {tutorNotes.map(note => (
                    <div key={note.id} className="rounded-xl border border-border bg-card p-4 shadow-card">
                      <p className="text-sm text-foreground whitespace-pre-wrap">{note.content}</p>
                      <p className="text-xs text-muted-foreground mt-2">
                        {new Date(note.created_at).toLocaleDateString()} at {new Date(note.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </TabsContent>
        )}
      </Tabs>

      {/* Payment Modal */}
      {isTutor && userId && (
        <PaymentDueModal
          open={paymentModalOpen}
          onClose={() => setPaymentModalOpen(false)}
          tutorId={userId}
          tutorName={person.name}
          unpaidHours={unpaidHours}
        />
      )}

      {/* Parent Info Dialog */}
      {parent && (
        <Dialog open={showParentDialog} onOpenChange={setShowParentDialog}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Parent Information</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center text-lg font-bold text-accent-foreground">
                  {parent.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div>
                  <p className="font-heading font-semibold text-foreground">{parent.name}</p>
                  <p className="text-sm text-muted-foreground capitalize">{parent.role}</p>
                </div>
              </div>
              <div className="space-y-3 rounded-xl border border-border bg-muted/30 p-4">
                <div className="flex items-center gap-3">
                  <Mail className="w-4 h-4 text-muted-foreground shrink-0" />
                  <div>
                    <p className="text-xs text-muted-foreground">Email</p>
                    <p className="text-sm text-foreground">{parent.email}</p>
                  </div>
                </div>
                {parent.phone && (
                  <div className="flex items-center gap-3">
                    <Phone className="w-4 h-4 text-muted-foreground shrink-0" />
                    <div>
                      <p className="text-xs text-muted-foreground">Phone</p>
                      <p className="text-sm text-foreground">{parent.phone}</p>
                    </div>
                  </div>
                )}
                {parent.address && (
                  <div className="flex items-center gap-3">
                    <Home className="w-4 h-4 text-muted-foreground shrink-0" />
                    <div>
                      <p className="text-xs text-muted-foreground">Address</p>
                      <p className="text-sm text-foreground">{parent.address}</p>
                    </div>
                  </div>
                )}
                {parent.occupation && (
                  <div className="flex items-center gap-3">
                    <Briefcase className="w-4 h-4 text-muted-foreground shrink-0" />
                    <div>
                      <p className="text-xs text-muted-foreground">Occupation</p>
                      <p className="text-sm text-foreground">{parent.occupation}</p>
                    </div>
                  </div>
                )}
                {parent.preferredContact && (
                  <div className="flex items-center gap-3">
                    <MessageSquare className="w-4 h-4 text-muted-foreground shrink-0" />
                    <div>
                      <p className="text-xs text-muted-foreground">Preferred Contact</p>
                      <p className="text-sm text-foreground capitalize">{parent.preferredContact}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
