import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import { getDemoStore } from "@/lib/data/demo-seed";
import { sanitizePostgrestSearch } from "@/lib/security/validation";
import type {
  Brand,
  CameraDetail,
  CameraModel,
  CameraSpecs,
  CreateBrandInput,
  CreateModelInput,
  DefectNote,
  GalleryExif,
  GalleryItem,
  GalleryItemInput,
  PriceSortOption,
  ProductImages,
  UpdateBrandInput,
  UpdateModelInput,
} from "@/types/catalog";

function toSlug(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[µμ]/g, "mu")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function normalizeSpecs(raw: unknown): CameraSpecs {
  const s = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  return {
    sensor: typeof s.sensor === "string" ? s.sensor : "",
    processor: typeof s.processor === "string" ? s.processor : undefined,
    lens: typeof s.lens === "string" ? s.lens : "",
    iso: typeof s.iso === "string" ? s.iso : "",
    screen_storage: typeof s.screen_storage === "string" ? s.screen_storage : "",
    year: typeof s.year === "string" ? s.year : "",
    megapixels: typeof s.megapixels === "string" ? s.megapixels : undefined,
    highlight_spec: typeof s.highlight_spec === "string" ? s.highlight_spec : "",
  };
}

function normalizeExif(raw: unknown): GalleryExif {
  const e = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  return {
    focal: typeof e.focal === "string" && e.focal ? e.focal : "35mm",
    aperture: typeof e.aperture === "string" && e.aperture ? e.aperture : "f/2.8",
    shutter: typeof e.shutter === "string" && e.shutter ? e.shutter : "1/250s",
    iso: typeof e.iso === "string" && e.iso ? e.iso : "ISO 100",
  };
}

function normalizePrice(raw: unknown): number {
  if (typeof raw === "number" && Number.isFinite(raw)) {
    return Math.max(0, Math.floor(raw));
  }
  return 0;
}

function normalizeInstagramUrl(raw: unknown): string | null {
  if (typeof raw === "string") {
    const trimmed = raw.trim();
    return trimmed ? trimmed : null;
  }
  return null;
}

function normalizeDefectNotes(raw: unknown): DefectNote[] {
  if (!Array.isArray(raw)) return [];
  const out: DefectNote[] = [];
  for (const entry of raw) {
    if (!entry || typeof entry !== "object") continue;
    const rec = entry as Record<string, unknown>;
    const description =
      typeof rec.description === "string" ? rec.description.trim() : "";
    if (!description) continue;
    const id =
      typeof rec.id === "string" && rec.id.trim()
        ? rec.id.trim()
        : crypto.randomUUID();
    const imageUrl =
      typeof rec.image_url === "string" && rec.image_url.trim()
        ? rec.image_url.trim()
        : undefined;
    out.push({
      id,
      ...(imageUrl ? { image_url: imageUrl } : {}),
      description,
    });
  }
  return out;
}

function normalizeProductImages(raw: unknown): ProductImages {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return {};
  }
  const rec = raw as Record<string, unknown>;
  const out: ProductImages = {};
  for (const key of ["front", "back", "top", "bottom", "included"] as const) {
    const val = rec[key];
    if (typeof val === "string" && val.trim()) {
      out[key] = val.trim();
    }
  }
  return out;
}

function applyModelPriceFilters(
  list: CameraModel[],
  filters?: {
    sort?: PriceSortOption;
    min_price?: number;
    max_price?: number;
  }
): CameraModel[] {
  let filtered = list;
  if (
    typeof filters?.min_price === "number" &&
    Number.isFinite(filters.min_price)
  ) {
    filtered = filtered.filter((m) => m.price >= filters.min_price!);
  }
  if (
    typeof filters?.max_price === "number" &&
    Number.isFinite(filters.max_price)
  ) {
    filtered = filtered.filter((m) => m.price <= filters.max_price!);
  }

  if (filters?.sort === "price_asc") {
    return filtered
      .slice()
      .sort(
        (a, b) => a.price - b.price || a.created_at.localeCompare(b.created_at)
      );
  }
  if (filters?.sort === "price_desc") {
    return filtered
      .slice()
      .sort(
        (a, b) => b.price - a.price || a.created_at.localeCompare(b.created_at)
      );
  }

  return filtered;
}

