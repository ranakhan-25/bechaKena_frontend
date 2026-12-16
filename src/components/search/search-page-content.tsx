"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

import { landingContainerClass } from "@/components/landing/landing-section";
import { ProductSearchBar } from "@/components/search/product-search-bar";
import { publicService } from "@/lib/api/project-api";
import { routes } from "@/lib/constants/routes";
import { useLanguage } from "@/lib/i18n/language-context";
import { cn } from "@/lib/utils/cn";

/**
 * Product search results (/search?q=...). Wired to the real contract
 * GET /api/v1/products?search=<query>&location=<typed area/market> through the single API client;
 * until the backend serves products, the honest empty state shows —
 * never fake products (user rule, 2026-12-13).
 */
export function SearchPageContent() {
  const { t, formatNumber } = useLanguage();
  const searchParams = useSearchParams();
  const query = (searchParams.get("q") ?? "").trim();
  const location = (searchParams.get("location") ?? "").trim();

  const { data, isLoading } = useQuery({
    queryKey: ["product-search", query, location],
    queryFn: () => publicService.searchProducts(query, location),
    enabled: query.length > 0 || location.length > 0,
    retry: false,
    staleTime: 30_000,
  });
  const items = data?.items ?? [];

  return (
    <main className="bg-stone-50">
      <div className={cn(landingContainerClass, "max-w-3xl py-12 sm:py-16")}>
        <h1 className="text-3xl font-bold text-stone-900">{t.searchPage.title}</h1>
        {query || location ? (
          <p className="mt-2 leading-relaxed text-stone-600">
            {t.searchPage.resultsFor(query, location)}
          </p>
        ) : null}
        <ProductSearchBar initialQuery={query} initialLocation={location} className="mt-6" />

        <div className="mt-8">
          {isLoading ? (
            <p className="py-12 text-center text-stone-600">{t.common.loading}</p>
          ) : items.length === 0 ? (
            <div className="rounded-lg border-2 border-dashed border-emerald-200 bg-emerald-50/50 px-6 py-14 text-center">
              <p className="text-lg font-semibold text-stone-800">{t.searchPage.emptyTitle}</p>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-stone-600">
                {t.searchPage.emptyDescription}
              </p>
              <Link
                href={routes.markets}
                className="mt-5 inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-emerald-700 via-teal-600 to-amber-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition duration-300 hover:scale-[1.03] hover:shadow-md focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/40 active:scale-95 motion-reduce:transition-none motion-reduce:hover:scale-100"
              >
                {t.searchPage.browseMarket}
              </Link>
            </div>
          ) : (
            <ul className="grid gap-4 sm:grid-cols-2">
              {items.map((item) => (
                <li key={item.id}>
                  <Link
                    href={routes.productDetails(item.id)}
                    className="block rounded-lg border border-emerald-900/10 bg-white px-5 py-4 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:border-emerald-300 hover:bg-emerald-50/60 hover:shadow-md motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                  >
                  <p className="font-semibold text-stone-900">{item.name}</p>
                  {item.businessName ? (
                    <p className="mt-0.5 text-sm text-stone-600">{item.businessName}</p>
                  ) : null}
                  {item.categoryName ? (
                    <p className="mt-0.5 text-sm text-stone-600">{item.categoryName}</p>
                  ) : null}
                  <p className="mt-2 font-bold text-emerald-800">৳{formatNumber(item.price)}</p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </main>
  );
}
