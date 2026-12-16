"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";

import { ShareIconButton, type ShareTarget } from "@/components/share/share-modal";
import { CompareIconButton } from "@/components/shop/compare";
import { PriceWithHistory, type ShopItem } from "@/components/shop/item-details";
import { FollowButton } from "@/components/shop/follow-button";
import { routes } from "@/lib/constants/routes";
import { useLanguage } from "@/lib/i18n/language-context";

/**
 * ONE shared পণ্য/ব্যবসা/market card (user rules, 2026-12-16):
 * hover tinted background + lift + shadow + image zoom, click /
 * Enter opens the details ROUTE page (never a modal), share + compare icons (stopPropagation),
 * previous price only from real history. Used by public lists
 * AND the landing product section — never duplicated.
 */
export function ShopCard({
  item, meta, onShare, style, href,
}: {
  item: ShopItem;
  meta: string[];
  onShare: (target: ShareTarget) => void;
  style?: React.CSSProperties;
  /** Details route; defaults to the public details page. The
   *  dashboard passes its own /dashboard/products/[id] route. */
  href?: string;
}) {
  const { t, formatNumber } = useLanguage();
  const router = useRouter();
  const detailsHref = href ?? routes.shopDetails(item.kind, item.id);
  const openDetails = () => router.push(detailsHref);
  return (
    <li tabIndex={0} role="button" style={style}
      aria-label={`${t.compareBuy.details}: ${item.name}`}
      onClick={openDetails}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openDetails(); } }}
      className="group cursor-pointer rounded-lg border border-emerald-900/10 bg-white p-3 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-emerald-300 hover:bg-emerald-50/70 hover:shadow-md focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/40 active:scale-[0.98] motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:p-4">
      {item.images[0] ? (
        <span className="relative mb-3 block overflow-hidden rounded-lg">
          <Image src={item.images[0]} alt="" width={400} height={256} unoptimized
            className="h-24 w-full object-cover transition duration-500 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100 sm:h-32" />
          {item.videoUrl ? (
            <span aria-hidden
              className="absolute bottom-1.5 left-1.5 flex items-center gap-1 rounded-lg bg-black/60 px-1.5 py-0.5 text-[10px] font-bold text-white">
              ▶ {t.compareBuy.videoLabel}
            </span>
          ) : null}
        </span>
      ) : item.videoUrl ? (
        <span aria-hidden
          className="mb-3 flex h-24 items-center justify-center rounded-lg bg-gradient-to-br from-stone-700 to-stone-900 text-2xl text-white sm:h-32">
          ▶
        </span>
      ) : null}
      <p className="truncate text-sm font-semibold text-stone-900 sm:text-base">
        {item.name}
        {item.lowestPrice ? (
          <span className="ml-1.5 rounded-lg bg-gradient-to-r from-emerald-600 to-teal-500 px-1.5 py-0.5 align-middle text-[10px] font-extrabold text-white">
            🏆 {t.compareBuy.lowestPriceBadge}
          </span>
        ) : null}
        {item.offerPercent ? (
          <span className="ml-1.5 rounded-lg bg-gradient-to-r from-rose-600 to-orange-500 px-1.5 py-0.5 align-middle text-[10px] font-extrabold text-white">
            -{formatNumber(item.offerPercent)}% {t.compareBuy.offerRunning}
          </span>
        ) : null}
      </p>
      {meta.length > 0 ? (
        <p className="mt-0.5 truncate text-xs text-stone-600 sm:text-sm">{meta.join(" · ")}</p>
      ) : null}
      {item.distanceKm != null ? (
        <p className="mt-0.5 text-xs font-bold text-sky-700">
          📍 {formatNumber(Math.round(item.distanceKm * 10) / 10)} {t.compareBuy.distanceKm}
          {item.location ? ` · ${item.location}` : ""}
        </p>
      ) : null}
      {item.analytics ? (
        <p className="mt-1.5 flex flex-wrap gap-x-2.5 gap-y-0.5 text-[11px] font-bold text-stone-600 sm:text-xs">
          <span className="text-teal-800">👁 {t.compareBuy.views}: {formatNumber(item.analytics.viewCount)}</span>
          <span className="text-emerald-800">↗ {t.compareBuy.shares}: {formatNumber(item.analytics.shareCount)}</span>
          <span className="text-rose-800">♥ {t.compareBuy.wishlist}: {formatNumber(item.analytics.wishlistCount)}</span>
        </p>
      ) : null}
      <div className="mt-2 flex items-center gap-1.5">
        {item.price != null ? (
          <span className="mr-auto text-sm sm:text-base">
            <PriceWithHistory price={item.price} previousPrice={item.previousPrice} />
          </span>
        ) : <span className="mr-auto" />}
        {item.kind === "businesses" && !href ? <FollowButton businessId={item.id} /> : null}
        <span className="flex gap-1.5 opacity-90 transition duration-300 group-hover:opacity-100">
          <ShareIconButton label={t.adminManage.share} onClick={() => onShare({
            name: item.name, path: routes.shopDetails(item.kind, item.id),
            text: item.location, isPublic: true,
          })} />
          <CompareIconButton item={{
            kind: item.kind, id: item.id, name: item.name, imageUrl: item.images[0],
            price: item.price, wholesalePrice: item.wholesalePrice,
            category: item.category, businessName: item.businessName,
            location: item.location, stockQuantity: item.stockQuantity,
            description: item.description, businessCount: item.businessCount,
          }} />
        </span>
      </div>
    </li>
  );
}