function enrichDemoBrands(brands: Brand[], models: CameraModel[]): Brand[] {
  return brands
    .slice()
    .sort((a, b) => a.created_at.localeCompare(b.created_at))
    .map((brand) => {
      const brandModels = models
        .filter((m) => m.brand_id === brand.id)
        .sort((a, b) => a.created_at.localeCompare(b.created_at));
      return {
        ...brand,
        model_count: brandModels.length,
        models_preview: brandModels.slice(0, 4).map((m) => m.name),
      };
    });
}

function enrichDemoModels(
  models: CameraModel[],
  brands: Brand[],
  gallery: GalleryItem[]
): CameraModel[] {
  const brandById = new Map(brands.map((b) => [b.id, b]));
  const galleryCounts = new Map<string, number>();
  for (const item of gallery) {
    galleryCounts.set(item.model_id, (galleryCounts.get(item.model_id) ?? 0) + 1);
  }
  return models
    .slice()
    .sort((a, b) => a.created_at.localeCompare(b.created_at))
    .map((model) => {
      const brand = brandById.get(model.brand_id);
      return {
        ...model,
        price: normalizePrice(model.price),
        instagram_url: normalizeInstagramUrl(model.instagram_url),
        defect_notes: normalizeDefectNotes(model.defect_notes),
        product_images: normalizeProductImages(model.product_images),
        is_sold_out: Boolean(model.is_sold_out),
        is_featured: Boolean(model.is_featured),
        brand_name: brand?.name,
        brand_slug: brand?.slug,
        gallery_count: galleryCounts.get(model.id) ?? 0,
      };
    });
}

function enrichDemoGallery(
  gallery: GalleryItem[],
  models: CameraModel[],
  brands: Brand[]
): GalleryItem[] {
  const modelById = new Map(models.map((m) => [m.id, m]));
  const brandById = new Map(brands.map((b) => [b.id, b]));
  return gallery
    .slice()
    .sort((a, b) => a.created_at.localeCompare(b.created_at))
    .map((item) => {
      const model = modelById.get(item.model_id);
      const brand = model ? brandById.get(model.brand_id) : undefined;
      return {
        ...item,
        model_name: model?.name,
        model_slug: model?.slug,
        brand_name: brand?.name,
        brand_slug: brand?.slug,
      };
    });
}

export async function getBrands(): Promise<Brand[]> {
  if (!isSupabaseConfigured()) {
    const store = getDemoStore();
    return enrichDemoBrands(store.brands, store.models);
  }

  const supabase = await createClient();
  if (!supabase) return [];

  const [{ data: brands, error: brandErr }, { data: models, error: modelErr }] =
    await Promise.all([
      supabase.from("brands").select("*").order("created_at", { ascending: true }),
      supabase.from("models").select("id, brand_id, name, created_at").order("created_at", { ascending: true }),
    ]);

  if (brandErr) throw new Error(brandErr.message);
  if (modelErr) throw new Error(modelErr.message);

  const modelRows = models ?? [];
  return (brands ?? []).map((b) => {
    const owned = modelRows.filter((m) => m.brand_id === b.id);
    return {
      id: b.id,
      slug: b.slug,
      name: b.name,
      description: b.description ?? "",
      model_count: owned.length,
      models_preview: owned.slice(0, 4).map((m) => m.name),
      created_at: b.created_at,
    };
  });
}

export async function getBrandBySlug(slug: string): Promise<Brand | null> {
  const brands = await getBrands();
  return brands.find((b) => b.slug === slug) ?? null;
}

export async function getBrandById(id: string): Promise<Brand | null> {
  const brands = await getBrands();
  return brands.find((b) => b.id === id) ?? null;
}

