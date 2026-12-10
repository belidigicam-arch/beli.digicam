-- beli·digicam product_images migration
-- Adds 4-angle product image URLs (front, back, top, bottom) on camera models

ALTER TABLE public.models
  ADD COLUMN IF NOT EXISTS product_images jsonb NOT NULL DEFAULT '{}'::jsonb;
