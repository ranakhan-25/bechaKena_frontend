"use client";

import { useQuery } from "@tanstack/react-query";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { ShareModal, type ShareTarget } from "@/components/share/share-modal";
import { CompareProvider } from "@/components/shop/compare";
import { PriceWithHistory, type ShopItem } from "@/components/shop/item-details";
import { ShopCard } from "@/components/shop/shop-card";
import { publicService } from "@/lib/api/project-api";
import { routes } from "@/lib/constants/routes";
import { useLanguage } from "@/lib/i18n/language-context";
import { localizeNumber as formatNumber } from "@/lib/i18n/language-context";
import { cn } from "@/lib/utils/cn";

interface MyProduct {
  id: string; name: string; status: string; image: string | null; images: string[];
  retailPrice: number; wholesalePrice: number; previousPrice: number | null;
  videoUrl?: string | null;
  stockQuantity: number; category: string; description: string | null;
  analytics?: { viewCount: number; shareCount: number; wishlistCount: number };
}

/**
 * ব্যবসায়ীর পণ্য page (user screenshot spec, 2026-12-16): real own
 * products, backend search/filter/pagination (default 5/page),
 * card/row view toggle remembered, hover animation, details with
 * analytics when admin granted product.analytics.
 */
export function MyProductsSection() {
  const { language, t } = useLanguage();
  const c = t.compareBuy;
  const [view, setView] = useState<"card" | "row">(() =>
    typeof window !== "undefined" && window.localStorage.getItem("bechakena.myProductsView") === "row"
      ? "row" : "card");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(5);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("");
  const [stock, setStock] = useState("");
  const router = useRouter();
  const [shareTarget, setShareTarget] = useState<ShareTarget | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["my-products", page, perPage, search, category, status, stock],
    queryFn: () => publicService.myProducts({ page, perPage, search, category, status, stock }),
    retry: false,
  });
  const items = (data?.items ?? []) as unknown as MyProduct[];
  const total = data?.total ?? 0;
  const pages = Math.max(1, Math.ceil(total / perPage));
  const categories = [...new Set(items.map((i) => i.category).filter(Boolean))];

  const pickView = (next: "card" | "row") => {
    setView(next);
    window.localStorage.setItem("bechakena.myProductsView", next);
  };
  const toShopItem = (p: MyProduct): ShopItem => ({
    kind: "products", id: p.id, name: p.name, images: p.images?.length ? p.images : p.image ? [p.image] : [],
    price: p.retailPrice, previousPrice: p.previousPrice, wholesalePrice: p.wholesalePrice,
    videoUrl: p.videoUrl,
    category: p.category, stockQuantity: p.stockQuantity, description: p.description ?? undefined,
    analytics: p.analytics,
  });
  const selectClass = "rounded-lg border border-stone-300 bg-white px-2 py-2 text-sm";

  return (
    <CompareProvider>
      <div className="flex flex-wrap items-center gap-2">
        <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          placeholder={c.searchProduct} className={cn(selectClass, "min-w-40 flex-1")} />
        <select value={category} onChange={(e) => { setCategory(e.target.value); setPage(1); }} className={selectClass}>
          <option value="">{c.allCategories}</option>
          {categories.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
        </select>
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} className={selectClass}>
          <option value="">{c.allStatus}</option>
          <option value="active">active</option>
          <option value="pending">pending</option>
          <option value="suspended">suspended</option>
        </select>
        <select value={stock} onChange={(e) => { setStock(e.target.value); setPage(1); }} className={selectClass}>
          <option value="">{c.allStock}</option>
          <option value="in">{c.inStock}</option>
          <option value="out">{c.outOfStockFilter}</option>
        </select>
        <label className="flex shrink-0 items-center gap-1 whitespace-nowrap text-sm text-stone-600">{c.perPage}
          <select value={perPage} onChange={(e) => { setPerPage(Number(e.target.value)); setPage(1); }} className={selectClass}>
            {[5, 10, 20, 50].map((n) => <option key={n} value={n}>{formatNumber(n, language)}</option>)}
          </select>
        </label>
        <span className="ml-auto hidden gap-1 sm:flex" role="group" aria-label="View">
          {(["card", "row"] as const).map((mode) => (
            <button key={mode} type="button" onClick={() => pickView(mode)}
              aria-label={mode === "card" ? c.cardView : c.rowView} aria-pressed={view === mode}
              className={cn("rounded-lg border px-3 py-2 text-sm font-bold transition hover:-translate-y-0.5",
                view === mode ? "border-emerald-600 bg-emerald-600 text-white" : "border-stone-300 bg-white text-stone-700")}>
              {mode === "card" ? "▦" : "☰"}
            </button>
          ))}
        </span>
      </div>

      {isLoading ? (
        <p className="py-10 text-center text-stone-600">{t.common.loading}</p>
      ) : items.length === 0 ? (
        <div className="mt-4 rounded-lg border-2 border-dashed border-emerald-200 bg-emerald-50/50 px-4 py-10 text-center">
          <p className="font-semibold text-stone-700">{c.myProductsEmpty}</p>
          <Link href={routes.productCreate}
            className="mt-4 inline-block rounded-lg bg-gradient-to-r from-emerald-700 via-teal-600 to-amber-600 px-6 py-2.5 font-bold text-white shadow transition hover:-translate-y-0.5 hover:shadow-lg">
            + {c.addProduct}
          </Link>
        </div>
      ) : view === "card" ? (
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {items.map((p) => (
            <ShopCard key={p.id} item={toShopItem(p)}
              href={routes.dashboardDetails("products", p.id)}
              meta={[p.category, `${c.stock}: ${formatNumber(p.stockQuantity, language)}`, p.status]}
              onShare={setShareTarget} />
          ))}
        </ul>
      ) : (
        <ul className="mt-4 space-y-2">
          {items.map((p) => (
            <li key={p.id} tabIndex={0} role="button"
              onClick={() => router.push(routes.dashboardDetails("products", p.id))}
              onKeyDown={(e) => { if (e.key === "Enter") router.push(routes.dashboardDetails("products", p.id)); }}
              className="flex cursor-pointer items-center gap-3 rounded-lg border border-emerald-900/10 bg-white p-3 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:bg-emerald-50/70 hover:shadow-md active:scale-[0.99]">
              {p.image ? <Image src={p.image} alt="" width={64} height={64} unoptimized className="h-14 w-14 rounded-lg object-cover" /> : null}
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold text-stone-900">{p.name}</span>
                <span className="block text-xs text-stone-600">{p.category} · {c.stock}: {formatNumber(p.stockQuantity, language)} · {p.status}</span>
                {p.analytics ? (
                  <span className="mt-0.5 flex flex-wrap gap-x-2.5 text-[11px] font-bold text-stone-600">
                    <span className="text-teal-800">👁 {c.views}: {formatNumber(p.analytics.viewCount, language)}</span>
                    <span className="text-emerald-800">↗ {c.shares}: {formatNumber(p.analytics.shareCount, language)}</span>
                    <span className="text-rose-800">♥ {c.wishlist}: {formatNumber(p.analytics.wishlistCount, language)}</span>
                  </span>
                ) : null}
              </span>
              <PriceWithHistory price={p.retailPrice} previousPrice={p.previousPrice} />
            </li>
          ))}
        </ul>
      )}

      {total > 0 ? (
        <div className="mt-4 flex items-center justify-center gap-2 text-sm">
          <button type="button" disabled={page <= 1} onClick={() => setPage(page - 1)}
            className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 font-semibold disabled:opacity-40">‹</button>
          <span>{formatNumber(page, language)} / {formatNumber(pages, language)}</span>
          <button type="button" disabled={page >= pages} onClick={() => setPage(page + 1)}
            className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 font-semibold disabled:opacity-40">›</button>
        </div>
      ) : null}
      <ShareModal key={shareTarget?.path ?? "none"} target={shareTarget} onClose={() => setShareTarget(null)} />
    </CompareProvider>
  );
}