export async function getModels(filters?: {
  brand_id?: string;
  brand_slug?: string;
  is_new?: boolean;
  sort?: PriceSortOption;
  min_price?: number;
  max_price?: number;
}): Promise<CameraModel[]> {
  if (!isSupabaseConfigured()) {
    const store = getDemoStore();
    let list = enrichDemoModels(store.models, store.brands, store.gallery);
    if (filters?.brand_id) {
      list = list.filter((m) => m.brand_id === filters.brand_id);
    }
    if (filters?.brand_slug) {
      list = list.filter((m) => m.brand_slug === filters.brand_slug);
    }
    if (typeof filters?.is_new === "boolean") {
      list = list.filter((m) => m.is_new === filters.is_new);
    }
    return applyModelPriceFilters(list, filters);
  }

  const supabase = await createClient();
  if (!supabase) return [];

  const [{ data: brands, error: brandErr }, { data: models, error: modelErr }, { data: gallery, error: galErr }] =
    await Promise.all([
      supabase.from("brands").select("id, name, slug"),
      supabase.from("models").select("*").order("created_at", { ascending: true }),
      supabase.from("gallery").select("id, model_id"),
    ]);

  if (brandErr) throw new Error(brandErr.message);
  if (modelErr) throw new Error(modelErr.message);
  if (galErr) throw new Error(galErr.message);

  const brandMap = new Map((brands ?? []).map((b) => [b.id, b]));
  const galCount = new Map<string, number>();
  for (const g of gallery ?? []) {
    galCount.set(g.model_id, (galCount.get(g.model_id) ?? 0) + 1);
  }

  let list: CameraModel[] = (models ?? []).map((m) => {
    const brand = brandMap.get(m.brand_id);
    return {
      id: m.id,
      brand_id: m.brand_id,
      brand_name: brand?.name,
      brand_slug: brand?.slug,
      slug: m.slug,
      name: m.name,
      summary: m.summary ?? "",
      specs: normalizeSpecs(m.specs),
      included_items: Array.isArray(m.included_items) ? m.included_items : [],
      is_new: Boolean(m.is_new),
      price: normalizePrice(m.price),
      instagram_url: normalizeInstagramUrl(m.instagram_url),
      defect_notes: normalizeDefectNotes(m.defect_notes),
      product_images: normalizeProductImages(m.product_images),
      is_sold_out: Boolean(m.is_sold_out),
      is_featured: Boolean(m.is_featured),
      hero_label: m.hero_label ?? undefined,
      gallery_count: galCount.get(m.id) ?? 0,
      created_at: m.created_at,
    };
  });

  if (filters?.brand_id) {
    list = list.filter((m) => m.brand_id === filters.brand_id);
  }
  if (filters?.brand_slug) {
    list = list.filter((m) => m.brand_slug === filters.brand_slug);
  }
  if (typeof filters?.is_new === "boolean") {
    list = list.filter((m) => m.is_new === filters.is_new);
  }

  return applyModelPriceFilters(list, filters);
}

export async function getModelByIdOrSlug(idOrSlug: string): Promise<CameraModel | null> {
  const models = await getModels();
  return models.find((m) => m.id === idOrSlug || m.slug === idOrSlug) ?? null;
}

export async function getAllGalleryItems(filters?: {
  brand_slug?: string;
  model_id?: string;
  category_tag?: string;
}): Promise<GalleryItem[]> {
  if (!isSupabaseConfigured()) {
    const store = getDemoStore();
    let items = enrichDemoGallery(store.gallery, store.models, store.brands);
    if (filters?.brand_slug) {
      items = items.filter((i) => i.brand_slug === filters.brand_slug);
    }
    if (filters?.model_id) {
      items = items.filter((i) => i.model_id === filters.model_id);
    }
    if (filters?.category_tag) {
      items = items.filter(
        (i) => i.category_tag?.toLowerCase() === filters.category_tag?.toLowerCase()
      );
    }
    return items;
  }

  const supabase = await createClient();
  if (!supabase) return [];

  const [{ data: gallery, error: galErr }, { data: models, error: modErr }, { data: brands, error: brandErr }] =
    await Promise.all([
      supabase.from("gallery").select("*").order("created_at", { ascending: true }),
      supabase.from("models").select("id, brand_id, name, slug"),
      supabase.from("brands").select("id, name, slug"),
    ]);

  if (galErr) throw new Error(galErr.message);
  if (modErr) throw new Error(modErr.message);
  if (brandErr) throw new Error(brandErr.message);

  const modelMap = new Map((models ?? []).map((m) => [m.id, m]));
  const brandMap = new Map((brands ?? []).map((b) => [b.id, b]));

  let items: GalleryItem[] = (gallery ?? []).map((g) => {
    const model = modelMap.get(g.model_id);
    const brand = model ? brandMap.get(model.brand_id) : undefined;
    return {
      id: g.id,
      model_id: g.model_id,
      model_name: model?.name,
      model_slug: model?.slug,
      brand_name: brand?.name,
      brand_slug: brand?.slug,
      image_url: g.image_url,
      title: g.title ?? "",
      description: g.description ?? "",
      exif: normalizeExif(g.exif),
      category_tag: g.category_tag ?? undefined,
      created_at: g.created_at,
    };
  });

  if (filters?.brand_slug) {
    items = items.filter((i) => i.brand_slug === filters.brand_slug);
  }
  if (filters?.model_id) {
    items = items.filter((i) => i.model_id === filters.model_id);
  }
  if (filters?.category_tag) {
    items = items.filter(
      (i) => i.category_tag?.toLowerCase() === filters.category_tag?.toLowerCase()
    );
  }

  return items;
}

