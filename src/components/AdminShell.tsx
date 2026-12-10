"use client";

import { useState, FormEvent } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronDown,
  ChevronRight,
  Folder,
  Search,
  LogOut,
  LayoutDashboard,
  Tags,
  ExternalLink,
} from "lucide-react";
import { NameplateLogo } from "./NameplateLogo";
import type { Brand, CameraModel } from "@/types/catalog";

interface AdminShellProps {
  brands: Brand[];
  models: CameraModel[];
  userEmail?: string;
  activeModelId?: string;
  variant?: "dashboard" | "subpage";
  children: React.ReactNode;
}

export function AdminShell({
  brands,
  models,
  userEmail = "admin@belidigicam.id",
  activeModelId,
  variant = "dashboard",
  children,
}: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);

  const initialExpandedBrandId = (() => {
    if (activeModelId) {
      const m = models.find((item) => item.id === activeModelId);
      if (m) return m.brand_id;
    }
    return brands[0]?.id ?? null;
  })();

  const [expandedBrandIds, setExpandedBrandIds] = useState<
    Record<string, boolean>
  >(() => (initialExpandedBrandId ? { [initialExpandedBrandId]: true } : {}));

  function toggleBrand(brandId: string) {
    setExpandedBrandIds((prev) => ({
      ...prev,
      [brandId]: !prev[brandId],
    }));
  }

  function handleSearch(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const q = searchQuery.trim();
    router.push(q ? `/search?q=${encodeURIComponent(q)}` : "/search");
  }

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });
      router.push("/login");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#DCE0E3]">
      {/* Top Admin Header (Obsidian) */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[var(--obsidian)]">
        <div className="flex items-center justify-between gap-4 px-5 py-3.5 sm:px-6">
          <NameplateLogo href="/" />

          {variant === "subpage" ? (
            <div className="flex items-center gap-2.5">
              <Link
                href="/admin"
                className="btn-ghost inline-flex h-10 items-center rounded-full px-5 text-[13px] font-medium"
              >
                Kembali ke Dashboard
              </Link>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <form
                onSubmit={handleSearch}
                role="search"
                className="relative hidden w-[260px] md:block lg:w-[300px]"
              >
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--mist)]"
                  strokeWidth={1.6}
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari model kamera (mis. IXUS 70)..."
                  aria-label="Cari model kamera"
                  className="h-10 w-full rounded-full border border-white/15 bg-white/[0.06] pl-10 pr-4 text-[13px] text-[var(--highlight)] placeholder:text-[#CED3D6]/75 focus:border-[var(--mist)] focus:outline-none"
                />
              </form>

              <span className="hidden font-mono text-[12px] text-[var(--mist)] sm:inline">
                {userEmail}
              </span>

              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="btn-ghost inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-[13px] font-medium disabled:opacity-60"
              >
                <LogOut className="h-3.5 w-3.5" strokeWidth={1.6} />
                <span>{loggingOut ? "Keluar..." : "Keluar"}</span>
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Body: Obsidian Sidebar Folder Tree + Morning Mist Workspace */}
      <div className="flex flex-1 flex-col lg:flex-row">
        <aside className="w-full shrink-0 border-b border-white/10 bg-[var(--obsidian)] px-4 py-5 text-[var(--mist)] lg:w-[256px] lg:border-b-0 lg:border-r">
          <div className="mb-3 flex items-center justify-between px-2">
            <span className="font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--mist)]">
              HIERARKI KATALOG
            </span>
            <span className="font-mono text-[11px] text-[var(--mist)]/80">
              {brands.length} / {models.length}
            </span>
          </div>

          <div className="space-y-1">
            {brands.map((brand) => {
              const brandModels = models.filter((m) => m.brand_id === brand.id);
              const isExpanded = Boolean(expandedBrandIds[brand.id]);

              return (
                <div key={brand.id}>
                  <button
                    type="button"
                    onClick={() => toggleBrand(brand.id)}
                    className={`flex w-full items-center justify-between rounded-[10px] px-2.5 py-2 text-left text-[13px] transition-colors ${
                      isExpanded
                        ? "border border-white/15 bg-white/[0.07] font-semibold text-[var(--highlight)]"
                        : "font-medium text-[var(--mist)] hover:bg-white/[0.04] hover:text-[var(--highlight)]"
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      {isExpanded ? (
                        <ChevronDown className="h-3.5 w-3.5 text-[var(--mist)]" />
                      ) : (
                        <ChevronRight className="h-3.5 w-3.5 text-[var(--mist)]" />
                      )}
                      <Folder
                        className="h-3.5 w-3.5 text-[var(--mist)]"
                        strokeWidth={1.6}
                      />
                      <span>{brand.name}</span>
                    </span>
                    <span className="font-mono text-[11px] text-[var(--mist)]/80">
                      {brandModels.length}
                    </span>
                  </button>

                  {isExpanded && (
                    <div className="mt-1 space-y-0.5 pl-4">
                      {brandModels.length === 0 ? (
                        <p className="px-3 py-1.5 text-[12px] text-[var(--mist)]/70">
                          Belum ada model
                        </p>
                      ) : (
                        brandModels.map((model) => {
                          const isActive = activeModelId === model.id;
                          return (
                            <Link
                              key={model.id}
                              href={`/admin/models/${model.id}/edit`}
                              className={`flex items-center gap-2 rounded-[10px] px-3 py-1.5 text-[13px] transition-colors ${
                                isActive
                                  ? "bg-white/[0.12] font-semibold text-[var(--highlight)]"
                                  : "text-[var(--mist)] hover:bg-white/[0.05] hover:text-[var(--highlight)]"
                              }`}
                            >
                              {isActive && (
                                <span
                                  className="h-[5px] w-[5px] shrink-0 rounded-full bg-[var(--accent-red)]"
                                  aria-hidden="true"
                                />
                              )}
                              <span className="truncate">{model.name}</span>
                            </Link>
                          );
                        })
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-6 space-y-1 border-t border-white/10 pt-4">
            <Link
              href="/admin"
              className={`flex items-center gap-2 rounded-[10px] px-2.5 py-2 text-[13px] transition-colors ${
                pathname === "/admin"
                  ? "bg-white/[0.1] font-semibold text-[var(--highlight)]"
                  : "text-[var(--mist)] hover:bg-white/[0.05] hover:text-[var(--highlight)]"
              }`}
            >
              <LayoutDashboard className="h-3.5 w-3.5" strokeWidth={1.6} />
              <span>Dashboard Katalog</span>
            </Link>
            <Link
              href="/admin/brands"
              className={`flex items-center gap-2 rounded-[10px] px-2.5 py-2 text-[13px] transition-colors ${
                pathname.startsWith("/admin/brands")
                  ? "bg-white/[0.1] font-semibold text-[var(--highlight)]"
                  : "text-[var(--mist)] hover:bg-white/[0.05] hover:text-[var(--highlight)]"
              }`}
            >
              <Tags className="h-3.5 w-3.5" strokeWidth={1.6} />
              <span>Kelola Brand</span>
            </Link>
            <Link
              href="/"
              className="flex items-center gap-2 rounded-[10px] px-2.5 py-2 text-[13px] text-[var(--mist)] transition-colors hover:bg-white/[0.05] hover:text-[var(--highlight)]"
            >
              <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.6} />
              <span>Katalog Publik</span>
            </Link>
          </div>
        </aside>

        {/* Main Content on Morning Mist */}
        <main className="band-mist flex-1 px-5 py-7 text-[var(--obsidian)] sm:px-8 lg:px-10">
          {children}
        </main>
      </div>
    </div>
  );
}
