
CREATE TABLE public.consultation_requests (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  parent_id UUID NOT NULL,
  tutor_id UUID NOT NULL,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  admin_notes TEXT,
  resolved_at TIMESTAMP WITH TIME ZONE
);

ALTER TABLE public.consultation_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Parents can view own requests" ON public.consultation_requests
  FOR SELECT TO authenticated
  USING (auth.uid() = parent_id);

CREATE POLICY "Parents can insert own requests" ON public.consultation_requests
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = parent_id);

CREATE POLICY "Admins can manage all requests" ON public.consultation_requests
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role));