export async function getCameraDetail(idOrSlug: string): Promise<CameraDetail | null> {
  const model = await getModelByIdOrSlug(idOrSlug);
  if (!model) return null;

  const [brand, gallery] = await Promise.all([
    getBrandById(model.brand_id),
    getAllGalleryItems({ model_id: model.id }),
  ]);

  if (!brand) return null;

  return {
    brand,
    model,
    gallery,
  };
}

export async function getFeaturedCameraDetail(): Promise<CameraDetail | null> {
  const models = await getModels();
  if (models.length === 0) return null;

  const target =
    models.find((m) => m.is_featured) ??
    models.find((m) => Boolean(m.product_images?.front)) ??
    models[0];

  return await getCameraDetail(target.id);
}

export async function searchCatalog(
  query: string,
  filters?: {
    sort?: PriceSortOption;
    min_price?: number;
    max_price?: number;
  }
): Promise<{
  query: string;
  brands: Brand[];
  models: CameraModel[];
}> {
  const sanitized = sanitizePostgrestSearch(query);
  const trimmed = sanitized.trim().toLowerCase();
  const [brands, models] = await Promise.all([
    getBrands(),
    getModels(filters),
  ]);

  if (!trimmed) {
    return {
      query: "",
      brands,
      models,
    };
  }

  const matchedBrands = brands.filter(
    (b) =>
      b.name.toLowerCase().includes(trimmed) ||
      b.slug.toLowerCase().includes(trimmed)
  );

  const matchedModels = models.filter((m) => {
    const fullName = `${m.brand_name ?? ""} ${m.name}`.toLowerCase();
    return (
      m.name.toLowerCase().includes(trimmed) ||
      (m.brand_name?.toLowerCase().includes(trimmed) ?? false) ||
      fullName.includes(trimmed) ||
      m.slug.toLowerCase().includes(trimmed) ||
      m.summary.toLowerCase().includes(trimmed) ||
      m.specs.highlight_spec.toLowerCase().includes(trimmed)
    );
  });

  return {
    query: query.trim(),
    brands: matchedBrands,
    models: matchedModels,
  };
}

export async function getCatalogStats(): Promise<{
  totalBrands: number;
  totalModels: number;
  totalGallery: number;
}> {
  const [brands, models, gallery] = await Promise.all([
    getBrands(),
    getModels(),
    getAllGalleryItems(),
  ]);
  return {
    totalBrands: brands.length,
    totalModels: models.length,
    totalGallery: gallery.length,
  };
}

export async function createBrand(input: CreateBrandInput): Promise<Brand> {
  const slug = input.slug ? toSlug(input.slug) : toSlug(input.name);
  if (!slug) {
    throw new Error("Slug brand tidak valid");
  }

  if (!isSupabaseConfigured()) {
    const store = getDemoStore();
    const duplicate = store.brands.find(
      (b) => b.slug === slug || b.name.toLowerCase() === input.name.trim().toLowerCase()
    );
    if (duplicate) {
      throw new Error("Brand dengan nama atau slug tersebut sudah ada");
    }
    const created: Brand = {
      id: crypto.randomUUID(),
      slug,
      name: input.name.trim(),
      description: input.description.trim(),
      model_count: 0,
      models_preview: [],
      created_at: new Date().toISOString(),
    };
    store.brands.push(created);
    return created;
  }

  const supabase = await createClient();
  if (!supabase) throw new Error("Koneksi Supabase tidak tersedia");

  const { data, error } = await supabase
    .from("brands")
    .insert({
      name: input.name.trim(),
      slug,
      description: input.description.trim(),
    })
    .select("*")
    .single();

  if (error) throw new Error(error.message);
  return {
    id: data.id,
    slug: data.slug,
    name: data.name,
    description: data.description ?? "",
    model_count: 0,
    models_preview: [],
    created_at: data.created_at,
  };
}

