import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MessageSquare, Check, Clock } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

interface ConsultationRequest {
  id: string;
  parent_id: string;
  tutor_id: string;
  message: string;
  status: string;
  created_at: string;
  admin_notes: string | null;
  resolved_at: string | null;
}

interface Profile {
  id: string;
  name: string;
  email: string;
}

export default function ConsultationRequestsPage() {
  const { user } = useAuth();
  const [requests, setRequests] = useState<ConsultationRequest[]>([]);
  const [profiles, setProfiles] = useState<Record<string, Profile>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.role !== 'admin') return;
    fetchRequests();
  }, [user]);

  const fetchRequests = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('consultation_requests' as any)
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      toast({ title: 'Error', description: 'Failed to load requests', variant: 'destructive' });
      setLoading(false);
      return;
    }

    const reqs = (data || []) as unknown as ConsultationRequest[];
    setRequests(reqs);

    // Fetch profiles for parent_ids and tutor_ids
    const userIds = new Set([...reqs.map(r => r.parent_id), ...reqs.map(r => r.tutor_id)]);
    if (userIds.size > 0) {
      const { data: profileData } = await supabase
        .from('profiles')
        .select('id, name, email')
        .in('id', Array.from(userIds));
      const map: Record<string, Profile> = {};
      (profileData || []).forEach(p => { map[p.id] = p; });
      setProfiles(map);
    }
    setLoading(false);
  };

  const markResolved = async (id: string) => {
    const { error } = await supabase
      .from('consultation_requests' as any)
      .update({ status: 'resolved', resolved_at: new Date().toISOString() } as any)
      .eq('id', id);
    if (error) {
      toast({ title: 'Error', description: 'Failed to update', variant: 'destructive' });
    } else {
      setRequests(prev => prev.map(r => r.id === id ? { ...r, status: 'resolved', resolved_at: new Date().toISOString() } : r));
      toast({ title: 'Marked as resolved' });
    }
  };

  if (loading) {
    return <p className="text-center text-muted-foreground py-12">Loading requests...</p>;
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-heading font-bold text-foreground">Consultation Requests</h1>
        <p className="text-muted-foreground">Booking & consultation requests from parents</p>
      </div>

      {requests.length === 0 ? (
        <p className="text-center text-muted-foreground py-12">No consultation requests yet</p>
      ) : (
        <div className="space-y-4">
          {requests.map(req => {
            const parent = profiles[req.parent_id];
            const tutor = profiles[req.tutor_id];
            return (
              <div key={req.id} className="rounded-xl border border-border bg-card p-5 shadow-card">
                <div className="flex items-start justify-between gap-4 mb-3">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-primary" />
                    <span className="font-heading font-semibold text-foreground text-sm">
                      {parent?.name || 'Unknown Parent'}
                    </span>
                    <span className="text-muted-foreground text-xs">→</span>
                    <span className="text-sm text-foreground">{tutor?.name || 'Unknown Tutor'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {req.status === 'pending' ? (
                      <Badge variant="outline" className="text-amber-600 border-amber-300 bg-amber-50">
                        <Clock className="w-3 h-3 mr-1" /> Pending
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="text-green-600 border-green-300 bg-green-50">
                        <Check className="w-3 h-3 mr-1" /> Resolved
                      </Badge>
                    )}
                  </div>
                </div>
                <p className="text-sm text-foreground bg-muted/30 rounded-lg p-3 mb-3">{req.message}</p>
                <div className="flex items-center justify-between">
                  <p className="text-xs text-muted-foreground">
                    {new Date(req.created_at).toLocaleDateString()} at {new Date(req.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    {parent?.email && <span> · {parent.email}</span>}
                  </p>
                  {req.status === 'pending' && (
                    <Button size="sm" variant="outline" onClick={() => markResolved(req.id)}>
                      <Check className="w-3.5 h-3.5 mr-1" /> Mark Resolved
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
