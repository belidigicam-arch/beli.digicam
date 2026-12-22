import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type {
  CreateBrandInput,
  CreateModelInput,
  DefectNoteInput,
  GalleryExif,
  GalleryItemInput,
  PriceSortOption,
  ProductImages,
  SessionUser,
  UpdateBrandInput,
  UpdateModelInput,
} from "@/types/catalog";

export const MAX_MODEL_PRICE_IDR = 500_000_000;
export const MAX_DEFECT_NOTES_PER_MODEL = 10;

export const DEMO_SESSION_COOKIE = "beli_digicam_session";
export const MAX_UPLOAD_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB
export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export type AllowedImageMimeType = (typeof ALLOWED_IMAGE_MIME_TYPES)[number];

const DEFAULT_ADMIN_EMAILS = ["admin@belidigicam.id"];
const DEV_FALLBACK_SECRET =
  "beli-digicam-dev-only-session-secret-replace-in-production";

const MIME_TO_EXT: Record<AllowedImageMimeType, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

const VALID_SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const VALID_ID_RE = /^[a-zA-Z0-9_-]{1,100}$/;
const VALID_EMAIL_RE = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const UNSAFE_EMAIL_CHARS_RE = /['";\\<>\x00-\x1F\x7F\s]/;
const CONTROL_CHARS_RE = /[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g;
const DEFAULT_ADMIN_PASSWORD_FALLBACK = "BdG!9xQ#2026$Silver#7";
const LOGIN_RATE_LIMIT_MAX = 10;
const LOGIN_RATE_LIMIT_WINDOW_MS = 5 * 60 * 1000;

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const globalForRateLimit = globalThis as unknown as {
  __beliDigicamLoginRateLimit?: Map<string, RateLimitEntry>;
};

function getLoginRateLimitMap(): Map<string, RateLimitEntry> {
  if (!globalForRateLimit.__beliDigicamLoginRateLimit) {
    globalForRateLimit.__beliDigicamLoginRateLimit = new Map();
  }
  return globalForRateLimit.__beliDigicamLoginRateLimit;
}

let warnedMissingSecret = false;

export type ValidationResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

export interface AdminAuthResult {
  authenticated: boolean;
  isAdmin: boolean;
  user: SessionUser | null;
  mode: "supabase" | "demo";
  error?: string;
}

export type RequireAdminResult =
  | { ok: true; user: SessionUser; mode: "supabase" | "demo" }
  | { ok: false; status: 401 | 403; error: string; response: NextResponse };

export interface UploadFileLike {
  name: string;
  type: string;
  size: number;
}

export interface ValidatedUploadFile {
  originalName: string;
  safeFilename: string;
  mimeType: AllowedImageMimeType;
  size: number;
}

export interface DemoSessionPayload extends SessionUser {
  iat: number;
  exp: number;
}

// ============================================================================
// ENVIRONMENT & SUPABASE HELPERS
// ============================================================================

/**
 * Returns true when real Supabase URL and anon key are configured.
 */
export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (!url || !anonKey) return false;
  if (
    url.includes("your-project") ||
    url.includes("placeholder") ||
    anonKey.includes("your-anon-key") ||
    anonKey.includes("placeholder")
  ) {
    return false;
  }
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

function getAdminEmails(): Set<string> {
  const configured = (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
  return new Set([...DEFAULT_ADMIN_EMAILS, ...configured]);
}

/**
 * Checks whether an email address belongs to an authorized admin account.
 */
export function isAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  return getAdminEmails().has(email.trim().toLowerCase());
}

/**
 * Checks whether a Supabase Auth user object holds admin privileges.
 */
export function isAdminSupabaseUser(
  user:
    | {
        id?: string;
        email?: string | null;
        app_metadata?: Record<string, unknown>;
        user_metadata?: Record<string, unknown>;
      }
    | null
    | undefined
): boolean {
  if (!user) return false;
  if (user.app_metadata?.role === "admin") return true;
  return isAdminEmail(user.email);
}

/**
 * Maps a Supabase Auth user to the shared SessionUser contract.
 */
export function toSessionUserFromSupabase(user: {
  id: string;
  email?: string | null;
  app_metadata?: Record<string, unknown>;
  user_metadata?: Record<string, unknown>;
}): SessionUser {
  const email = (user.email ?? "").trim();
  const isAdmin = isAdminSupabaseUser(user);
  const metaName =
    typeof user.user_metadata?.name === "string"
      ? sanitizeText(user.user_metadata.name, 80)
      : "";
  return {
    id: user.id,
    email,
    name: metaName || (isAdmin ? "Admin Beli Digicam" : email.split("@")[0] || "Pelanggan"),
    role: isAdmin ? "admin" : "customer",
  };
}

// ============================================================================
// CRYPTO & SIGNED DEMO SESSION COOKIES (Edge + Node compatible via Web Crypto)
// ============================================================================

function getSessionSecret(): string {
  const secret =
    process.env.BELI_DIGICAM_SESSION_SECRET?.trim() ||
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (secret && secret.length >= 16) {
    return secret;
  }
  if (process.env.NODE_ENV === "production" && !warnedMissingSecret) {
    warnedMissingSecret = true;
    console.warn(
      "[security] BELI_DIGICAM_SESSION_SECRET is not set; using demo fallback secret."
    );
  }
  return DEV_FALLBACK_SECRET;
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function base64UrlToBytes(value: string): Uint8Array | null {
  if (!value || !/^[A-Za-z0-9_-]+$/.test(value)) return null;
  const padded = value.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - (value.length % 4)) % 4);
  try {
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  } catch {
    return null;
  }
}

/**
 * Constant-time byte-array equality comparison to prevent timing side-channels.
 */
export function timingSafeEqualBytes(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

export const constantTimeEqual = timingSafeEqualBytes;

async function sha256Bytes(value: string): Promise<Uint8Array> {
  const data = new TextEncoder().encode(value);
  const digest = await globalThis.crypto.subtle.digest("SHA-256", data);
  return new Uint8Array(digest);
}

/**
 * Verifies the demo admin password against ADMIN_PASSWORD (or safe fallback)
 * using SHA-256 + constant-time byte comparison.
 */
export async function verifyAdminPassword(password: string): Promise<boolean> {
  if (typeof password !== "string" || !password) {
    return false;
  }
  const expected =
    process.env.ADMIN_PASSWORD?.trim() || DEFAULT_ADMIN_PASSWORD_FALLBACK;
  const [providedHash, expectedHash] = await Promise.all([
    sha256Bytes(password),
    sha256Bytes(expected),
  ]);
  return constantTimeEqual(providedHash, expectedHash);
}

/**
 * Lightweight in-memory sliding/fixed-window rate limiter for login attempts
 * (max 10 attempts per 5 minutes per IP+email key).
 */
export function checkLoginRateLimit(key: string): {
  allowed: boolean;
  retryAfterSeconds?: number;
} {
  const normalizedKey = key.trim().toLowerCase() || "anonymous";
  const store = getLoginRateLimitMap();
  const now = Date.now();

  if (store.size > 1000) {
    for (const [entryKey, entry] of store.entries()) {
      if (entry.resetAt <= now) {
        store.delete(entryKey);
      }
    }
  }

  const existing = store.get(normalizedKey);
  if (!existing || existing.resetAt <= now) {
    store.set(normalizedKey, {
      count: 1,
      resetAt: now + LOGIN_RATE_LIMIT_WINDOW_MS,
    });
    return { allowed: true };
  }

  if (existing.count >= LOGIN_RATE_LIMIT_MAX) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }

  existing.count += 1;
  return { allowed: true };
}

/**
 * Strips SQL/PostgREST metacharacters from search strings before .ilike/.or interpolation.
 */
export function sanitizePostgrestSearch(query: string): string {
  if (typeof query !== "string") return "";
  return query
    .replace(CONTROL_CHARS_RE, "")
    .replace(/--|\/\*|\*\//g, " ")
    .replace(/[%_\\,().'"`;*]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 100);
}

async function computeHmacSignature(payloadB64: string): Promise<Uint8Array> {
  const encoder = new TextEncoder();
  const key = await globalThis.crypto.subtle.importKey(
    "raw",
    encoder.encode(getSessionSecret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await globalThis.crypto.subtle.sign(
    "HMAC",
    key,
    encoder.encode(payloadB64)
  );
  return new Uint8Array(sig);
}

/**
 * Signs a SessionUser payload into an HMAC-SHA256 cookie token.
 */
export async function signDemoSession(
  user: SessionUser,
  ttlSeconds = 60 * 60 * 24 * 7
): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const payload: DemoSessionPayload = {
    id: sanitizeText(user.id, 100),
    email: sanitizeText(user.email, 254).toLowerCase(),
    name: sanitizeText(user.name, 80),
    role: user.role === "admin" ? "admin" : "customer",
    iat: now,
    exp: now + Math.max(60, ttlSeconds),
  };
  const payloadBytes = new TextEncoder().encode(JSON.stringify(payload));
  const payloadB64 = bytesToBase64Url(payloadBytes);
  const signatureBytes = await computeHmacSignature(payloadB64);
  return `${payloadB64}.${bytesToBase64Url(signatureBytes)}`;
}

/**
 * Verifies an HMAC-SHA256 demo session cookie token using constant-time comparison.
 */
export async function readDemoSession(
  token: string | null | undefined
): Promise<SessionUser | null> {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [payloadB64, sigB64] = parts;
  const providedSig = base64UrlToBytes(sigB64);
  const payloadBytes = base64UrlToBytes(payloadB64);
  if (!providedSig || !payloadBytes) return null;

  const expectedSig = await computeHmacSignature(payloadB64);
  if (!timingSafeEqualBytes(providedSig, expectedSig)) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      new TextDecoder().decode(payloadBytes)
    ) as Partial<DemoSessionPayload>;
    const now = Math.floor(Date.now() / 1000);
    if (
      typeof parsed.id !== "string" ||
      !parsed.id ||
      typeof parsed.email !== "string" ||
      !parsed.email ||
      typeof parsed.name !== "string" ||
      !parsed.name ||
      (parsed.role !== "admin" && parsed.role !== "customer") ||
      typeof parsed.exp !== "number" ||
      parsed.exp <= now
    ) {
      return null;
    }
    return {
      id: parsed.id,
      email: parsed.email,
      name: parsed.name,
      role: parsed.role,
    };
  } catch {
    return null;
  }
}

/**
 * Standard secure cookie flags for the demo session cookie.
 */
export function getDemoSessionCookieOptions(maxAgeSeconds = 60 * 60 * 24 * 7) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production" && process.env.VERCEL === "1",
    path: "/",
    maxAge: maxAgeSeconds,
  };
}

// ============================================================================
// SERVER-SIDE ADMIN SESSION GUARD
// ============================================================================

function parseCookieHeader(
  header: string | null
): Array<{ name: string; value: string }> {
  if (!header) return [];
  const out: Array<{ name: string; value: string }> = [];
  for (const segment of header.split(";")) {
    const idx = segment.indexOf("=");
    if (idx <= 0) continue;
    const name = segment.slice(0, idx).trim();
    const rawValue = segment.slice(idx + 1).trim();
    if (!name) continue;
    try {
      out.push({ name, value: decodeURIComponent(rawValue) });
    } catch {
      out.push({ name, value: rawValue });
    }
  }
  return out;
}

async function readAllCookies(
  request?: Request | NextRequest
): Promise<Array<{ name: string; value: string }>> {
  if (request) {
    if ("cookies" in request && typeof request.cookies?.getAll === "function") {
      return request.cookies
        .getAll()
        .map((c) => ({ name: c.name, value: c.value }));
    }
    return parseCookieHeader(request.headers.get("cookie"));
  }

  const { cookies } = await import("next/headers");
  const cookieStore = await cookies();
  return cookieStore.getAll().map((c) => ({ name: c.name, value: c.value }));
}

/**
 * Verifies whether the current request/session belongs to an authenticated admin.
 * Checks Supabase Auth when configured, or the HMAC-signed demo session cookie otherwise.
 */
export async function verifyAdminSession(
  request?: Request | NextRequest
): Promise<AdminAuthResult> {
  const cookieList = await readAllCookies(request);

  if (isSupabaseConfigured()) {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!.trim();
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!.trim();
    const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
      cookies: {
        getAll() {
          return cookieList;
        },
        setAll() {
          // Read-only verification in route guards
        },
      },
    });

    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      return {
        authenticated: false,
        isAdmin: false,
        user: null,
        mode: "supabase",
        error: "Sesi login tidak ditemukan atau sudah kedaluwarsa.",
      };
    }

    const sessionUser = toSessionUserFromSupabase(user);
    const isAdmin = sessionUser.role === "admin";
    return {
      authenticated: true,
      isAdmin,
      user: sessionUser,
      mode: "supabase",
      error: isAdmin ? undefined : "Akses ditolak: akun bukan admin.",
    };
  }

  const token = cookieList.find((c) => c.name === DEMO_SESSION_COOKIE)?.value;
  const sessionUser = await readDemoSession(token);
  if (!sessionUser) {
    return {
      authenticated: false,
      isAdmin: false,
      user: null,
      mode: "demo",
      error: "Silakan login terlebih dahulu.",
    };
  }

  const isAdmin = sessionUser.role === "admin";
  return {
    authenticated: true,
    isAdmin,
    user: sessionUser,
    mode: "demo",
    error: isAdmin ? undefined : "Akses ditolak: hanya admin yang diizinkan.",
  };
}