export async function updateBrand(
  id: string,
  input: UpdateBrandInput
): Promise<Brand | null> {
  if (!isSupabaseConfigured()) {
    const store = getDemoStore();
    const index = store.brands.findIndex((b) => b.id === id);
    if (index === -1) return null;

    const current = store.brands[index];
    const nextName = input.name !== undefined ? input.name.trim() : current.name;
    const nextSlug =
      input.slug !== undefined
        ? toSlug(input.slug)
        : input.name !== undefined
          ? toSlug(nextName)
          : current.slug;

    const duplicate = store.brands.find(
      (b) =>
        b.id !== id &&
        (b.slug === nextSlug || b.name.toLowerCase() === nextName.toLowerCase())
    );
    if (duplicate) {
      throw new Error("Brand dengan nama atau slug tersebut sudah ada");
    }

    const updated: Brand = {
      ...current,
      name: nextName,
      slug: nextSlug,
      description:
        input.description !== undefined
          ? input.description.trim()
          : current.description,
    };
    store.brands[index] = updated;
    return (await getBrandById(id)) ?? updated;
  }

  const supabase = await createClient();
  if (!supabase) throw new Error("Koneksi Supabase tidak tersedia");

  const patch: Record<string, unknown> = {};
  if (input.name !== undefined) patch.name = input.name.trim();
  if (input.slug !== undefined) patch.slug = toSlug(input.slug);
  if (input.description !== undefined) patch.description = input.description.trim();

  const { data, error } = await supabase
    .from("brands")
    .update(patch)
    .eq("id", id)
    .select("*")
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!data) return null;

  return await getBrandById(data.id);
}

export async function deleteBrand(id: string): Promise<boolean> {
  if (!isSupabaseConfigured()) {
    const store = getDemoStore();
    const index = store.brands.findIndex((b) => b.id === id);
    if (index === -1) return false;
    store.brands.splice(index, 1);
    const removedModelIds = new Set(
      store.models.filter((m) => m.brand_id === id).map((m) => m.id)
    );
    store.models = store.models.filter((m) => m.brand_id !== id);
    store.gallery = store.gallery.filter((g) => !removedModelIds.has(g.model_id));
    return true;
  }

  const supabase = await createClient();
  if (!supabase) throw new Error("Koneksi Supabase tidak tersedia");

  const { data, error } = await supabase
    .from("brands")
    .delete()
    .eq("id", id)
    .select("id");

  if (error) throw new Error(error.message);
  return (data?.length ?? 0) > 0;
}

function buildGalleryRecords(
  modelId: string,
  items: GalleryItemInput[]
): GalleryItem[] {
  const now = Date.now();
  return items.map((item, idx) => ({
    id: crypto.randomUUID(),
    model_id: modelId,
    image_url: item.image_url,
    title: item.title.trim(),
    description: item.description.trim(),
    exif: normalizeExif(item.exif),
    category_tag: item.category_tag?.trim() || undefined,
    created_at: new Date(now + idx).toISOString(),
  }));
}

