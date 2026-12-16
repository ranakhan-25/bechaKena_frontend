"use client";

import Image from "next/image";

import { ShareIconButton, type ShareTarget } from "@/components/share/share-modal";
import { CompareIconButton } from "@/components/shop/compare";
import { PriceWithHistory, type ShopItem } from "@/components/shop/item-details";
import { useLanguage } from "@/lib/i18n/language-context";

/**
 * ONE shared পণ্য/ব্যবসা/market card (user rules, 2026-12-16):
 * hover tinted background + lift + shadow + image zoom, click /
 * Enter opens details, share + compare icons (stopPropagation),
 * previous price only from real history. Used by public lists
 * AND the landing product section — never duplicated.
 */
export function ShopCard({
  item, meta, onDetails, onShare, style,
}: {
  item: ShopItem;
  meta: string[];
  onDetails: (item: ShopItem) => void;
  onShare: (target: ShareTarget) => void;
  style?: React.CSSProperties;
}) {
  const { t } = useLanguage();
  return (
    <li tabIndex={0} role="button" style={style}
      aria-label={`${t.compareBuy.details}: ${item.name}`}
      onClick={() => onDetails(item)}
      onKeyDown={(e) => { if (e.key === "Enter") onDetails(item); }}
      className="group cursor-pointer rounded-lg border border-emerald-900/10 bg-white p-3 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-emerald-300 hover:bg-emerald-50/70 hover:shadow-md focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/40 active:scale-[0.98] motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:p-4">
      {item.images[0] ? (
        <span className="mb-3 block overflow-hidden rounded-lg">
          <Image src={item.images[0]} alt="" width={400} height={256} unoptimized
            className="h-24 w-full object-cover transition duration-500 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100 sm:h-32" />
        </span>
      ) : null}
      <p className="truncate text-sm font-semibold text-stone-900 sm:text-base">{item.name}</p>
      {meta.length > 0 ? (
        <p className="mt-0.5 truncate text-xs text-stone-600 sm:text-sm">{meta.join(" · ")}</p>
      ) : null}
      <div className="mt-2 flex items-center gap-1.5">
        {item.price != null ? (
          <span className="mr-auto text-sm sm:text-base">
            <PriceWithHistory price={item.price} previousPrice={item.previousPrice} />
          </span>
        ) : <span className="mr-auto" />}
        <span className="flex gap-1.5 opacity-90 transition duration-300 group-hover:opacity-100">
          <ShareIconButton label={t.adminManage.share} onClick={() => onShare({
            name: item.name, path: `/${item.kind}?id=${item.id}`,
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