/**
 * Enforces admin authentication for API route handlers, returning 401/403 JSON on failure.
 */
export async function requireAdmin(
  request?: Request | NextRequest
): Promise<RequireAdminResult> {
  const auth = await verifyAdminSession(request);
  if (!auth.authenticated || !auth.user) {
    const message = auth.error || "Silakan login terlebih dahulu.";
    return {
      ok: false,
      status: 401,
      error: message,
      response: NextResponse.json({ error: message }, { status: 401 }),
    };
  }
  if (!auth.isAdmin) {
    const message = auth.error || "Akses ditolak: hanya admin yang diizinkan.";
    return {
      ok: false,
      status: 403,
      error: message,
      response: NextResponse.json({ error: message }, { status: 403 }),
    };
  }
  return {
    ok: true,
    user: auth.user,
    mode: auth.mode,
  };
}

// ============================================================================
// SLUG, TEXT, URL & INPUT VALIDATION
// ============================================================================

/**
 * Strips null bytes and control characters, collapses excess whitespace, and bounds length.
 */
export function sanitizeText(value: unknown, maxLength = 250): string {
  if (typeof value !== "string") return "";
  return value
    .replace(CONTROL_CHARS_RE, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
}

/**
 * Preserves newlines for longer descriptions while stripping unsafe control characters.
 */
export function sanitizeMultilineText(value: unknown, maxLength = 1000): string {
  if (typeof value !== "string") return "";
  return value
    .replace(CONTROL_CHARS_RE, "")
    .replace(/\r\n/g, "\n")
    .trim()
    .slice(0, maxLength);
}

/**
 * Generates a URL-safe lowercase slug (handles µ/μ micro sign cleanly).
 */
export function toSafeSlug(value: string, maxLength = 80): string {
  const normalized = value
    .replace(/[µμ]/g, "u")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, maxLength)
    .replace(/-+$/g, "");
  return normalized;
}

