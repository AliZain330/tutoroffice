
-- Authorized emails table
CREATE TABLE public.authorized_emails (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL UNIQUE,
  role public.app_role NOT NULL,
  added_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.authorized_emails ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage authorized emails" ON public.authorized_emails FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Anyone can check if email is authorized" ON public.authorized_emails FOR SELECT TO anon, authenticated
  USING (true);

-- Update handle_new_user to check authorization and assign correct role
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  authorized_role public.app_role;
BEGIN
  -- Check if email is authorized
  SELECT role INTO authorized_role
  FROM public.authorized_emails
  WHERE LOWER(email) = LOWER(NEW.email);

  IF authorized_role IS NULL THEN
    -- Not authorized - raise exception to block signup
    RAISE EXCEPTION 'Email not authorized. Please contact your administrator.';
  END IF;

  -- Create profile
  INSERT INTO public.profiles (id, name, email, avatar_url)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', ''),
    COALESCE(NEW.email, ''),
    COALESCE(NEW.raw_user_meta_data->>'avatar_url', '')
  );

  -- Assign the role from authorized_emails
  INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, authorized_role);

  RETURN NEW;
END;
$$;
