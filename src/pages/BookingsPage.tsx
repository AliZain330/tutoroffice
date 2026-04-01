import { useAuth } from '@/contexts/AuthContext';
import { classBookings as initialBookings, parentProfiles, studentProfiles } from '@/data/mockData';
import { ClassCard } from '@/components/ClassCard';
import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { NewBookingWizard } from '@/components/NewBookingWizard';
import { ClassBooking, Curriculum, CURRICULUM_OPTIONS } from '@/types';

export default function BookingsPage() {
  const { user } = useAuth();
  const [filter, setFilter] = useState<'all' | 'upcoming' | 'completed' | 'cancelled'>('all');
  const [curriculumFilter, setCurriculumFilter] = useState<'all' | Curriculum>('all');
  const [bookings, setBookings] = useState<ClassBooking[]>(initialBookings);
  const [showWizard, setShowWizard] = useState(false);

  const filteredBookings = useMemo(() => {
    if (!user) return [];
    let list = bookings;
    if (user.role === 'tutor') list = list.filter(c => c.tutorId === user.id);
    if (user.role === 'student') list = list.filter(c => c.studentId === user.id);
    if (user.role === 'parent') {
      const parent = parentProfiles.find(p => p.id === user.id);
      list = list.filter(c => parent?.childrenIds.includes(c.studentId));
    }
    if (filter !== 'all') list = list.filter(c => c.status === filter);
    if (curriculumFilter !== 'all' && user.role === 'admin') {
      list = list.filter(c => {
        const student = studentProfiles.find(s => s.id === c.studentId);
        return student?.curriculum === curriculumFilter;
      });
    }
    return list;
  }, [user, filter, curriculumFilter, bookings]);

  const filters = ['all', 'upcoming', 'completed', 'cancelled'] as const;

  const handleBookingCreated = (booking: ClassBooking) => {
    setBookings(prev => [...prev, booking]);
  };

  const handleUpdateBooking = (updated: ClassBooking) => {
    setBookings(prev => prev.map(b => b.id === updated.id ? updated : b));
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-heading font-bold text-foreground">Classes</h1>
          <p className="text-muted-foreground">View and manage class bookings</p>
        </div>
        {user?.role === 'admin' && (
          <Button onClick={() => setShowWizard(true)}>
            <Plus className="w-4 h-4 mr-2" /> New Booking
          </Button>
        )}
      </div>

      <div className="space-y-3">
        <div className="flex gap-2 flex-wrap">
          {filters.map(f => (
            <Button key={f} variant={filter === f ? 'default' : 'outline'} size="sm" onClick={() => setFilter(f)} className="capitalize">
              {f}
            </Button>
          ))}
        </div>

        {user?.role === 'admin' && (
          <div className="flex gap-2 flex-wrap items-center">
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mr-1">Curriculum:</span>
            <Button
              variant={curriculumFilter === 'all' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setCurriculumFilter('all')}
            >
              All
            </Button>
            {CURRICULUM_OPTIONS.map(opt => (
              <Button
                key={opt.value}
                variant={curriculumFilter === opt.value ? 'default' : 'outline'}
                size="sm"
                onClick={() => setCurriculumFilter(opt.value)}
              >
                {opt.label}
              </Button>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredBookings.map(c => (
          <ClassCard key={c.id} booking={c} showTutor={user?.role !== 'tutor'} showStudent={user?.role !== 'student'} onUpdateBooking={handleUpdateBooking} />
        ))}
      </div>
      {filteredBookings.length === 0 && (
        <p className="text-center text-muted-foreground py-12">No classes found</p>
      )}

      <NewBookingWizard open={showWizard} onClose={() => setShowWizard(false)} onBookingCreated={handleBookingCreated} />
    </div>
  );
}