export function isValidSlug(value: string): boolean {
  return value.length >= 1 && value.length <= 80 && VALID_SLUG_RE.test(value);
}

export function isValidIdentifier(value: unknown): value is string {
  return typeof value === "string" && VALID_ID_RE.test(value.trim());
}

/**
 * Validates image URLs against safe relative paths, HTTPS URLs, or raster image data URLs.
 * Rejects javascript:, file:, protocol-relative //, and SVG/HTML data URLs.
 */
export function isSafeImageUrl(value: unknown): value is string {
  if (typeof value !== "string") return false;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 15_000_000) return false;

  if (trimmed.startsWith("/")) {
    if (trimmed.startsWith("//") || trimmed.includes("\\") || trimmed.includes("..")) {
      return false;
    }
    return !CONTROL_CHARS_RE.test(trimmed);
  }

  if (/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) {
    return true;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "https:") return true;
    if (
      parsed.protocol === "http:" &&
      (parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1")
    ) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Validates login email and password payload.
 */
export function validateLoginInput(
  input: unknown
): ValidationResult<{ email: string; password: string }> {
  if (!isPlainObject(input)) {
    return { ok: false, error: "Payload login tidak valid." };
  }
  if (typeof input.email !== "string") {
    return {
      ok: false,
      error: "Format email tidak valid.",
      fieldErrors: { email: "Format email tidak valid." },
    };
  }

  const trimmedEmail = input.email.trim();
  if (
    !trimmedEmail ||
    trimmedEmail.length > 254 ||
    UNSAFE_EMAIL_CHARS_RE.test(trimmedEmail) ||
    trimmedEmail.includes("--") ||
    trimmedEmail.includes("/*") ||
    trimmedEmail.includes("*/") ||
    !VALID_EMAIL_RE.test(trimmedEmail)
  ) {
    return {
      ok: false,
      error: "Format email tidak valid.",
      fieldErrors: { email: "Format email tidak valid." },
    };
  }

  const email = trimmedEmail.toLowerCase();
  const password = typeof input.password === "string" ? input.password : "";

  if (!password || password.length < 6 || password.length > 128) {
    return {
      ok: false,
      error: "Kata sandi harus terdiri dari 6–128 karakter.",
      fieldErrors: { password: "Kata sandi harus terdiri dari 6–128 karakter." },
    };
  }

  return { ok: true, data: { email, password } };
}

/**
 * Validates brand creation or update payloads.
 */
export function validateBrandInput(
  input: unknown,
  options: { partial: true }
): ValidationResult<UpdateBrandInput>;
export function validateBrandInput(
  input: unknown,
  options?: { partial?: false }
): ValidationResult<CreateBrandInput>;
export function validateBrandInput(
  input: unknown,
  options?: { partial?: boolean }
): ValidationResult<CreateBrandInput | UpdateBrandInput> {
  if (!isPlainObject(input)) {
    return { ok: false, error: "Data merek tidak valid." };
  }

  const partial = options?.partial === true;
  const fieldErrors: Record<string, string> = {};

  let name: string | undefined;
  if (input.name !== undefined) {
    name = sanitizeText(input.name, 80);
    if (!name) {
      fieldErrors.name = "Nama merek wajib diisi.";
    }
  } else if (!partial) {
    fieldErrors.name = "Nama merek wajib diisi.";
  }

  let slug: string | undefined;
  if (input.slug !== undefined) {
    const rawSlug = sanitizeText(input.slug, 80);
    if (rawSlug) {
      const normalizedSlug = toSafeSlug(rawSlug, 80);
      if (!isValidSlug(normalizedSlug)) {
        fieldErrors.slug = "Slug hanya boleh berisi huruf kecil, angka, dan tanda hubung.";
      } else {
        slug = normalizedSlug;
      }
    }
  } else if (!partial && name) {
    const generated = toSafeSlug(name, 80);
    if (!isValidSlug(generated)) {
      fieldErrors.name = "Nama merek tidak dapat dibuat menjadi slug yang valid.";
    } else {
      slug = generated;
    }
  }

  let description: string | undefined;
  if (input.description !== undefined) {
    description = sanitizeMultilineText(input.description, 500);
  } else if (!partial) {
    description = "";
  }

  if (Object.keys(fieldErrors).length > 0) {
    const firstError = Object.values(fieldErrors)[0];
    return { ok: false, error: firstError, fieldErrors };
  }

  if (partial) {
    const out: UpdateBrandInput = {};
    if (name !== undefined) out.name = name;
    if (slug !== undefined) out.slug = slug;
    if (description !== undefined) out.description = description;
    if (Object.keys(out).length === 0) {
      return { ok: false, error: "Tidak ada perubahan data merek." };
    }
    return { ok: true, data: out };
  }

  return {
    ok: true,
    data: {
      name: name!,
      slug,
      description: description ?? "",
    },
  };
}

function validateExif(raw: unknown): GalleryExif {
  const obj = isPlainObject(raw) ? raw : {};
  return {
    focal: sanitizeText(obj.focal, 40) || "35mm",
    aperture: sanitizeText(obj.aperture, 40) || "f/2.8",
    shutter: sanitizeText(obj.shutter, 40) || "1/250s",
    iso: sanitizeText(obj.iso, 40) || "ISO 100",
  };
}

function validateGalleryItems(
  raw: unknown
): ValidationResult<GalleryItemInput[]> {
  if (!Array.isArray(raw)) {
    return { ok: false, error: "Daftar galeri harus berupa array." };
  }
  if (raw.length > 20) {
    return { ok: false, error: "Maksimal 20 foto per model." };
  }

  const items: GalleryItemInput[] = [];
  for (let i = 0; i < raw.length; i++) {
    const entry = raw[i];
    if (!isPlainObject(entry)) {
      return { ok: false, error: `Item galeri #${i + 1} tidak valid.` };
    }
    if (!isSafeImageUrl(entry.image_url)) {
      return {
        ok: false,
        error: `URL gambar galeri #${i + 1} tidak diizinkan.`,
      };
    }
    const title = sanitizeText(entry.title, 160) || `Hasil Foto ${i + 1}`;
    const description = sanitizeMultilineText(entry.description, 500);
    const categoryTag = sanitizeText(entry.category_tag, 60);
    items.push({
      image_url: entry.image_url.trim(),
      title,
      description,
      exif: validateExif(entry.exif),
      ...(categoryTag ? { category_tag: categoryTag } : {}),
    });
  }

  return { ok: true, data: items };
}

/**
 * Validates an optional Instagram post/profile URL (https://instagram.com or https://www.instagram.com only).
 * Empty strings normalize to null.
 */
export function validateInstagramUrl(
  value: unknown
): ValidationResult<string | null> {
  if (value === undefined || value === null) {
    return { ok: true, data: null };
  }
  if (typeof value !== "string") {
    return { ok: false, error: "Link Instagram harus berupa teks URL." };
  }
  const cleaned = value.replace(CONTROL_CHARS_RE, "").trim();
  if (!cleaned) {
    return { ok: true, data: null };
  }
  if (cleaned.length > 500) {
    return { ok: false, error: "Link Instagram maksimal 500 karakter." };
  }

  let parsed: URL;
  try {
    parsed = new URL(cleaned);
  } catch {
    return {
      ok: false,
      error: "Link Instagram tidak valid. Gunakan URL https://instagram.com/...",
    };
  }

  if (parsed.protocol !== "https:") {
    return {
      ok: false,
      error: "Link Instagram wajib menggunakan protokol https://.",
    };
  }

  if (parsed.username || parsed.password) {
    return {
      ok: false,
      error: "Link Instagram tidak boleh berisi kredensial.",
    };
  }

  const hostname = parsed.hostname.toLowerCase();
  if (hostname !== "instagram.com" && hostname !== "www.instagram.com") {
    return {
      ok: false,
      error: "Link Instagram harus mengarah ke domain instagram.com.",
    };
  }

  return { ok: true, data: parsed.toString() };
}

function validateDefectNotes(
  raw: unknown
): ValidationResult<DefectNoteInput[]> {
  if (!Array.isArray(raw)) {
    return { ok: false, error: "Catatan minus harus berupa daftar." };
  }
  if (raw.length > MAX_DEFECT_NOTES_PER_MODEL) {
    return {
      ok: false,
      error: `Maksimal ${MAX_DEFECT_NOTES_PER_MODEL} catatan minus per model.`,
    };
  }

  const notes: DefectNoteInput[] = [];
  for (let i = 0; i < raw.length; i++) {
    const entry = raw[i];
    if (!isPlainObject(entry)) {
      return { ok: false, error: `Catatan minus #${i + 1} tidak valid.` };
    }

    const description = sanitizeMultilineText(entry.description, 500);
    if (!description) {
      return {
        ok: false,
        error: `Deskripsi catatan minus #${i + 1} wajib diisi.`,
      };
    }

    let id: string | undefined;
    if (entry.id !== undefined && entry.id !== null) {
      const cleanId = sanitizeText(entry.id, 100);
      if (cleanId) {
        if (!isValidIdentifier(cleanId)) {
          return {
            ok: false,
            error: `ID catatan minus #${i + 1} tidak valid.`,
          };
        }
        id = cleanId;
      }
    }

    let imageUrl: string | undefined;
    if (entry.image_url !== undefined && entry.image_url !== null) {
      if (typeof entry.image_url !== "string") {
        return {
          ok: false,
          error: `URL foto catatan minus #${i + 1} tidak valid.`,
        };
      }
      const trimmedUrl = entry.image_url.trim();
      if (trimmedUrl) {
        if (!isSafeImageUrl(trimmedUrl)) {
          return {
            ok: false,
            error: `URL foto catatan minus #${i + 1} tidak diizinkan.`,
          };
        }
        imageUrl = trimmedUrl;
      }
    }

    notes.push({
      ...(id ? { id } : {}),
      ...(imageUrl ? { image_url: imageUrl } : {}),
      description,
    });
  }

  return { ok: true, data: notes };
}

export interface PriceFilterParams {
  sort: PriceSortOption;
  min_price?: number;
  max_price?: number;
}

function readSearchParam(
  searchParams:
    | URLSearchParams
    | { get(name: string): string | null }
    | Record<string, string | string[] | undefined>,
  key: string
): string | undefined {
  if (typeof (searchParams as { get?: unknown }).get === "function") {
    const val = (searchParams as { get(name: string): string | null }).get(key);
    return val === null ? undefined : val;
  }
  const raw = (searchParams as Record<string, string | string[] | undefined>)[key];
  if (Array.isArray(raw)) return raw[0];
  return typeof raw === "string" ? raw : undefined;
}

function parseNonNegativePrice(raw: string | undefined): number | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (!trimmed || !/^\d+(?:\.\d+)?$/.test(trimmed)) return undefined;
  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed) || parsed < 0 || parsed > MAX_MODEL_PRICE_IDR) {
    return undefined;
  }
  return Math.floor(parsed);
}

