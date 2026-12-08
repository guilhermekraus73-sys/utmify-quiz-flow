CREATE TABLE public.br_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  package_id integer NOT NULL,
  amount numeric(10,2) NOT NULL,
  method text NOT NULL CHECK (method IN ('pix','card')),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','paid','declined','refunded','canceled')),
  customer_name text NOT NULL,
  email text NOT NULL,
  phone text NOT NULL,
  doc_number text NOT NULL,
  player_id text,
  utms jsonb NOT NULL DEFAULT '{}'::jsonb,
  cakto_order_id text UNIQUE,
  pix_code text,
  pix_expires_at text,
  failure_reason text,
  created_at timestamptz NOT NULL DEFAULT now(),
  paid_at timestamptz
);
GRANT ALL ON public.br_orders TO service_role;
ALTER TABLE public.br_orders ENABLE ROW LEVEL SECURITY;
CREATE INDEX br_orders_created_idx ON public.br_orders (created_at);