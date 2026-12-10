-- beli·digicam featured model migration
-- Adds is_featured boolean column and enforces strictly at most one featured unit

ALTER TABLE public.models
  ADD COLUMN IF NOT EXISTS is_featured boolean NOT NULL DEFAULT false;

CREATE UNIQUE INDEX IF NOT EXISTS idx_models_single_featured
  ON public.models (is_featured)
  WHERE is_featured = true;