/**
 * Safely parses price sort and min/max range query parameters.
 */
export function parsePriceFilterParams(
  searchParams:
    | URLSearchParams
    | { get(name: string): string | null }
    | Record<string, string | string[] | undefined>
): PriceFilterParams {
  const rawSort = readSearchParam(searchParams, "sort")?.trim();
  const sort: PriceSortOption =
    rawSort === "price_asc" || rawSort === "price_desc" ? rawSort : "default";

  const min_price = parseNonNegativePrice(
    readSearchParam(searchParams, "min_price")
  );
  const max_price = parseNonNegativePrice(
    readSearchParam(searchParams, "max_price")
  );

  return {
    sort,
    ...(min_price !== undefined ? { min_price } : {}),
    ...(max_price !== undefined ? { max_price } : {}),
  };
}

const PRODUCT_IMAGE_ANGLES = ["front", "back", "top", "bottom", "included"] as const;
const PRODUCT_IMAGE_ANGLE_SET = new Set<string>(PRODUCT_IMAGE_ANGLES);

function validateProductImages(
  raw: unknown
): ValidationResult<ProductImages> {
  if (!isPlainObject(raw)) {
    return { ok: false, error: "Foto produk kamera harus berupa objek." };
  }

  for (const key of Object.keys(raw)) {
    if (!PRODUCT_IMAGE_ANGLE_SET.has(key)) {
      return {
        ok: false,
        error: `Sudut foto produk "${sanitizeText(key, 40)}" tidak valid. Gunakan front, back, top, bottom, atau included.`,
      };
    }
  }

  const out: ProductImages = {};
  for (const angle of PRODUCT_IMAGE_ANGLES) {
    const val = raw[angle];
    if (val === undefined || val === null) continue;
    if (typeof val !== "string") {
      return {
        ok: false,
        error: `URL foto sudut ${angle} harus berupa teks.`,
      };
    }
    const trimmed = val.trim();
    if (!trimmed) continue;
    if (!isSafeImageUrl(trimmed)) {
      return {
        ok: false,
        error: `URL foto sudut ${angle} tidak diizinkan.`,
      };
    }
    out[angle] = trimmed;
  }

  return { ok: true, data: out };
}

