-- beli·digicam initial database schema
-- Hierarchical catalog: brands -> models -> gallery

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Brands table
CREATE TABLE IF NOT EXISTS public.brands (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL UNIQUE,
  description text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Camera models table
CREATE TABLE IF NOT EXISTS public.models (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  brand_id uuid NOT NULL REFERENCES public.brands(id) ON DELETE CASCADE,
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  summary text NOT NULL DEFAULT '',
  specs jsonb NOT NULL DEFAULT '{}'::jsonb,
  included_items jsonb NOT NULL DEFAULT '[]'::jsonb,
  is_new boolean NOT NULL DEFAULT false,
  hero_label text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Gallery photos table
CREATE TABLE IF NOT EXISTS public.gallery (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  model_id uuid NOT NULL REFERENCES public.models(id) ON DELETE CASCADE,
  image_url text NOT NULL,
  title text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT '',
  exif jsonb NOT NULL DEFAULT '{}'::jsonb,
  category_tag text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Indexes for fast catalog & search queries
CREATE INDEX IF NOT EXISTS idx_brands_slug ON public.brands (slug);
CREATE INDEX IF NOT EXISTS idx_models_brand_id ON public.models (brand_id);
CREATE INDEX IF NOT EXISTS idx_models_slug ON public.models (slug);
CREATE INDEX IF NOT EXISTS idx_models_is_new ON public.models (is_new);
CREATE INDEX IF NOT EXISTS idx_gallery_model_id ON public.gallery (model_id);

-- Public storage bucket for camera gallery assets
INSERT INTO storage.buckets (id, name, public)
VALUES ('camera-gallery', 'camera-gallery', true)
ON CONFLICT (id) DO NOTHING;
