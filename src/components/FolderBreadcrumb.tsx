import Link from "next/link";
import { ChevronRight, Folder } from "lucide-react";

export interface BreadcrumbSegment {
  label: string;
  href?: string;
  active?: boolean;
}

interface FolderBreadcrumbProps {
  segments: BreadcrumbSegment[];
  tone?: "dark" | "light";
}

export function FolderBreadcrumb({
  segments,
  tone = "light",
}: FolderBreadcrumbProps) {
  const isDark = tone === "dark";

  return (
    <nav
      aria-label="Breadcrumb katalog"
      className={`inline-flex flex-wrap items-center gap-2 rounded-full px-4 py-2 text-[13px] ${
        isDark
          ? "glass-dark text-[var(--mist)]"
          : "glass-light text-[var(--charcoal)]"
      }`}
    >
      <Folder
        className={`h-3.5 w-3.5 ${
          isDark ? "text-[var(--mist)]" : "text-[var(--charcoal)]"
        }`}
        strokeWidth={1.6}
      />
      {segments.map((seg, index) => {
        const isLast = index === segments.length - 1;
        const isActive = seg.active ?? isLast;

        return (
          <span
            key={`${seg.label}-${index}`}
            className="inline-flex items-center gap-2"
          >
            {index > 0 && (
              <ChevronRight
                className={`h-3.5 w-3.5 ${
                  isDark ? "text-[var(--concrete)]" : "text-[var(--charcoal)]"
                }`}
                strokeWidth={1.6}
                aria-hidden="true"
              />
            )}
            {seg.href && !isActive ? (
              <Link
                href={seg.href}
                className={`transition-colors ${
                  isDark
                    ? "hover:text-[var(--highlight)]"
                    : "hover:text-[var(--obsidian)]"
                }`}
              >
                {seg.label}
              </Link>
            ) : (
              <span
                className={`inline-flex items-center gap-1.5 ${
                  isActive
                    ? isDark
                      ? "font-semibold text-[var(--highlight)]"
                      : "font-semibold text-[var(--obsidian)]"
                    : isDark
                    ? "text-[var(--mist)]"
                    : "text-[var(--charcoal)]"
                }`}
              >
                {isActive && (
                  <span
                    className="inline-block h-[5px] w-[5px] rounded-full bg-[var(--accent-red)]"
                    aria-hidden="true"
                  />
                )}
                {seg.label}
              </span>
            )}
          </span>
        );
      })}
    </nav>
  );
}
