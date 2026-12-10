"use client";

import { useEffect, useState, FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, Camera } from "lucide-react";
import { ModelCard } from "./ModelCard";
import { PriceFilterBar } from "./PriceFilterBar";
import type { Brand, CameraModel, PriceSortOption } from "@/types/catalog";

interface SearchClientProps {
  initialQuery: string;
  initialModels: CameraModel[];
  brands: Brand[];
  initialSort?: PriceSortOption;
  initialMinPrice?: string;
  initialMaxPrice?: string;
}

export function SearchClient({
  initialQuery,
  initialModels,
  brands,
  initialSort = "default",
  initialMinPrice = "",
  initialMaxPrice = "",
}: SearchClientProps) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const [sort, setSort] = useState<PriceSortOption>(initialSort);
  const [minPrice, setMinPrice] = useState<string>(initialMinPrice);
  const [maxPrice, setMaxPrice] = useState<string>(initialMaxPrice);
  const [results, setResults] = useState<CameraModel[]>(initialModels);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setQuery(initialQuery);
    setSort(initialSort);
    setMinPrice(initialMinPrice);
    setMaxPrice(initialMaxPrice);
    setResults(initialModels);
  }, [
    initialQuery,
    initialModels,
    initialSort,
    initialMinPrice,
    initialMaxPrice,
  ]);

  useEffect(() => {
    const trimmed = query.trim();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (trimmed) params.set("q", trimmed);
        if (sort !== "default") params.set("sort", sort);
        if (minPrice.trim()) params.set("min_price", minPrice.trim());
        if (maxPrice.trim()) params.set("max_price", maxPrice.trim());

        const res = await fetch(`/api/search?${params.toString()}`, {
          credentials: "include",
        });
        if (res.ok) {
          const data = await res.json();
          let list: CameraModel[] = Array.isArray(data?.models)
            ? data.models
            : [];

          const parsedMin = minPrice.trim() ? Number(minPrice) : NaN;
          const parsedMax = maxPrice.trim() ? Number(maxPrice) : NaN;
          if (Number.isFinite(parsedMin) && parsedMin >= 0) {
            list = list.filter((m) => (m.price ?? 0) >= parsedMin);
          }
          if (Number.isFinite(parsedMax) && parsedMax >= 0) {
            list = list.filter((m) => (m.price ?? 0) <= parsedMax);
          }
          if (sort === "price_asc") {
            list = list.slice().sort((a, b) => (a.price ?? 0) - (b.price ?? 0));
          } else if (sort === "price_desc") {
            list = list.slice().sort((a, b) => (b.price ?? 0) - (a.price ?? 0));
          }

          setResults(list);
        }
      } catch {
        // Keep current results on transient network error
      } finally {
        setLoading(false);
      }
    }, 220);

    return () => clearTimeout(timer);
  }, [query, sort, minPrice, maxPrice]);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = query.trim();
    router.replace(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : "/search");
  }

  return (
    <div>
      <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-[36px] font-semibold tracking-[-0.02em] text-[var(--obsidian)] sm:text-[44px]">
            Pencarian Katalog
          </h1>
          <p className="mt-1 text-[14px] text-[var(--charcoal)]">
            {query.trim()
              ? `Menampilkan ${results.length} hasil untuk "${query.trim()}"`
              : `Menampilkan ${results.length} model kamera terdaftar`}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="relative w-full sm:w-[320px]">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--charcoal)]"
            strokeWidth={1.6}
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ketik merek atau model (mis. IXUS)..."
            aria-label="Cari model kamera"
            className="glass-light h-10 w-full rounded-full pl-10 pr-4 text-[13px] text-[var(--obsidian)] placeholder:text-[#3C4449]/75 focus:border-[var(--obsidian)] focus:outline-none"
          />
        </form>
      </div>

      <div className="mt-5">
        <PriceFilterBar
          key={`${sort}-${minPrice}-${maxPrice}`}
          sort={sort}
          minPrice={minPrice}
          maxPrice={maxPrice}
          onApply={(next) => {
            setSort(next.sort);
            setMinPrice(next.minPrice);
            setMaxPrice(next.maxPrice);
          }}
          onReset={() => {
            setSort("default");
            setMinPrice("");
            setMaxPrice("");
          }}
        />
      </div>

      {loading ? (
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="glass-light h-[310px] animate-pulse rounded-[16px]"
            />
          ))}
        </div>
      ) : results.length === 0 ? (
        <div className="glass-light mt-8 rounded-[16px] px-6 py-14 text-center">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-[#151618]/15 bg-white/75">
            <Camera
              className="h-5 w-5 text-[var(--charcoal)]"
              strokeWidth={1.5}
            />
          </div>
          <h2 className="mt-4 font-display text-[26px] font-semibold text-[var(--obsidian)]">
            Kamera tidak ditemukan
          </h2>
          <p className="mx-auto mt-1.5 max-w-[420px] text-[14px] text-[var(--charcoal)]">
            Tidak ada model yang cocok dengan pencarian atau rentang harga saat
            ini. Coba telusuri langsung berdasarkan merek:
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            {brands.map((brand) => (
              <Link
                key={brand.id}
                href={`/brands/${brand.slug}`}
                className="btn-ghost-light inline-flex h-9 items-center rounded-full px-4 text-[13px] font-medium"
              >
                {brand.name}
              </Link>
            ))}
          </div>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((model) => (
            <ModelCard
              key={model.id}
              model={model}
              showNewBadge
              showMetaCounts
              tone="light"
            />
          ))}
        </div>
      )}
    </div>
  );
}
