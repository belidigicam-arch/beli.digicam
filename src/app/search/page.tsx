import { searchCatalog } from "@/lib/data/catalog";
import {
  parsePriceFilterParams,
  verifyAdminSession,
} from "@/lib/security/validation";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { FolderBreadcrumb } from "@/components/FolderBreadcrumb";
import { SearchClient } from "@/components/SearchClient";

export const dynamic = "force-dynamic";

interface SearchPageProps {
  searchParams: Promise<{
    q?: string;
    sort?: string;
    min_price?: string;
    max_price?: string;
  }>;
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const params = await searchParams;
  const query = typeof params?.q === "string" ? params.q.trim() : "";
  const priceFilters = parsePriceFilterParams(params);

  const [searchResult, auth] = await Promise.all([
    searchCatalog(query, priceFilters),
    verifyAdminSession(),
  ]);

  const initialMinPrice =
    priceFilters.min_price !== undefined ? String(priceFilters.min_price) : "";
  const initialMaxPrice =
    priceFilters.max_price !== undefined ? String(priceFilters.max_price) : "";

  return (
    <div className="flex min-h-screen flex-col bg-[var(--obsidian)]">
      <Navbar initialUser={auth.user} initialQuery={query} />

      <main className="band-mist flex-1 py-8 sm:py-10">
        <div className="mx-auto max-w-[1200px] px-5 sm:px-6 lg:px-8">
          <FolderBreadcrumb
            tone="light"
            segments={[
              { label: "Beranda", href: "/" },
              { label: "Pencarian", active: true },
            ]}
          />

          <SearchClient
            initialQuery={query}
            initialModels={searchResult.models}
            brands={searchResult.brands}
            initialSort={priceFilters.sort}
            initialMinPrice={initialMinPrice}
            initialMaxPrice={initialMaxPrice}
          />
        </div>
      </main>

      <Footer />
    </div>
  );
}
