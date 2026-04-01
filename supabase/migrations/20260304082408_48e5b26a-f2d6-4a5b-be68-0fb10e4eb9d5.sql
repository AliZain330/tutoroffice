
-- Tutor wages table
CREATE TABLE public.tutor_wages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tutor_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  hourly_rate numeric(10,2) NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(tutor_id)
);

ALTER TABLE public.tutor_wages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage wages" ON public.tutor_wages FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Tutors can view own wage" ON public.tutor_wages FOR SELECT TO authenticated
  USING (auth.uid() = tutor_id);

-- Payment records table
CREATE TABLE public.payment_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tutor_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  amount numeric(10,2) NOT NULL,
  hours_paid numeric(10,2) NOT NULL,
  hourly_rate_at_payment numeric(10,2) NOT NULL,
  proof_url text,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed')),
  paid_at timestamptz NOT NULL DEFAULT now(),
  confirmed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.payment_records ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage payments" ON public.payment_records FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Tutors can view own payments" ON public.payment_records FOR SELECT TO authenticated
  USING (auth.uid() = tutor_id);

CREATE POLICY "Tutors can update own payments" ON public.payment_records FOR UPDATE TO authenticated
  USING (auth.uid() = tutor_id);

-- Storage bucket for payment proofs
INSERT INTO storage.buckets (id, name, public) VALUES ('payment-proofs', 'payment-proofs', true);

CREATE POLICY "Admins can upload payment proofs" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'payment-proofs' AND public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Authenticated users can view payment proofs" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'payment-proofs');
