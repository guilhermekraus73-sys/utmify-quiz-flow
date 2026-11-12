CREATE TABLE public.payment_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ip_address text NOT NULL,
  email text,
  card_last4 text,
  attempt_type text NOT NULL DEFAULT 'payment',
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.payment_attempts TO service_role;
ALTER TABLE public.payment_attempts ENABLE ROW LEVEL SECURITY;
CREATE INDEX payment_attempts_ip_created_idx ON public.payment_attempts (ip_address, created_at);
CREATE INDEX payment_attempts_email_created_idx ON public.payment_attempts (email, created_at);