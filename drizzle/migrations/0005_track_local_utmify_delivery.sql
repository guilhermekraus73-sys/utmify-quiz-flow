ALTER TABLE public.local_orders
  ADD COLUMN IF NOT EXISTS utmify_sent_status TEXT,
  ADD COLUMN IF NOT EXISTS utmify_sent_at TIMESTAMPTZ;