"use client";

import { useLanguage } from "@/lib/i18n/language-context";
import { cn } from "@/lib/utils/cn";

export interface ShopItem {
  kind: "products" | "businesses" | "markets";
  id: string;
  name: string;
  images: string[];
  price?: number;
  previousPrice?: number | null;
  wholesalePrice?: number;
  videoUrl?: string | null;
  category?: string;
  businessName?: string;
  location?: string;
  stockQuantity?: number;
  description?: string;
  businessCount?: number;
  analytics?: { viewCount: number; shareCount: number; wishlistCount: number };
  offerPercent?: number | null;
  latitude?: number | null; longitude?: number | null;
  distanceKm?: number | null; lowestPrice?: boolean;
}

/** Previous price ONLY from real history (user rule, 2026-12-16):
 *  never changed -> single price, no strikethrough, no badge. */
export function PriceWithHistory({ price, previousPrice }: { price: number; previousPrice?: number | null }) {
  const { language, formatNumber } = useLanguage();
  if (!previousPrice || previousPrice === price)
    return <span className="font-bold text-emerald-800">৳{formatNumber(price)}</span>;
  const diff = Math.round(Math.abs(((price - previousPrice) / previousPrice) * 100));
  const down = price < previousPrice;
  return (
    <span className="flex flex-wrap items-center gap-1.5">
      <span className="font-bold text-emerald-800">৳{formatNumber(price)}</span>
      <s className="text-xs text-stone-400">৳{formatNumber(previousPrice)}</s>
      <span className={cn("rounded-lg px-1.5 py-0.5 text-[11px] font-bold",
        down ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800")}>
        {down
          ? `${formatNumber(diff)}% ${language === "bn" ? "কমেছে" : "off"}`
          : language === "bn" ? "দাম বেড়েছে" : "Price increased"}
      </span>
    </span>
  );
}

/**
 * Details open on their own wide route page (/products/[id] etc.
 * — user rule, 2026-12-16), never in a modal; see
 * src/components/shop/details-pages.tsx. This file keeps only the
 * shared item shape + price display.
 */
