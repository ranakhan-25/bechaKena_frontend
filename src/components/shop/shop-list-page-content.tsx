"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useMemo, useState } from "react";

import { ShareModal, type ShareTarget } from "@/components/share/share-modal";
import { CompareProvider } from "@/components/shop/compare";
import { ItemDetailsModal, type ShopItem } from "@/components/shop/item-details";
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

export function ShopListPageContent({ kind }: { kind: ShopListKind }) {
  const { t, formatNumber } = useLanguage();
  const copy = t.shopPages[kind];

  const { data, isLoading } = useQuery({
    queryKey: ["shop-list", kind],
    queryFn: async (): Promise<{ cards: ShopCard[]; total: number }> => {
      if (kind === "products") {
        const result = await publicService.listProducts();
        return {
          total: result.total,
          cards: result.items.map((item) => ({
            kind, id: item.id, name: item.name,
            images: item.images?.length ? item.images : item.imageUrl ? [item.imageUrl] : [],
            meta: [item.businessName, item.categoryName].filter((value): value is string =>
              Boolean(value),
            ),
            price: item.price, previousPrice: item.previousPrice,
            wholesalePrice: item.wholesalePrice, category: item.categoryName,
            businessName: item.businessName, location: item.location,
            stockQuantity: item.stockQuantity, description: item.description,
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
            category: item.categoryName, location: item.location ?? item.area,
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
          businessCount: item.businessCount,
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
  const cards = data?.cards ?? [];
  const [picked, setDetails] = useState<ShopItem | null>(null);
  const [dismissedId, setDismissedId] = useState<string | null>(null);
  const [shareTarget, setShareTarget] = useState<ShareTarget | null>(null);
  // Share link /products?id=<id> opens that item's details.
  const linked = useMemo(() => {
    if (typeof window === "undefined") return null;
    const id = new URLSearchParams(window.location.search).get("id");
    return id && id !== dismissedId ? cards.find((card) => card.id === id) ?? null : null;
  }, [cards, dismissedId]);
  const details = picked ?? linked;

  return (
    <CompareProvider>
    <section className="bg-stone-50">
      <div className={cn(landingContainerClass, "py-5 sm:py-8")}>
        <h2 className="bk-title pb-1 text-2xl font-extrabold leading-[1.25] sm:text-4xl">
          {copy.title}
        </h2>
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

        <div className="mt-5 sm:mt-6">
          {isLoading ? (
            <p className="py-10 text-center text-stone-600">{t.common.loading}</p>
          ) : cards.length === 0 ? (
            <div className="rounded-lg border-2 border-dashed border-emerald-200 bg-emerald-50/50 px-5 py-10 text-center sm:px-6 sm:py-14">
              <p className="text-base font-semibold text-stone-800 sm:text-lg">{copy.emptyTitle}</p>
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
                    onDetails={setDetails} onShare={setShareTarget} />
                ))}
              </ul>
            </>
          )}
        </div>
      </div>
    </section>
    {details ? <ItemDetailsModal item={details} onClose={() => { setDetails(null); setDismissedId(details.id); }} /> : null}
    <ShareModal key={shareTarget?.path ?? "none"} target={shareTarget} onClose={() => setShareTarget(null)} />
    </CompareProvider>
  );
}
