import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface TutorWage {
  id: string;
  tutor_id: string;
  hourly_rate: number;
  updated_at: string;
}

export interface PaymentRecord {
  id: string;
  tutor_id: string;
  amount: number;
  hours_paid: number;
  hourly_rate_at_payment: number;
  proof_url: string | null;
  status: 'pending' | 'confirmed';
  paid_at: string;
  confirmed_at: string | null;
  created_at: string;
}

export function useTutorWage(tutorId: string | undefined) {
  return useQuery({
    queryKey: ['tutor-wage', tutorId],
    queryFn: async () => {
      if (!tutorId) return null;
      const { data, error } = await supabase
        .from('tutor_wages')
        .select('*')
        .eq('tutor_id', tutorId)
        .maybeSingle();
      if (error) throw error;
      return data as TutorWage | null;
    },
    enabled: !!tutorId,
  });
}

export function usePaymentRecords(tutorId: string | undefined, monthsBack = 5) {
  return useQuery({
    queryKey: ['payment-records', tutorId, monthsBack],
    queryFn: async () => {
      if (!tutorId) return [];
      const cutoff = new Date();
      cutoff.setMonth(cutoff.getMonth() - monthsBack);
      const { data, error } = await supabase
        .from('payment_records')
        .select('*')
        .eq('tutor_id', tutorId)
        .gte('paid_at', cutoff.toISOString())
        .order('paid_at', { ascending: false });
      if (error) throw error;
      return (data || []) as PaymentRecord[];
    },
    enabled: !!tutorId,
  });
}

export function useUpdateWage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ tutorId, hourlyRate }: { tutorId: string; hourlyRate: number }) => {
      const { data: existing } = await supabase
        .from('tutor_wages')
        .select('id')
        .eq('tutor_id', tutorId)
        .maybeSingle();

      if (existing) {
        const { error } = await supabase
          .from('tutor_wages')
          .update({ hourly_rate: hourlyRate, updated_at: new Date().toISOString() })
          .eq('tutor_id', tutorId);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('tutor_wages')
          .insert({ tutor_id: tutorId, hourly_rate: hourlyRate });
        if (error) throw error;
      }
    },
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ['tutor-wage', vars.tutorId] });
      toast.success('Hourly wage updated');
    },
    onError: (e: any) => toast.error(e.message),
  });
}

export function useCreatePayment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (params: {
      tutorId: string;
      amount: number;
      hoursPaid: number;
      hourlyRate: number;
      proofUrl: string;
    }) => {
      const { error } = await supabase.from('payment_records').insert({
        tutor_id: params.tutorId,
        amount: params.amount,
        hours_paid: params.hoursPaid,
        hourly_rate_at_payment: params.hourlyRate,
        proof_url: params.proofUrl,
      });
      if (error) throw error;
    },
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ['payment-records', vars.tutorId] });
      toast.success('Payment recorded');
    },
    onError: (e: any) => toast.error(e.message),
  });
}

export function useConfirmPayment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ paymentId, tutorId }: { paymentId: string; tutorId: string }) => {
      const { error } = await supabase
        .from('payment_records')
        .update({ status: 'confirmed', confirmed_at: new Date().toISOString() })
        .eq('id', paymentId);
      if (error) throw error;
      return tutorId;
    },
    onSuccess: (tutorId) => {
      qc.invalidateQueries({ queryKey: ['payment-records', tutorId] });
      toast.success('Payment confirmed');
    },
    onError: (e: any) => toast.error(e.message),
  });
}

export function useUploadPaymentProof() {
  return useMutation({
    mutationFn: async (file: File) => {
      const ext = file.name.split('.').pop();
      const path = `${crypto.randomUUID()}.${ext}`;
      const { error } = await supabase.storage
        .from('payment-proofs')
        .upload(path, file);
      if (error) throw error;
      const { data } = supabase.storage.from('payment-proofs').getPublicUrl(path);
      return data.publicUrl;
    },
    onError: (e: any) => toast.error(e.message),
  });
}
