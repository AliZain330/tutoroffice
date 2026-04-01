import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

interface TutorNote {
  id: string;
  tutor_id: string;
  admin_id: string;
  content: string;
  created_at: string;
}

export function useTutorNotes(tutorId?: string) {
  return useQuery({
    queryKey: ['tutor-notes', tutorId],
    enabled: !!tutorId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('tutor_notes' as any)
        .select('*')
        .eq('tutor_id', tutorId!)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return (data ?? []) as unknown as TutorNote[];
    },
  });
}

export function useAddTutorNote() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ tutorId, content }: { tutorId: string; content: string }) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');
      const { error } = await supabase
        .from('tutor_notes' as any)
        .insert({ tutor_id: tutorId, admin_id: user.id, content } as any);
      if (error) throw error;
    },
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: ['tutor-notes', vars.tutorId] });
    },
  });
}
