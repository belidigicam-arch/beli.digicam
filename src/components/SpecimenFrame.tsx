"use client";

import { useEffect, useState } from "react";
import { Camera, ImageIcon } from "lucide-react";

interface SpecimenFrameProps {
  src?: string | null;
  alt: string;
  label: string;
  sublabel?: string;
  variant?: "camera" | "photo";
  fit?: "contain" | "cover";
  tone?: "dark" | "light";
  aspectClassName?: string;
  className?: string;
}

export function SpecimenFrame({
  src,
  alt,
  label,
  sublabel,
  variant = "camera",
  fit,
  tone = "light",
  aspectClassName = "aspect-[4/3]",
  className = "",
}: SpecimenFrameProps) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [src]);

  const resolvedFit = fit ?? (variant === "camera" ? "contain" : "cover");
  const isDark = tone === "dark";

  const hasValidSrc =
    Boolean(src) &&
    !imgError &&
    (src!.startsWith("http") ||
      src!.startsWith("/") ||
      src!.startsWith("data:image/"));

  if (hasValidSrc) {
    return (
      <div
        className={`relative overflow-hidden rounded-[12px] ${
          isDark
            ? "border border-white/10 bg-[var(--obsidian)]"
            : variant === "camera"
            ? "border border-[#151618]/10 bg-gradient-to-b from-[#F2F4F5] to-[#DCE0E3]"
            : "border border-[#151618]/10 bg-[#E6E9EC]"
        } ${aspectClassName} ${className}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src!}
          alt={alt}
          onError={() => setImgError(true)}
          className={`h-full w-full transition-transform duration-300 group-hover:scale-[1.02] ${
            resolvedFit === "contain" ? "object-contain p-3" : "object-cover"
          }`}
        />
      </div>
    );
  }

  return (
    <div
      className={`relative flex flex-col items-center justify-center overflow-hidden rounded-[12px] px-4 text-center ${
        isDark
          ? "border border-white/10 bg-[var(--obsidian)]"
          : "border border-[#151618]/10 bg-[#E4E7EA]"
      } ${aspectClassName} ${className}`}
      role="img"
      aria-label={alt}
    >
      {variant === "camera" ? (
        <Camera
          className={`mb-2.5 h-5 w-5 ${
            isDark ? "text-[var(--mist)]" : "text-[var(--charcoal)]"
          }`}
          strokeWidth={1.5}
          aria-hidden="true"
        />
      ) : (
        <ImageIcon
          className={`mb-2.5 h-5 w-5 ${
            isDark ? "text-[var(--mist)]" : "text-[var(--charcoal)]"
          }`}
          strokeWidth={1.5}
          aria-hidden="true"
        />
      )}
      <span
        className={`font-mono text-[11px] font-medium uppercase tracking-[0.06em] ${
          isDark ? "text-[var(--mist)]" : "text-[var(--charcoal)]"
        }`}
      >
        {label}
      </span>
      {sublabel && (
        <span
          className={`mt-1 font-mono text-[10px] uppercase tracking-[0.04em] ${
            isDark ? "text-[var(--concrete)]" : "text-[var(--charcoal)]"
          }`}
        >
          {sublabel}
        </span>
      )}
    </div>
  );
}
