"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

import { ShareModal, type ShareTarget } from "@/components/share/share-modal";
import { CompareProvider } from "@/components/shop/compare";
import type { ShopItem } from "@/components/shop/item-details";
import { ShopCard } from "@/components/shop/shop-card";

import { landingContainerClass } from "@/components/landing/landing-section";
import { publicService } from "@/lib/api/project-api";
import { routes } from "@/lib/constants/routes";
import { useLanguage } from "@/lib/i18n/language-context";
import { cn } from "@/lib/utils/cn";

/**
 * The three navbar Shop dropdown listings — সব পণ্য (/products),
 * সব ব্যবসা (/businesses), মার্কেটসমূহ (/markets) — one shared page
 * body so the three can never drift apart (user rule, 2026-12-13:
 * organised code, nothing written twice).
 *
 * Wired to the real contracts (GET /api/v1/products,
 * /api/v1/businesses, /api/v1/markets — src/types/public.ts) through
 * the single API client; until the backend serves them, the honest
 * empty state shows — never demo items.
 */
export type ShopListKind = "products" | "businesses" | "markets";

const shopTabs: Array<{ kind: ShopListKind; href: string }> = [
  { kind: "products", href: routes.products },
  { kind: "businesses", href: routes.businesses },
  { kind: "markets", href: routes.markets },
];

type ShopCard = ShopItem & { meta: string[] };

