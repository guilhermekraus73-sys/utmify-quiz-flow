CREATE TABLE public.local_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  package_key text NOT NULL,
  method text NOT NULL,
  currency text NOT NULL,
  amount numeric(14,2) NOT NULL,
  customer_name text NOT NULL,
  customer_email text NOT NULL,
  customer_document text,
  status text NOT NULL DEFAULT 'pending',
  xpag_request_number text UNIQUE,
  instructions jsonb,
  failure_reason text,
  utms jsonb,
  paid_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.local_orders ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.local_orders FROM anon, authenticated;
GRANT ALL ON public.local_orders TO service_role;