export async function createModel(input: CreateModelInput): Promise<CameraModel> {
  const slug = input.slug ? toSlug(input.slug) : toSlug(input.name);
  if (!slug) {
    throw new Error("Slug model tidak valid");
  }

  const normalizedPrice = normalizePrice(input.price);
  const normalizedInstagram = normalizeInstagramUrl(input.instagram_url);
  const normalizedDefects = normalizeDefectNotes(input.defect_notes);
  const normalizedProductImages = normalizeProductImages(input.product_images);
  const normalizedSoldOut = Boolean(input.is_sold_out);
  const normalizedFeatured = Boolean(input.is_featured);

  if (!isSupabaseConfigured()) {
    const store = getDemoStore();
    const brand = store.brands.find((b) => b.id === input.brand_id);
    if (!brand) {
      throw new Error("Brand tidak ditemukan");
    }
    const finalSlug = store.models.some((m) => m.slug === slug)
      ? `${brand.slug}-${slug}`
      : slug;
    if (store.models.some((m) => m.slug === finalSlug)) {
      throw new Error("Model dengan slug tersebut sudah ada");
    }

    if (normalizedFeatured) {
      for (const m of store.models) {
        m.is_featured = false;
      }
    }

    const modelId = crypto.randomUUID();
    const created: CameraModel = {
      id: modelId,
      brand_id: input.brand_id,
      slug: finalSlug,
      name: input.name.trim(),
      summary: input.summary.trim(),
      specs: normalizeSpecs(input.specs),
      included_items: input.included_items.map((item) => item.trim()).filter(Boolean),
      is_new: Boolean(input.is_new),
      is_featured: normalizedFeatured,
      price: normalizedPrice,
      instagram_url: normalizedInstagram,
      defect_notes: normalizedDefects,
      product_images: normalizedProductImages,
      is_sold_out: normalizedSoldOut,
      hero_label: input.hero_label?.trim() || undefined,
      created_at: new Date().toISOString(),
    };
    store.models.push(created);

    if (input.gallery_items && input.gallery_items.length > 0) {
      const records = buildGalleryRecords(modelId, input.gallery_items);
      store.gallery.push(...records);
    }

    return (await getModelByIdOrSlug(modelId)) ?? created;
  }

  const supabase = await createClient();
  if (!supabase) throw new Error("Koneksi Supabase tidak tersedia");

  if (normalizedFeatured) {
    const { error: clearErr } = await supabase
      .from("models")
      .update({ is_featured: false })
      .eq("is_featured", true);
    if (clearErr) throw new Error(clearErr.message);
  }

  const { data: created, error } = await supabase
    .from("models")
    .insert({
      brand_id: input.brand_id,
      name: input.name.trim(),
      slug,
      summary: input.summary.trim(),
      specs: normalizeSpecs(input.specs),
      included_items: input.included_items.map((item) => item.trim()).filter(Boolean),
      is_new: Boolean(input.is_new),
      is_featured: normalizedFeatured,
      price: normalizedPrice,
      instagram_url: normalizedInstagram,
      defect_notes: normalizedDefects,
      product_images: normalizedProductImages,
      is_sold_out: normalizedSoldOut,
      hero_label: input.hero_label?.trim() || null,
    })
    .select("*")
    .single();

  if (error) throw new Error(error.message);

  if (input.gallery_items && input.gallery_items.length > 0) {
    const galleryRows = input.gallery_items.map((item) => ({
      model_id: created.id,
      image_url: item.image_url,
      title: item.title.trim(),
      description: item.description.trim(),
      exif: normalizeExif(item.exif),
      category_tag: item.category_tag?.trim() || null,
    }));
    const { error: galErr } = await supabase.from("gallery").insert(galleryRows);
    if (galErr) throw new Error(galErr.message);
  }

  const full = await getModelByIdOrSlug(created.id);
  if (!full) throw new Error("Gagal membaca model yang baru dibuat");
  return full;
}

