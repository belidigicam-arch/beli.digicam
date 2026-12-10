"use client";

import { useMemo, useState } from "react";
import { ModelCard } from "./ModelCard";
import { PriceFilterBar } from "./PriceFilterBar";
import type { Brand, CameraModel, PriceSortOption } from "@/types/catalog";

interface BrandFilterClientProps {
  brand: Brand;
  models: CameraModel[];
}

export function BrandFilterClient({ brand, models }: BrandFilterClientProps) {
  const [activeFilter, setActiveFilter] = useState<string>("semua");
  const [sort, setSort] = useState<PriceSortOption>("default");
  const [minPrice, setMinPrice] = useState<string>("");
  const [maxPrice, setMaxPrice] = useState<string>("");

  const filterChips = useMemo(() => {
    const chips: { key: string; label: string }[] = [
      { key: "semua", label: `Semua (${models.length})` },
    ];

    const seriesKeywords = [
      "IXUS",
      "PowerShot",
      "Cyber-shot",
      "FinePix",
      "Coolpix",
      "GR",
    ];

    for (const kw of seriesKeywords) {
      const hasMatch = models.some((m) =>
        m.name.toLowerCase().includes(kw.toLowerCase())
      );
      if (hasMatch) {
        chips.push({ key: `series:${kw}`, label: `${kw} Series` });
      }
    }

    if (models.some((m) => m.is_new)) {
      chips.push({ key: "baru", label: "Produk Baru" });
    }

    return chips;
  }, [models]);

  const filteredModels = useMemo(() => {
    let list = models.slice();

    if (activeFilter === "baru") {
      list = list.filter((m) => m.is_new);
    } else if (activeFilter.startsWith("series:")) {
      const kw = activeFilter.replace("series:", "").toLowerCase();
      list = list.filter((m) => m.name.toLowerCase().includes(kw));
    }

    const parsedMin = minPrice.trim() ? Number(minPrice) : NaN;
    const parsedMax = maxPrice.trim() ? Number(maxPrice) : NaN;

    if (Number.isFinite(parsedMin) && parsedMin >= 0) {
      list = list.filter((m) => (m.price ?? 0) >= parsedMin);
    }
    if (Number.isFinite(parsedMax) && parsedMax >= 0) {
      list = list.filter((m) => (m.price ?? 0) <= parsedMax);
    }

    if (sort === "price_asc") {
      list.sort((a, b) => (a.price ?? 0) - (b.price ?? 0));
    } else if (sort === "price_desc") {
      list.sort((a, b) => (b.price ?? 0) - (a.price ?? 0));
    }

    return list;
  }, [models, activeFilter, sort, minPrice, maxPrice]);

  return (
    <div className="space-y-5">
      {/* Filter Chips */}
      <div className="flex flex-wrap items-center gap-2.5">
        {filterChips.map((chip) => {
          const isActive = activeFilter === chip.key;
          return (
            <button
              key={chip.key}
              type="button"
              onClick={() => setActiveFilter(chip.key)}
              className={`inline-flex h-9 items-center gap-2 rounded-full border px-4 text-[13px] transition-colors ${
                isActive
                  ? "border-[var(--obsidian)] bg-white/85 font-semibold text-[var(--obsidian)]"
                  : "glass-light font-medium text-[var(--charcoal)] hover:border-white hover:text-[var(--obsidian)]"
              }`}
            >
              {isActive && (
                <span
                  className="h-[5px] w-[5px] rounded-full bg-[var(--accent-red)]"
                  aria-hidden="true"
                />
              )}
              <span>{chip.label}</span>
            </button>
          );
        })}
      </div>

      {/* Price Sort & Range Filter */}
      <PriceFilterBar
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

      {/* Model Grid */}
      {filteredModels.length === 0 ? (
        <div className="glass-light rounded-[16px] px-6 py-12 text-center">
          <p className="text-[16px] font-semibold text-[var(--obsidian)]">
            Belum ada model kamera yang sesuai filter
          </p>
          <p className="mt-1 text-[14px] text-[var(--charcoal)]">
            Ubah rentang harga atau pilih filter Semua untuk melihat seluruh
            model {brand.name}.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredModels.map((model) => (
            <ModelCard
              key={model.id}
              model={model}
              brandSlug={brand.slug}
              brandName={brand.name}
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
