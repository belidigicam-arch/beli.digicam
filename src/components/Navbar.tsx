"use client";

import { useEffect, useState, FormEvent } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Search, LogOut, LayoutDashboard } from "lucide-react";
import { NameplateLogo } from "./NameplateLogo";
import type { SessionUser } from "@/types/catalog";

interface NavbarProps {
  initialUser?: SessionUser | null;
  initialQuery?: string;
}

export function Navbar({ initialUser, initialQuery = "" }: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const [user, setUser] = useState<SessionUser | null | undefined>(initialUser);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  useEffect(() => {
    if (initialUser !== undefined) {
      setUser(initialUser);
      return;
    }
    let active = true;
    fetch("/api/auth/me", { credentials: "include" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active) return;
        setUser(data?.user ?? null);
      })
      .catch(() => {
        if (active) setUser(null);
      });
    return () => {
      active = false;
    };
  }, [initialUser, pathname]);

  const isGallery = pathname.startsWith("/gallery");
  const isContact = pathname.startsWith("/contact");
  const isCatalog =
    pathname === "/" ||
    pathname.startsWith("/brands") ||
    pathname.startsWith("/search");

  function handleSearchSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      router.push("/search");
      return;
    }
    router.push(`/search?q=${encodeURIComponent(trimmed)}`);
  }

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });
      setUser(null);
      router.refresh();
      if (pathname.startsWith("/admin")) {
        router.push("/");
      }
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <header className="glass-nav sticky top-0 z-40">
      <div className="mx-auto max-w-[1200px] px-5 py-3.5 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          {/* Left: Logo + Nav Links */}
          <div className="flex items-center gap-6 lg:gap-8">
            <NameplateLogo />

            <nav
              aria-label="Navigasi utama"
              className="hidden items-center gap-6 md:flex"
            >
              <Link
                href="/"
                className={`inline-flex items-center gap-1.5 text-[14px] transition-colors ${
                  isCatalog
                    ? "font-semibold text-[var(--highlight)]"
                    : "font-medium text-[var(--mist)] hover:text-[var(--highlight)]"
                }`}
              >
                {isCatalog && (
                  <span
                    className="h-[5px] w-[5px] rounded-full bg-[var(--accent-red)]"
                    aria-hidden="true"
                  />
                )}
                <span>Katalog</span>
              </Link>

              <Link
                href="/gallery"
                className={`inline-flex items-center gap-1.5 text-[14px] transition-colors ${
                  isGallery
                    ? "font-semibold text-[var(--highlight)]"
                    : "font-medium text-[var(--mist)] hover:text-[var(--highlight)]"
                }`}
              >
                {isGallery && (
                  <span
                    className="h-[5px] w-[5px] rounded-full bg-[var(--accent-red)]"
                    aria-hidden="true"
                  />
                )}
                <span>Galeri</span>
              </Link>

              <Link
                href="/contact"
                className={`inline-flex items-center gap-1.5 text-[14px] transition-colors ${
                  isContact
                    ? "font-semibold text-[var(--highlight)]"
                    : "font-medium text-[var(--mist)] hover:text-[var(--highlight)]"
                }`}
              >
                {isContact && (
                  <span
                    className="h-[5px] w-[5px] rounded-full bg-[var(--accent-red)]"
                    aria-hidden="true"
                  />
                )}
                <span>Kontak</span>
              </Link>
            </nav>
          </div>

          {/* Right: Dark Glass Search + Metallic Auth */}
          <div className="flex items-center gap-3">
            <form
              onSubmit={handleSearchSubmit}
              role="search"
              className="relative hidden w-[260px] md:block lg:w-[300px]"
            >
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--mist)]"
                strokeWidth={1.6}
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari model kamera (mis. IXUS 70)..."
                aria-label="Cari model kamera"
                className="h-10 w-full rounded-full border border-white/15 bg-white/[0.06] pl-10 pr-4 text-[13px] text-[var(--highlight)] placeholder:text-[#CED3D6]/75 transition-colors focus:border-[var(--mist)] focus:bg-white/[0.1] focus:outline-none"
              />
            </form>

            {user ? (
              <div className="flex items-center gap-2">
                {user.role === "admin" ? (
                  <Link
                    href="/admin"
                    className="btn-ghost inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-[13px] font-medium"
                  >
                    <LayoutDashboard className="h-3.5 w-3.5" strokeWidth={1.6} />
                    <span className="hidden sm:inline">Dashboard Admin</span>
                    <span className="sm:hidden">Admin</span>
                  </Link>
                ) : (
                  <span className="hidden rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-2 text-[12px] font-medium text-[var(--mist)] sm:inline-block">
                    {user.email}
                  </span>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="btn-metal inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-[13px] font-semibold disabled:opacity-60"
                >
                  <LogOut className="h-3.5 w-3.5" strokeWidth={1.6} />
                  <span>{loggingOut ? "Keluar..." : "Keluar"}</span>
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="btn-metal inline-flex h-10 items-center justify-center rounded-full px-5 text-[13px] font-semibold"
              >
                Masuk
              </Link>
            )}
          </div>
        </div>

        {/* Mobile Search + Compact Nav */}
        <div className="mt-3 flex flex-col gap-2.5 md:hidden">
          <form onSubmit={handleSearchSubmit} role="search" className="relative">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--mist)]"
              strokeWidth={1.6}
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari model kamera (mis. IXUS 70)..."
              aria-label="Cari model kamera"
              className="h-10 w-full rounded-full border border-white/15 bg-white/[0.06] pl-10 pr-4 text-[13px] text-[var(--highlight)] placeholder:text-[#CED3D6]/75 focus:border-[var(--mist)] focus:outline-none"
            />
          </form>

          <nav
            aria-label="Navigasi seluler"
            className="flex items-center gap-5 px-1"
          >
            <Link
              href="/"
              className={`inline-flex items-center gap-1.5 text-[13px] ${
                isCatalog
                  ? "font-semibold text-[var(--highlight)]"
                  : "font-medium text-[var(--mist)]"
              }`}
            >
              {isCatalog && (
                <span
                  className="h-[5px] w-[5px] rounded-full bg-[var(--accent-red)]"
                  aria-hidden="true"
                />
              )}
              <span>Katalog</span>
            </Link>
            <Link
              href="/gallery"
              className={`inline-flex items-center gap-1.5 text-[13px] ${
                isGallery
                  ? "font-semibold text-[var(--highlight)]"
                  : "font-medium text-[var(--mist)]"
              }`}
            >
              {isGallery && (
                <span
                  className="h-[5px] w-[5px] rounded-full bg-[var(--accent-red)]"
                  aria-hidden="true"
                />
              )}
              <span>Galeri</span>
            </Link>
            <Link
              href="/contact"
              className={`inline-flex items-center gap-1.5 text-[13px] ${
                isContact
                  ? "font-semibold text-[var(--highlight)]"
                  : "font-medium text-[var(--mist)]"
              }`}
            >
              {isContact && (
                <span
                  className="h-[5px] w-[5px] rounded-full bg-[var(--accent-red)]"
                  aria-hidden="true"
                />
              )}
              <span>Kontak</span>
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
}
