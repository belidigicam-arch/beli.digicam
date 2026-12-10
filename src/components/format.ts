export function formatRupiah(price?: number | null): string {
  const safePrice =
    typeof price === "number" && Number.isFinite(price) && price >= 0
      ? Math.round(price)
      : 0;
  return `Rp ${new Intl.NumberFormat("id-ID").format(safePrice)}`;
}

export function getSafeInstagramHref(url?: string | null): string | null {
  if (!url || typeof url !== "string") return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.toLowerCase();
    if (
      parsed.protocol === "https:" &&
      (host === "instagram.com" || host === "www.instagram.com")
    ) {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}
