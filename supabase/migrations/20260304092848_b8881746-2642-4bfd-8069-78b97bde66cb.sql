
CREATE TABLE public.tutor_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tutor_id uuid NOT NULL,
  admin_id uuid NOT NULL,
  content text NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.tutor_notes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage tutor notes"
  ON public.tutor_notes
  FOR ALL
  TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role));
