export type UserRole = "admin" | "customer";

export interface SessionUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
}

export interface Brand {
  id: string;
  slug: string;
  name: string;
  description: string;
  model_count?: number;
  models_preview?: string[];
  created_at: string;
}

export interface CameraSpecs {
  sensor: string;
  processor?: string;
  lens: string;
  iso: string;
  screen_storage: string;
  year: string;
  megapixels?: string;
  highlight_spec: string;
}

export type PriceSortOption = "default" | "price_asc" | "price_desc";

export interface DefectNote {
  id: string;
  image_url?: string;
  description: string;
}

export interface DefectNoteInput {
  id?: string;
  image_url?: string;
  description: string;
}

export interface ProductImages {
  front?: string;
  back?: string;
  top?: string;
  bottom?: string;
  included?: string;
}

export interface CameraModel {
  id: string;
  brand_id: string;
  brand_name?: string;
  brand_slug?: string;
  slug: string;
  name: string;
  summary: string;
  specs: CameraSpecs;
  included_items: string[];
  is_new: boolean;
  is_featured: boolean;
  price: number;
  instagram_url?: string | null;
  defect_notes: DefectNote[];
  is_sold_out: boolean;
  product_images?: ProductImages;
  hero_label?: string;
  gallery_count?: number;
  created_at: string;
}

export interface GalleryExif {
  focal: string;
  aperture: string;
  shutter: string;
  iso: string;
}

export interface GalleryItem {
  id: string;
  model_id: string;
  model_name?: string;
  brand_name?: string;
  brand_slug?: string;
  model_slug?: string;
  image_url: string;
  title: string;
  description: string;
  exif: GalleryExif;
  category_tag?: string;
  created_at: string;
}

export interface CameraDetail {
  brand: Brand;
  model: CameraModel;
  gallery: GalleryItem[];
}

export interface CreateBrandInput {
  name: string;
  slug?: string;
  description: string;
}

export interface UpdateBrandInput {
  name?: string;
  slug?: string;
  description?: string;
}

export interface GalleryItemInput {
  image_url: string;
  title: string;
  description: string;
  exif?: Partial<GalleryExif>;
  category_tag?: string;
}

export interface CreateModelInput {
  brand_id: string;
  name: string;
  slug?: string;
  summary: string;
  specs: CameraSpecs;
  included_items: string[];
  is_new?: boolean;
  is_featured?: boolean;
  price?: number;
  instagram_url?: string | null;
  defect_notes?: DefectNoteInput[];
  is_sold_out?: boolean;
  product_images?: ProductImages;
  hero_label?: string;
  gallery_items?: GalleryItemInput[];
}

export interface UpdateModelInput {
  brand_id?: string;
  name?: string;
  slug?: string;
  summary?: string;
  specs?: Partial<CameraSpecs>;
  included_items?: string[];
  is_new?: boolean;
  is_featured?: boolean;
  price?: number;
  instagram_url?: string | null;
  defect_notes?: DefectNoteInput[];
  is_sold_out?: boolean;
  product_images?: ProductImages;
  hero_label?: string;
  gallery_items?: GalleryItemInput[];
}

export interface UploadResult {
  url: string;
  filename: string;
  size: number;
  mime_type: string;
  storage: "supabase" | "demo";
}