function distanceKm(lat1: number, lng1: number, lat2: number, lng2: number) {
  const rad = (v: number) => (v * Math.PI) / 180;
  const dLat = rad(lat2 - lat1); const dLng = rad(lng2 - lng1);
  const a = Math.sin(dLat / 2) ** 2
    + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function ShopListPageContent({ kind, initialOffer = false }: {
  kind: ShopListKind; initialOffer?: boolean;
}) {
  const { t, formatNumber } = useLanguage();
  const copy = t.shopPages[kind];
  const router = useRouter();
  const [offerOnly, setOfferOnly] = useState(initialOffer);
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("");
  const [category, setCategory] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [stockOnly, setStockOnly] = useState(false);
  const [sort, setSort] = useState("new");
  const [myPos, setMyPos] = useState<{ lat: number; lng: number } | null>(null);
  const [geoError, setGeoError] = useState(false);
  const nearMe = () => {
    if (!navigator.geolocation) { setGeoError(true); return; }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setMyPos({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setSort("nearest"); setGeoError(false);
      },
      () => setGeoError(true),
    );
  };
  const offerCountQuery = useQuery({
    queryKey: ["offer-count"],
    queryFn: () => publicService.listProducts(true),
    enabled: kind !== "markets", retry: false, staleTime: 30_000,
  });
  const offerCount = offerCountQuery.data?.total ?? 0;
  const toggleOffer = () => {
    if (kind === "businesses") { router.push(`${routes.products}?offer=1`); return; }
    const next = !offerOnly;
    setOfferOnly(next);
    router.replace(next ? `${routes.products}?offer=1` : routes.products, { scroll: false });
  };

  const { data, isLoading } = useQuery({
    queryKey: ["shop-list", kind, offerOnly, search, location, category, minPrice, maxPrice, stockOnly, sort],
    queryFn: async (): Promise<{ cards: ShopCard[]; total: number }> => {
      if (kind === "products") {
        const result = await publicService.listProducts(offerOnly,
          { sort, minPrice, maxPrice, category, stock: stockOnly }, search, location);
        return {
          total: result.total,
          cards: result.items.map((item) => ({
            kind, id: item.id, name: item.name,
            images: item.images?.length ? item.images : item.imageUrl ? [item.imageUrl] : [],
            meta: [item.businessName, item.categoryName].filter((value): value is string =>
              Boolean(value),
            ),
            price: item.price,
            previousPrice: item.offerActive ? (item.effectivePrice != null && item.offerPercent
              ? Math.round(item.price / (1 - item.offerPercent / 100)) : item.previousPrice) : item.previousPrice,
            offerPercent: item.offerPercent, latitude: item.latitude, longitude: item.longitude,
            wholesalePrice: item.wholesalePrice, category: item.categoryName,
            businessName: item.businessName, location: item.location,
            stockQuantity: item.stockQuantity, description: item.description, videoUrl: item.videoUrl,
          })),
        };
      }
      if (kind === "businesses") {
        const result = await publicService.listBusinesses();
        return {
          total: result.total,
          cards: result.items.map((item) => ({
            kind, id: item.id, name: item.name,
            images: item.images?.length ? item.images : item.imageUrl ? [item.imageUrl] : [],
            meta: [item.marketName, item.area, item.categoryName].filter((value): value is string =>
              Boolean(value),
            ),
            category: item.categoryName, location: item.location ?? item.area, videoUrl: item.videoUrl,
            latitude: (item as { latitude?: number | null }).latitude,
            longitude: (item as { longitude?: number | null }).longitude,
          })),
        };
      }
      const result = await publicService.listMarkets();
      return {
        total: result.total,
        cards: result.items.map((item) => ({
          kind, id: item.id, name: item.name,
          images: item.images?.length ? item.images : item.imageUrl ? [item.imageUrl] : [],
          location: item.location ?? item.area, description: item.description,
          businessCount: item.businessCount, videoUrl: item.videoUrl,
          meta: [
            item.area,
            item.businessCount != null
              ? t.shopPages.businessCount(formatNumber(item.businessCount))
              : undefined,
          ].filter((value): value is string => Boolean(value)),
        })),
      };
    },
    retry: false,
    staleTime: 30_000,
  });
  let cards = data?.cards ?? [];
  if (kind === "businesses") {
    const needle = search.trim().toLowerCase();
    if (needle) cards = cards.filter((c) => c.name.toLowerCase().includes(needle));
    const loc = location.trim().toLowerCase();
    if (loc) cards = cards.filter((c) => (c.location ?? "").toLowerCase().includes(loc));
    const cat = category.trim().toLowerCase();
    if (cat) cards = cards.filter((c) => (c.category ?? "").toLowerCase().includes(cat));
  }
  if (myPos) {
    cards = cards.map((c) => ({
      ...c,
      distanceKm: c.latitude != null && c.longitude != null
        ? distanceKm(myPos.lat, myPos.lng, c.latitude, c.longitude) : null,
    }));
    if (sort === "nearest")
      cards = [...cards].sort((a, b) =>
        (a.distanceKm ?? Number.MAX_VALUE) - (b.distanceKm ?? Number.MAX_VALUE));
  }
  if (kind === "products") {
    const byName = new Map<string, number>();
    for (const c of cards)
      if (c.price != null) {
        const key = c.name.trim().toLowerCase();
        byName.set(key, Math.min(byName.get(key) ?? Number.MAX_VALUE, c.price));
      }
    const counts = new Map<string, number>();
    for (const c of cards) counts.set(c.name.trim().toLowerCase(),
      (counts.get(c.name.trim().toLowerCase()) ?? 0) + 1);
    cards = cards.map((c) => ({
      ...c,
      lowestPrice: c.price != null
        && (counts.get(c.name.trim().toLowerCase()) ?? 0) > 1
        && byName.get(c.name.trim().toLowerCase()) === c.price,
    }));
  }
  const [shareTarget, setShareTarget] = useState<ShareTarget | null>(null);
  // Card click opens the details route page (never a modal);
  // old ?id= share links redirect there from the list page.

  return (
    <CompareProvider>
    <section className="bg-stone-50">
      <div className={cn(landingContainerClass, "py-5 sm:py-8")}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h2 className="bk-title pb-1 text-2xl font-extrabold leading-[1.25] sm:text-4xl">
            {copy.title}
          </h2>
          {kind !== "markets" ? (
            <button type="button" onClick={toggleOffer} aria-pressed={offerOnly}
              className={offerOnly
                ? "inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-gradient-to-r from-rose-600 to-orange-500 px-3 py-2 text-xs font-extrabold text-white shadow sm:px-4 sm:text-sm"
                : "inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-rose-300 bg-rose-50 px-3 py-2 text-xs font-extrabold text-rose-700 transition hover:bg-rose-100 sm:px-4 sm:text-sm"}>
              🏷️ {t.compareBuy.offerRunning}
              <span className="rounded-full bg-white/90 px-1.5 py-0.5 text-[10px] font-extrabold text-rose-700">
                {formatNumber(offerCount)}
              </span>
            </button>
          ) : null}
        </div>
        <p className="mt-1.5 max-w-2xl text-[15px] leading-[1.55] text-stone-600 sm:mt-2 sm:text-lg">
          {copy.description}
        </p>

        <nav aria-label={t.nav.shopMenu} className="mt-4 flex flex-wrap gap-2 sm:mt-5">
          {shopTabs.map((tab) => (
            <Link
              key={tab.kind}
              href={tab.href}
              aria-current={tab.kind === kind ? "page" : undefined}
              className={cn(
                "rounded-lg px-4 py-2 text-sm font-semibold transition duration-300 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/40 motion-reduce:transition-none",
                tab.kind === kind
                  ? "bg-gradient-to-r from-emerald-700 via-teal-600 to-amber-600 text-white shadow-sm"
                  : "border border-emerald-900/10 bg-white text-stone-700 hover:border-emerald-300 hover:text-emerald-800",
              )}
            >
              {t.shopPages[tab.kind].title}
            </Link>
          ))}
        </nav>

        {kind !== "markets" ? (
          <div className="mt-4 rounded-lg border border-emerald-900/10 bg-white p-3 shadow-sm">
            <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
              <input value={search} onChange={(e) => setSearch(e.target.value)}
                placeholder={t.compareBuy.searchFilter}
                className="min-w-0 rounded-lg border border-stone-200 px-2.5 py-2 text-sm outline-none focus:border-emerald-500" />
              <input value={location} onChange={(e) => setLocation(e.target.value)}
                placeholder={t.compareBuy.locationFilter}
                className="min-w-0 rounded-lg border border-stone-200 px-2.5 py-2 text-sm outline-none focus:border-emerald-500" />
              <input value={category} onChange={(e) => setCategory(e.target.value)}
                placeholder={t.compareBuy.categoryFilter}
                className="min-w-0 rounded-lg border border-stone-200 px-2.5 py-2 text-sm outline-none focus:border-emerald-500" />
              <select value={sort} onChange={(e) => setSort(e.target.value)}
                aria-label={t.compareBuy.sortLabel}
                className="min-w-0 rounded-lg border border-stone-200 bg-white px-2.5 py-2 text-sm">
                <option value="new">{t.compareBuy.sortNew}</option>
                <option value="price_asc">{t.compareBuy.sortPriceAsc}</option>
                <option value="price_desc">{t.compareBuy.sortPriceDesc}</option>
                <option value="nearest">{t.compareBuy.sortNearest}</option>
                <option value="popular">{t.compareBuy.sortPopular}</option>
              </select>
              {kind === "products" ? (
                <>
                  <input value={minPrice} onChange={(e) => setMinPrice(e.target.value)}
                    type="number" min="0" placeholder={t.compareBuy.minPrice}
                    className="min-w-0 rounded-lg border border-stone-200 px-2.5 py-2 text-sm outline-none focus:border-emerald-500" />
                  <input value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)}
                    type="number" min="0" placeholder={t.compareBuy.maxPrice}
                    className="min-w-0 rounded-lg border border-stone-200 px-2.5 py-2 text-sm outline-none focus:border-emerald-500" />
                  <label className="flex items-center gap-1.5 text-xs font-semibold text-stone-700 sm:text-sm">
                    <input type="checkbox" checked={stockOnly}
                      onChange={(e) => setStockOnly(e.target.checked)} />
                    {t.compareBuy.inStockOnly}
                  </label>
                </>
              ) : null}
              <button type="button" onClick={nearMe}
                className="rounded-lg bg-gradient-to-r from-sky-600 to-teal-600 px-3 py-2 text-sm font-bold text-white shadow">
                📍 {t.compareBuy.nearMe}
              </button>
            </div>
            {geoError ? (
              <p className="mt-2 text-xs font-semibold text-amber-800">{t.compareBuy.locationDenied}</p>
            ) : null}
          </div>
        ) : null}
        <div className="mt-5 sm:mt-6">
          {isLoading ? (
            <p className="py-10 text-center text-stone-600">{t.common.loading}</p>
          ) : cards.length === 0 ? (
            <div className="rounded-lg border-2 border-dashed border-emerald-200 bg-emerald-50/50 px-5 py-10 text-center sm:px-6 sm:py-14">
              <p className="text-base font-semibold text-stone-800 sm:text-lg">
                {offerOnly ? t.compareBuy.noOffer : copy.emptyTitle}
              </p>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-stone-600">
                {copy.emptyDescription}
              </p>
              <Link
                href={routes.markets}
                className="mt-5 inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-emerald-700 via-teal-600 to-amber-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition duration-300 hover:scale-[1.03] hover:shadow-md focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/40 active:scale-95 motion-reduce:transition-none motion-reduce:hover:scale-100"
              >
                {t.searchPage.browseMarket}
              </Link>
            </div>
          ) : (
            <>
              <p className="text-sm font-medium text-stone-500">
                {t.shopPages.total(formatNumber(data?.total ?? cards.length))}
              </p>
              <ul className="mt-3 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
                {cards.map((card) => (
                  <ShopCard key={card.id} item={card} meta={card.meta}
                    onShare={setShareTarget} />
                ))}
              </ul>
            </>
          )}
        </div>
      </div>
    </section>
    <ShareModal key={shareTarget?.path ?? "none"} target={shareTarget} onClose={() => setShareTarget(null)} />
    </CompareProvider>
  );
}
