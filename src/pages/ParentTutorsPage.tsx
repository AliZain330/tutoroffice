import { useAuth } from '@/contexts/AuthContext';
import { classBookings, tutorProfiles, parentProfiles } from '@/data/mockData';
import { useState, useMemo } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, GraduationCap, MessageSquarePlus } from 'lucide-react';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

export default function ParentTutorsPage() {
  const { user } = useAuth();
  const [search, setSearch] = useState('');
  const [selectedTutor, setSelectedTutor] = useState<typeof tutorProfiles[0] | null>(null);
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  const parentProfile = parentProfiles.find(p => p.id === user?.id);
  const childIds = parentProfile?.childrenIds || [];

  // Find unique tutors who teach this parent's children
  const myTutors = useMemo(() => {
    const tutorIds = new Set(
      classBookings
        .filter(c => childIds.includes(c.studentId))
        .map(c => c.tutorId)
    );
    return tutorProfiles.filter(t => tutorIds.has(t.id));
  }, [childIds]);

  const filtered = useMemo(() => {
    if (!search.trim()) return myTutors;
    const q = search.toLowerCase();
    return myTutors.filter(
      t => t.name.toLowerCase().includes(q) || t.subjects.some(s => s.toLowerCase().includes(q))
    );
  }, [myTutors, search]);

  // Subjects taught to this parent's children by each tutor
  const tutorSubjects = (tutorId: string) => {
    const subjects = new Set(
      classBookings
        .filter(c => c.tutorId === tutorId && childIds.includes(c.studentId))
        .map(c => c.subject)
    );
    return Array.from(subjects);
  };

  const handleSendRequest = async () => {
    if (!selectedTutor || !message.trim() || !user) return;
    setSending(true);
    const { error } = await supabase.from('consultation_requests' as any).insert({
      parent_id: user.id,
      tutor_id: selectedTutor.id,
      message: message.trim(),
    } as any);
    setSending(false);
    if (error) {
      toast({ title: 'Error', description: 'Failed to send request. Please try again.', variant: 'destructive' });
    } else {
      toast({ title: 'Request Sent', description: `Your consultation request for ${selectedTutor.name} has been sent to the admin.` });
      setMessage('');
      setSelectedTutor(null);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-heading font-bold text-foreground">My Child's Tutors</h1>
        <p className="text-muted-foreground">View tutors and request a booking or consultation</p>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Search by name or subject..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="pl-10"
        />
      </div>

      {filtered.length === 0 ? (
        <p className="text-center text-muted-foreground py-12">No tutors found</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(tutor => {
            const subjects = tutorSubjects(tutor.id);
            return (
              <div
                key={tutor.id}
                className="rounded-xl border border-border bg-card p-5 shadow-card hover:shadow-card-hover transition-all"
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-12 h-12 rounded-full gradient-primary flex items-center justify-center text-sm font-bold text-primary-foreground">
                    {tutor.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <h3 className="font-heading font-semibold text-foreground">{tutor.name}</h3>
                    <p className="text-xs text-muted-foreground">{tutor.qualifications.join(', ')}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {subjects.map(s => (
                    <span key={s} className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium">{s}</span>
                  ))}
                </div>
                <Button
                  size="sm"
                  className="w-full"
                  onClick={() => setSelectedTutor(tutor)}
                >
                  <MessageSquarePlus className="w-4 h-4 mr-2" />
                  Request a Consultation
                </Button>
              </div>
            );
          })}
        </div>
      )}

      <Dialog open={!!selectedTutor} onOpenChange={open => { if (!open) setSelectedTutor(null); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Request a Consultation</DialogTitle>
            <DialogDescription>
              Send a consultation request to the admin regarding <strong>{selectedTutor?.name}</strong>. Describe what you need — schedule changes, progress updates, or any questions.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
              <GraduationCap className="w-5 h-5 text-primary" />
              <div>
                <p className="text-sm font-medium text-foreground">{selectedTutor?.name}</p>
                <p className="text-xs text-muted-foreground">{selectedTutor?.subjects.join(', ')}</p>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="message">Your Message</Label>
              <Textarea
                id="message"
                placeholder="E.g. I'd like to book an additional Math session next week..."
                value={message}
                onChange={e => setMessage(e.target.value)}
                rows={4}
                maxLength={1000}
              />
              <p className="text-xs text-muted-foreground text-right">{message.length}/1000</p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedTutor(null)}>Cancel</Button>
            <Button onClick={handleSendRequest} disabled={!message.trim() || sending}>
              {sending ? 'Sending...' : 'Send Request'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