/**
 * Validates camera model creation or update payloads.
 */
export function validateModelInput(
  input: unknown,
  options: { partial: true }
): ValidationResult<UpdateModelInput>;
export function validateModelInput(
  input: unknown,
  options?: { partial?: false }
): ValidationResult<CreateModelInput>;
export function validateModelInput(
  input: unknown,
  options?: { partial?: boolean }
): ValidationResult<CreateModelInput | UpdateModelInput> {
  if (!isPlainObject(input)) {
    return { ok: false, error: "Data model kamera tidak valid." };
  }

  const partial = options?.partial === true;
  const fieldErrors: Record<string, string> = {};

  let brand_id: string | undefined;
  if (input.brand_id !== undefined) {
    const cleanId = sanitizeText(input.brand_id, 100);
    if (!isValidIdentifier(cleanId)) {
      fieldErrors.brand_id = "Merek kamera tidak valid.";
    } else {
      brand_id = cleanId;
    }
  } else if (!partial) {
    fieldErrors.brand_id = "Merek kamera wajib dipilih.";
  }

  let name: string | undefined;
  if (input.name !== undefined) {
    name = sanitizeText(input.name, 120);
    if (!name) {
      fieldErrors.name = "Nama model kamera wajib diisi.";
    }
  } else if (!partial) {
    fieldErrors.name = "Nama model kamera wajib diisi.";
  }

  let slug: string | undefined;
  if (input.slug !== undefined) {
    const rawSlug = sanitizeText(input.slug, 100);
    if (rawSlug) {
      const normalizedSlug = toSafeSlug(rawSlug, 100);
      if (!isValidSlug(normalizedSlug)) {
        fieldErrors.slug = "Slug model tidak valid.";
      } else {
        slug = normalizedSlug;
      }
    }
  } else if (!partial && name) {
    const generated = toSafeSlug(name, 100);
    if (!isValidSlug(generated)) {
      fieldErrors.name = "Nama model tidak dapat dibuat menjadi slug yang valid.";
    } else {
      slug = generated;
    }
  }

  let summary: string | undefined;
  if (input.summary !== undefined) {
    summary = sanitizeMultilineText(input.summary, 1000);
  } else if (!partial) {
    summary = "";
  }

  let specs: CreateModelInput["specs"] | UpdateModelInput["specs"] | undefined;
  if (input.specs !== undefined) {
    if (!isPlainObject(input.specs)) {
      fieldErrors.specs = "Spesifikasi kamera harus berupa objek.";
    } else {
      const s = input.specs;
      const sensor = s.sensor !== undefined ? sanitizeText(s.sensor, 200) : undefined;
      const processor =
        s.processor !== undefined ? sanitizeText(s.processor, 200) : undefined;
      const lens = s.lens !== undefined ? sanitizeText(s.lens, 200) : undefined;
      const iso = s.iso !== undefined ? sanitizeText(s.iso, 200) : undefined;
      const screen_storage =
        s.screen_storage !== undefined
          ? sanitizeText(s.screen_storage, 200)
          : undefined;
      const year = s.year !== undefined ? sanitizeText(s.year, 40) : undefined;
      const megapixels =
        s.megapixels !== undefined ? sanitizeText(s.megapixels, 60) : undefined;
      const highlight_spec =
        s.highlight_spec !== undefined
          ? sanitizeText(s.highlight_spec, 200)
          : undefined;

      if (!partial) {
        specs = {
          sensor: sensor ?? "",
          ...(processor ? { processor } : {}),
          lens: lens ?? "",
          iso: iso ?? "",
          screen_storage: screen_storage ?? "",
          year: year ?? "",
          ...(megapixels ? { megapixels } : {}),
          highlight_spec: highlight_spec || sensor || lens || "",
        };
      } else {
        specs = {
          ...(sensor !== undefined ? { sensor } : {}),
          ...(processor !== undefined ? { processor } : {}),
          ...(lens !== undefined ? { lens } : {}),
          ...(iso !== undefined ? { iso } : {}),
          ...(screen_storage !== undefined ? { screen_storage } : {}),
          ...(year !== undefined ? { year } : {}),
          ...(megapixels !== undefined ? { megapixels } : {}),
          ...(highlight_spec !== undefined ? { highlight_spec } : {}),
        };
      }
    }
  } else if (!partial) {
    specs = {
      sensor: "",
      lens: "",
      iso: "",
      screen_storage: "",
      year: "",
      highlight_spec: "",
    };
  }

  let included_items: string[] | undefined;
  if (input.included_items !== undefined) {
    if (!Array.isArray(input.included_items)) {
      fieldErrors.included_items = "Kelengkapan unit harus berupa daftar.";
    } else if (input.included_items.length > 30) {
      fieldErrors.included_items = "Maksimal 30 item kelengkapan unit.";
    } else {
      included_items = input.included_items
        .map((item) => sanitizeText(item, 160))
        .filter(Boolean);
    }
  } else if (!partial) {
    included_items = [];
  }

  let is_new: boolean | undefined;
  if (input.is_new !== undefined) {
    if (typeof input.is_new !== "boolean") {
      fieldErrors.is_new = "Status produk baru harus berupa boolean.";
    } else {
      is_new = input.is_new;
    }
  } else if (!partial) {
    is_new = false;
  }

  let price: number | undefined;
  if (input.price !== undefined) {
    if (
      typeof input.price !== "number" ||
      !Number.isInteger(input.price) ||
      input.price < 0 ||
      input.price > MAX_MODEL_PRICE_IDR
    ) {
      fieldErrors.price =
        "Harga harus berupa bilangan bulat antara Rp 0 hingga Rp 500.000.000.";
    } else {
      price = input.price;
    }
  } else if (!partial) {
    price = 0;
  }

  let instagram_url: string | null | undefined;
  if (input.instagram_url !== undefined) {
    const igRes = validateInstagramUrl(input.instagram_url);
    if (!igRes.ok) {
      fieldErrors.instagram_url = igRes.error;
    } else {
      instagram_url = igRes.data;
    }
  } else if (!partial) {
    instagram_url = null;
  }

  let is_sold_out: boolean | undefined;
  if (input.is_sold_out !== undefined) {
    if (typeof input.is_sold_out !== "boolean") {
      fieldErrors.is_sold_out = "Status sold out harus berupa boolean.";
    } else {
      is_sold_out = input.is_sold_out;
    }
  } else if (!partial) {
    is_sold_out = false;
  }

  let is_featured: boolean | undefined;
  if (input.is_featured !== undefined) {
    if (typeof input.is_featured !== "boolean") {
      fieldErrors.is_featured = "Status unit pilihan harus berupa boolean.";
    } else {
      is_featured = input.is_featured;
    }
  } else if (!partial) {
    is_featured = false;
  }

  let defect_notes: DefectNoteInput[] | undefined;
  if (input.defect_notes !== undefined) {
    const defectRes = validateDefectNotes(input.defect_notes);
    if (!defectRes.ok) {
      fieldErrors.defect_notes = defectRes.error;
    } else {
      defect_notes = defectRes.data;
    }
  } else if (!partial) {
    defect_notes = [];
  }

  let product_images: ProductImages | undefined;
  if (input.product_images !== undefined) {
    const prodImgRes = validateProductImages(input.product_images);
    if (!prodImgRes.ok) {
      fieldErrors.product_images = prodImgRes.error;
    } else {
      product_images = prodImgRes.data;
    }
  } else if (!partial) {
    product_images = {};
  }

  let hero_label: string | undefined;
  if (input.hero_label !== undefined) {
    hero_label = sanitizeText(input.hero_label, 80);
  }

  let gallery_items: GalleryItemInput[] | undefined;
  if (input.gallery_items !== undefined) {
    const galleryRes = validateGalleryItems(input.gallery_items);
    if (!galleryRes.ok) {
      fieldErrors.gallery_items = galleryRes.error;
    } else {
      gallery_items = galleryRes.data;
    }
  }

  if (Object.keys(fieldErrors).length > 0) {
    const firstError = Object.values(fieldErrors)[0];
    return { ok: false, error: firstError, fieldErrors };
  }

  if (partial) {
    const out: UpdateModelInput = {};
    if (brand_id !== undefined) out.brand_id = brand_id;
    if (name !== undefined) out.name = name;
    if (slug !== undefined) out.slug = slug;
    if (summary !== undefined) out.summary = summary;
    if (specs !== undefined) out.specs = specs;
    if (included_items !== undefined) out.included_items = included_items;
    if (is_new !== undefined) out.is_new = is_new;
    if (price !== undefined) out.price = price;
    if (instagram_url !== undefined) out.instagram_url = instagram_url;
    if (is_sold_out !== undefined) out.is_sold_out = is_sold_out;
    if (is_featured !== undefined) out.is_featured = is_featured;
    if (defect_notes !== undefined) out.defect_notes = defect_notes;
    if (product_images !== undefined) out.product_images = product_images;
    if (hero_label !== undefined) out.hero_label = hero_label;
    if (gallery_items !== undefined) out.gallery_items = gallery_items;

    if (Object.keys(out).length === 0) {
      return { ok: false, error: "Tidak ada perubahan data model." };
    }
    return { ok: true, data: out };
  }

  return {
    ok: true,
    data: {
      brand_id: brand_id!,
      name: name!,
      slug,
      summary: summary ?? "",
      specs: specs as CreateModelInput["specs"],
      included_items: included_items ?? [],
      is_new: is_new ?? false,
      price: price ?? 0,
      instagram_url: instagram_url ?? null,
      defect_notes: defect_notes ?? [],
      is_sold_out: is_sold_out ?? false,
      is_featured: is_featured ?? false,
      product_images: product_images ?? {},
      ...(hero_label ? { hero_label } : {}),
      ...(gallery_items ? { gallery_items } : {}),
    },
  };
}

