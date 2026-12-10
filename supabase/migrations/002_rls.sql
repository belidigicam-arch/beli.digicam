-- Row Level Security (RLS) & Storage Policies for beli·digicam
-- Tables: public.brands, public.models, public.gallery
-- Storage bucket: camera-gallery

-- Helper function: checks if the current authenticated user is an admin
-- Supports JWT app_metadata.role = 'admin' and optionally public.profiles.role = 'admin'
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_role text;
  v_has_profiles boolean;
BEGIN
  IF auth.uid() IS NULL THEN
    RETURN false;
  END IF;

  IF coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin' THEN
    RETURN true;
  END IF;

  SELECT to_regclass('public.profiles') IS NOT NULL INTO v_has_profiles;
  IF v_has_profiles THEN
    EXECUTE 'SELECT role FROM public.profiles WHERE id = $1 LIMIT 1'
      INTO v_role
      USING auth.uid();
    IF v_role = 'admin' THEN
      RETURN true;
    END IF;
  END IF;

  RETURN false;
END;
$$;

-- Enable RLS on catalog tables
ALTER TABLE public.brands ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.models ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- BRANDS POLICIES
-- ============================================================================
DROP POLICY IF EXISTS "brands_public_select" ON public.brands;
CREATE POLICY "brands_public_select"
  ON public.brands
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "brands_admin_insert" ON public.brands;
CREATE POLICY "brands_admin_insert"
  ON public.brands
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "brands_admin_update" ON public.brands;
CREATE POLICY "brands_admin_update"
  ON public.brands
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "brands_admin_delete" ON public.brands;
CREATE POLICY "brands_admin_delete"
  ON public.brands
  FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- ============================================================================
-- MODELS POLICIES
-- ============================================================================
DROP POLICY IF EXISTS "models_public_select" ON public.models;
CREATE POLICY "models_public_select"
  ON public.models
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "models_admin_insert" ON public.models;
CREATE POLICY "models_admin_insert"
  ON public.models
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "models_admin_update" ON public.models;
CREATE POLICY "models_admin_update"
  ON public.models
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "models_admin_delete" ON public.models;
CREATE POLICY "models_admin_delete"
  ON public.models
  FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- ============================================================================
-- GALLERY POLICIES
-- ============================================================================
DROP POLICY IF EXISTS "gallery_public_select" ON public.gallery;
CREATE POLICY "gallery_public_select"
  ON public.gallery
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "gallery_admin_insert" ON public.gallery;
CREATE POLICY "gallery_admin_insert"
  ON public.gallery
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "gallery_admin_update" ON public.gallery;
CREATE POLICY "gallery_admin_update"
  ON public.gallery
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "gallery_admin_delete" ON public.gallery;
CREATE POLICY "gallery_admin_delete"
  ON public.gallery
  FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- ============================================================================
-- STORAGE BUCKET & OBJECT POLICIES (camera-gallery)
-- ============================================================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'camera-gallery',
  'camera-gallery',
  true,
  10485760,
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE
SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "camera_gallery_public_read" ON storage.objects;
CREATE POLICY "camera_gallery_public_read"
  ON storage.objects
  FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'camera-gallery');

DROP POLICY IF EXISTS "camera_gallery_admin_insert" ON storage.objects;
CREATE POLICY "camera_gallery_admin_insert"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'camera-gallery'
    AND public.is_admin()
  );

DROP POLICY IF EXISTS "camera_gallery_admin_update" ON storage.objects;
CREATE POLICY "camera_gallery_admin_update"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'camera-gallery'
    AND public.is_admin()
  )
  WITH CHECK (
    bucket_id = 'camera-gallery'
    AND public.is_admin()
  );

DROP POLICY IF EXISTS "camera_gallery_admin_delete" ON storage.objects;
CREATE POLICY "camera_gallery_admin_delete"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'camera-gallery'
    AND public.is_admin()
  );