export async function updateModel(
  id: string,
  input: UpdateModelInput
): Promise<CameraModel | null> {
  if (!isSupabaseConfigured()) {
    const store = getDemoStore();
    const index = store.models.findIndex((m) => m.id === id);
    if (index === -1) return null;

    const current = store.models[index];
    if (input.brand_id && !store.brands.some((b) => b.id === input.brand_id)) {
      throw new Error("Brand tidak ditemukan");
    }

    const nextSlug =
      input.slug !== undefined ? toSlug(input.slug) : current.slug;
    if (store.models.some((m) => m.id !== id && m.slug === nextSlug)) {
      throw new Error("Model dengan slug tersebut sudah ada");
    }

    if (input.is_featured === true) {
      for (const m of store.models) {
        if (m.id !== id) {
          m.is_featured = false;
        }
      }
    }

    const updated: CameraModel = {
      ...current,
      brand_id: input.brand_id ?? current.brand_id,
      name: input.name !== undefined ? input.name.trim() : current.name,
      slug: nextSlug,
      summary:
        input.summary !== undefined ? input.summary.trim() : current.summary,
      specs:
        input.specs !== undefined
          ? normalizeSpecs({ ...current.specs, ...input.specs })
          : current.specs,
      included_items:
        input.included_items !== undefined
          ? input.included_items.map((item) => item.trim()).filter(Boolean)
          : current.included_items,
      is_new: input.is_new !== undefined ? Boolean(input.is_new) : current.is_new,
      is_featured:
        input.is_featured !== undefined
          ? Boolean(input.is_featured)
          : Boolean(current.is_featured),
      price:
        input.price !== undefined
          ? normalizePrice(input.price)
          : normalizePrice(current.price),
      instagram_url:
        input.instagram_url !== undefined
          ? normalizeInstagramUrl(input.instagram_url)
          : normalizeInstagramUrl(current.instagram_url),
      defect_notes:
        input.defect_notes !== undefined
          ? normalizeDefectNotes(input.defect_notes)
          : normalizeDefectNotes(current.defect_notes),
      product_images:
        input.product_images !== undefined
          ? normalizeProductImages(input.product_images)
          : normalizeProductImages(current.product_images),
      is_sold_out:
        input.is_sold_out !== undefined
          ? Boolean(input.is_sold_out)
          : Boolean(current.is_sold_out),
      hero_label:
        input.hero_label !== undefined
          ? input.hero_label.trim() || undefined
          : current.hero_label,
    };

    store.models[index] = updated;

    if (input.gallery_items !== undefined) {
      store.gallery = store.gallery.filter((g) => g.model_id !== id);
      if (input.gallery_items.length > 0) {
        store.gallery.push(...buildGalleryRecords(id, input.gallery_items));
      }
    }

    return await getModelByIdOrSlug(id);
  }

  const supabase = await createClient();
  if (!supabase) throw new Error("Koneksi Supabase tidak tersedia");

  const existing = await getModelByIdOrSlug(id);
  if (!existing) return null;

  const patch: Record<string, unknown> = {};
  if (input.brand_id !== undefined) patch.brand_id = input.brand_id;
  if (input.name !== undefined) patch.name = input.name.trim();
  if (input.slug !== undefined) patch.slug = toSlug(input.slug);
  if (input.summary !== undefined) patch.summary = input.summary.trim();
  if (input.specs !== undefined) {
    patch.specs = normalizeSpecs({ ...existing.specs, ...input.specs });
  }
  if (input.included_items !== undefined) {
    patch.included_items = input.included_items
      .map((item) => item.trim())
      .filter(Boolean);
  }
  if (input.is_new !== undefined) patch.is_new = Boolean(input.is_new);
  if (input.is_featured !== undefined) patch.is_featured = Boolean(input.is_featured);
  if (input.price !== undefined) patch.price = normalizePrice(input.price);
  if (input.instagram_url !== undefined) {
    patch.instagram_url = normalizeInstagramUrl(input.instagram_url);
  }
  if (input.defect_notes !== undefined) {
    patch.defect_notes = normalizeDefectNotes(input.defect_notes);
  }
  if (input.product_images !== undefined) {
    patch.product_images = normalizeProductImages(input.product_images);
  }
  if (input.is_sold_out !== undefined) {
    patch.is_sold_out = Boolean(input.is_sold_out);
  }
  if (input.hero_label !== undefined) {
    patch.hero_label = input.hero_label.trim() || null;
  }

  if (input.is_featured === true) {
    const { error: clearErr } = await supabase
      .from("models")
      .update({ is_featured: false })
      .eq("is_featured", true)
      .neq("id", existing.id);
    if (clearErr) throw new Error(clearErr.message);
  }

  if (Object.keys(patch).length > 0) {
    const { error } = await supabase
      .from("models")
      .update(patch)
      .eq("id", existing.id);
    if (error) throw new Error(error.message);
  }

  if (input.gallery_items !== undefined) {
    const { error: delErr } = await supabase
      .from("gallery")
      .delete()
      .eq("model_id", existing.id);
    if (delErr) throw new Error(delErr.message);

    if (input.gallery_items.length > 0) {
      const galleryRows = input.gallery_items.map((item) => ({
        model_id: existing.id,
        image_url: item.image_url,
        title: item.title.trim(),
        description: item.description.trim(),
        exif: normalizeExif(item.exif),
        category_tag: item.category_tag?.trim() || null,
      }));
      const { error: insErr } = await supabase.from("gallery").insert(galleryRows);
      if (insErr) throw new Error(insErr.message);
    }
  }

  return await getModelByIdOrSlug(existing.id);
}

export async function deleteModel(id: string): Promise<boolean> {
  if (!isSupabaseConfigured()) {
    const store = getDemoStore();
    const index = store.models.findIndex((m) => m.id === id);
    if (index === -1) return false;
    store.models.splice(index, 1);
    store.gallery = store.gallery.filter((g) => g.model_id !== id);
    return true;
  }

  const supabase = await createClient();
  if (!supabase) throw new Error("Koneksi Supabase tidak tersedia");

  const { data, error } = await supabase
    .from("models")
    .delete()
    .eq("id", id)
    .select("id");

  if (error) throw new Error(error.message);
  return (data?.length ?? 0) > 0;
}
