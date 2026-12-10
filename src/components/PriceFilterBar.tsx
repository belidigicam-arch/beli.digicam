"use client";

import { useState, FormEvent } from "react";
import type { PriceSortOption } from "@/types/catalog";

interface PriceFilterBarProps {
  sort: PriceSortOption;
  minPrice: string;
  maxPrice: string;
  onApply: (next: {
    sort: PriceSortOption;
    minPrice: string;
    maxPrice: string;
  }) => void;
  onReset: () => void;
}

export function PriceFilterBar({
  sort,
  minPrice,
  maxPrice,
  onApply,
  onReset,
}: PriceFilterBarProps) {
  const [draftSort, setDraftSort] = useState<PriceSortOption>(sort);
  const [draftMin, setDraftMin] = useState<string>(minPrice);
  const [draftMax, setDraftMax] = useState<string>(maxPrice);

  function handleSortChange(nextSort: PriceSortOption) {
    setDraftSort(nextSort);
    onApply({
      sort: nextSort,
      minPrice: draftMin,
      maxPrice: draftMax,
    });
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    onApply({
      sort: draftSort,
      minPrice: draftMin.trim(),
      maxPrice: draftMax.trim(),
    });
  }

  function handleResetClick() {
    setDraftSort("default");
    setDraftMin("");
    setDraftMax("");
    onReset();
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="glass-light flex flex-col gap-3 rounded-[16px] p-4 lg:flex-row lg:items-end lg:justify-between"
    >
      <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-3">
        <div>
          <label
            htmlFor="price-sort-select"
            className="block font-mono text-[11px] font-medium uppercase tracking-[0.05em] text-[var(--charcoal)]"
          >
            Urutkan Harga
          </label>
          <select
            id="price-sort-select"
            value={draftSort}
            onChange={(e) => handleSortChange(e.target.value as PriceSortOption)}
            className="mt-1.5 h-10 w-full rounded-[12px] border border-[#151618]/15 bg-white/75 px-3 text-[13px] font-medium text-[var(--obsidian)] focus:border-[var(--obsidian)] focus:outline-none"
          >
            <option value="default">Urutan Default</option>
            <option value="price_asc">Harga: Terendah → Tertinggi</option>
            <option value="price_desc">Harga: Tertinggi → Terendah</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="price-min-input"
            className="block font-mono text-[11px] font-medium uppercase tracking-[0.05em] text-[var(--charcoal)]"
          >
            Harga Min (Rp)
          </label>
          <input
            id="price-min-input"
            type="number"
            min={0}
            step={50000}
            value={draftMin}
            onChange={(e) => setDraftMin(e.target.value)}
            placeholder="mis. 1000000"
            className="mt-1.5 h-10 w-full rounded-[12px] border border-[#151618]/15 bg-white/75 px-3 font-mono text-[13px] text-[var(--obsidian)] placeholder:font-sans placeholder:text-[#3C4449]/75 focus:border-[var(--obsidian)] focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="price-max-input"
            className="block font-mono text-[11px] font-medium uppercase tracking-[0.05em] text-[var(--charcoal)]"
          >
            Harga Maks (Rp)
          </label>
          <input
            id="price-max-input"
            type="number"
            min={0}
            step={50000}
            value={draftMax}
            onChange={(e) => setDraftMax(e.target.value)}
            placeholder="mis. 5000000"
            className="mt-1.5 h-10 w-full rounded-[12px] border border-[#151618]/15 bg-white/75 px-3 font-mono text-[13px] text-[var(--obsidian)] placeholder:font-sans placeholder:text-[#3C4449]/75 focus:border-[var(--obsidian)] focus:outline-none"
          />
        </div>
      </div>

      <div className="flex items-center gap-2 pt-1 lg:pt-0">
        <button
          type="submit"
          className="inline-flex h-10 items-center justify-center rounded-full bg-[var(--obsidian)] px-5 text-[13px] font-semibold text-[var(--highlight)] transition-colors hover:bg-[var(--charcoal)]"
        >
          Terapkan
        </button>
        <button
          type="button"
          onClick={handleResetClick}
          className="btn-ghost-light inline-flex h-10 items-center justify-center rounded-full px-4 text-[13px] font-medium"
        >
          Reset
        </button>
      </div>
    </form>
  );
}