// ============================================================================
// FILE UPLOAD SANITIZATION & VALIDATION
// ============================================================================

/**
 * Strips path traversal segments and unsafe characters from uploaded filenames.
 */
export function sanitizeFilename(
  filename: string,
  mimeType?: AllowedImageMimeType
): string {
  const basename = filename.split(/[/\\]/).pop() ?? "image";
  const withoutTraversal = basename.replace(/\.\.+/g, ".").replace(/^\.+/, "");
  const dotIdx = withoutTraversal.lastIndexOf(".");
  const rawStem =
    dotIdx > 0 ? withoutTraversal.slice(0, dotIdx) : withoutTraversal;
  const rawExt = dotIdx > 0 ? withoutTraversal.slice(dotIdx).toLowerCase() : "";

  const safeStem =
    rawStem
      .replace(/[^a-zA-Z0-9_-]+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "camera-photo";

  const allowedExts = new Set([".jpg", ".jpeg", ".png", ".webp"]);
  const safeExt = mimeType
    ? MIME_TO_EXT[mimeType]
    : allowedExts.has(rawExt)
      ? rawExt
      : ".jpg";

  return `${safeStem}${safeExt}`;
}

function matchesImageMagicBytes(
  bytes: Uint8Array,
  mimeType: AllowedImageMimeType
): boolean {
  if (bytes.length < 12) return false;
  if (mimeType === "image/jpeg") {
    return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }
  if (mimeType === "image/png") {
    return (
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47 &&
      bytes[4] === 0x0d &&
      bytes[5] === 0x0a &&
      bytes[6] === 0x1a &&
      bytes[7] === 0x0a
    );
  }
  if (mimeType === "image/webp") {
    return (
      bytes[0] === 0x52 &&
      bytes[1] === 0x49 &&
      bytes[2] === 0x46 &&
      bytes[3] === 0x46 &&
      bytes[8] === 0x57 &&
      bytes[9] === 0x45 &&
      bytes[10] === 0x42 &&
      bytes[11] === 0x50
    );
  }
  return false;
}

/**
 * Validates uploaded image MIME type, size (<= 10MB), filename, and optional magic bytes.
 */
export function validateUploadFile(
  file: UploadFileLike,
  bytes?: Uint8Array
): ValidationResult<ValidatedUploadFile> {
  if (!file || typeof file.name !== "string" || typeof file.type !== "string") {
    return { ok: false, error: "File upload tidak valid." };
  }

  const mimeType = file.type.trim().toLowerCase() as AllowedImageMimeType;
  if (!ALLOWED_IMAGE_MIME_TYPES.includes(mimeType)) {
    return {
      ok: false,
      error: "Format gambar harus JPG, PNG, atau WebP.",
    };
  }

  if (typeof file.size !== "number" || file.size <= 0) {
    return { ok: false, error: "File gambar kosong." };
  }

  if (file.size > MAX_UPLOAD_SIZE_BYTES) {
    return {
      ok: false,
      error: "Ukuran gambar maksimal 10 MB per file.",
    };
  }

  if (bytes && !matchesImageMagicBytes(bytes, mimeType)) {
    return {
      ok: false,
      error: "Isi file tidak sesuai dengan format gambar yang dinyatakan.",
    };
  }

  const safeFilename = sanitizeFilename(file.name, mimeType);
  return {
    ok: true,
    data: {
      originalName: sanitizeText(file.name, 120),
      safeFilename,
      mimeType,
      size: file.size,
    },
  };
}
