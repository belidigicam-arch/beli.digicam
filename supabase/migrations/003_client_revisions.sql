-- beli·digicam client revision migration
-- Adds Rupiah pricing, Instagram post link, defect notes, and Sold Out status

ALTER TABLE public.models
  ADD COLUMN IF NOT EXISTS price integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS instagram_url text,
  ADD COLUMN IF NOT EXISTS defect_notes jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS is_sold_out boolean NOT NULL DEFAULT false;

CREATE INDEX IF NOT EXISTS idx_models_price ON public.models (price);
CREATE INDEX IF NOT EXISTS idx_models_is_sold_out ON public.models (is_sold_out);
