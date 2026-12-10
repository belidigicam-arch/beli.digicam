import Link from "next/link";
import { SpecimenFrame } from "./SpecimenFrame";
import { formatRupiah } from "./format";
import type { CameraModel } from "@/types/catalog";

interface ModelCardProps {
  model: CameraModel;
  brandSlug?: string;
  brandName?: string;
  showNewBadge?: boolean;
  showMetaCounts?: boolean;
  tone?: "dark" | "light";
  className?: string;
}

export function ModelCard({
  model,
  brandSlug,
  brandName,
  showNewBadge = false,
  showMetaCounts = true,
  tone = "light",
  className = "",
}: ModelCardProps) {
  const resolvedBrandSlug = brandSlug || model.brand_slug || "canon";
  const resolvedBrandName = brandName || model.brand_name || "";
  const fullDisplayName =
    resolvedBrandName &&
    !model.name.toLowerCase().startsWith(resolvedBrandName.toLowerCase())
      ? `${resolvedBrandName} ${model.name}`
      : model.name;
  const href = `/brands/${resolvedBrandSlug}/${model.slug}`;
  const itemCount = model.included_items?.length ?? 0;
  const galleryCount = model.gallery_count ?? 0;
  const specLine =
    model.specs.highlight_spec ||
    [model.specs.megapixels, model.specs.sensor, model.specs.year]
      .filter(Boolean)
      .join(" · ");
  const isSoldOut = Boolean(model.is_sold_out);
  const isDark = tone === "dark";

  const primaryProductImage =
    model.product_images?.front ||
    model.product_images?.top ||
    model.product_images?.back ||
    model.product_images?.bottom;

  return (
    <Link
      href={href}
      className={`group flex flex-col rounded-[16px] p-3.5 transition-all duration-200 hover:-translate-y-0.5 ${
        isDark
          ? "glass-dark hover:border-white/25"
          : "glass-light hover:border-white"
      } ${className}`}
    >
      <div className={isSoldOut ? "opacity-75" : ""}>
        <SpecimenFrame
          src={primaryProductImage}
          alt={fullDisplayName}
          label={fullDisplayName.toUpperCase()}
          sublabel={model.hero_label}
          variant="camera"
          tone={tone}
          aspectClassName="aspect-[4/3]"
        />
      </div>

      <div className="mt-3.5 flex flex-1 flex-col justify-between px-0.5 pb-0.5">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span
              className={`text-[12px] font-medium ${
                isDark ? "text-[var(--mist)]" : "text-[var(--charcoal)]"
              }`}
            >
              {resolvedBrandName}
            </span>
            {isSoldOut ? (
              <span
                className={`font-mono text-[11px] font-medium uppercase tracking-[0.04em] ${
                  isDark
                    ? "text-[var(--danger-dark)]"
                    : "text-[var(--danger-light)]"
                }`}
              >
                Sold Out
              </span>
            ) : (
              showNewBadge &&
              model.is_new && (
                <span
                  className={`inline-flex items-center gap-1.5 text-[11px] font-medium ${
                    isDark
                      ? "text-[var(--highlight)]"
                      : "text-[var(--obsidian)]"
                  }`}
                >
                  <span
                    className="h-[5px] w-[5px] rounded-full bg-[var(--accent-red)]"
                    aria-hidden="true"
                  />
                  <span>Baru</span>
                </span>
              )
            )}
          </div>

          <h3
            className={`mt-1 text-[17px] font-semibold tracking-[-0.01em] ${
              isDark ? "text-[var(--highlight)]" : "text-[var(--obsidian)]"
            }`}
          >
            {fullDisplayName}
          </h3>

          <p
            className={`mt-1 font-mono text-[13px] font-semibold ${
              isSoldOut
                ? isDark
                  ? "text-[var(--mist)]/70 line-through"
                  : "text-[var(--charcoal)] line-through"
                : isDark
                ? "text-metal"
                : "text-[var(--obsidian)]"
            }`}
          >
            {formatRupiah(model.price)}
          </p>

          <p
            className={`mt-1 line-clamp-1 font-mono text-[11px] ${
              isDark ? "text-[var(--mist)]" : "text-[var(--charcoal)]"
            }`}
          >
            {specLine}
          </p>
        </div>

        {showMetaCounts && (
          <p
            className={`mt-2.5 text-[12px] ${
              isDark ? "text-[var(--mist)]/80" : "text-[var(--charcoal)]"
            }`}
          >
            {itemCount} item kelengkapan · {galleryCount} hasil foto
          </p>
        )}
      </div>
    </Link>
  );
}
