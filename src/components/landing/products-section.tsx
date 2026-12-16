"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { landingContainerClass } from "@/components/landing/landing-section";
import { ShareModal, type ShareTarget } from "@/components/share/share-modal";
import { CompareProvider } from "@/components/shop/compare";
import { ItemDetailsModal, type ShopItem } from "@/components/shop/item-details";
import { ShopCard } from "@/components/shop/shop-card";
import { publicService } from "@/lib/api/project-api";
import { routes } from "@/lib/constants/routes";
import { useLanguage } from "@/lib/i18n/language-context";
import { cn } from "@/lib/utils/cn";

/**
 * Landing product section (user rule, 2026-12-16): right after
 * the category arch section, latest 10 real public products,
 * desktop 5 per row (2 rows), mobile compact 2 per row, shared
 * ShopCard (hover/share/compare/details), stagger fade/slide-up
 * on scroll into view, "More products" -> /products. Title copy
 * in the bn/en dictionary (CMS-ready central config). Honest
 * empty state when no products exist — never demo products.
 */
export function LandingProductsSection() {
  const { t } = useLanguage();
  const c = t.compareBuy;
  const [details, setDetails] = useState<ShopItem | null>(null);
  const [shareTarget, setShareTarget] = useState<ShareTarget | null>(null);
  const [visible, setVisible] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      (entries) => { if (entries[0]?.isIntersecting) setVisible(true); },
      { threshold: 0.12 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const { data, isLoading } = useQuery({
    queryKey: ["landing-products"],
    queryFn: () => publicService.listProducts(),
    retry: false,
    staleTime: 30_000,
  });
  const products: ShopItem[] = (data?.items ?? []).slice(0, 10).map((item) => ({
    kind: "products", id: item.id, name: item.name,
    images: item.images?.length ? item.images : item.imageUrl ? [item.imageUrl] : [],
    price: item.price, previousPrice: item.previousPrice,
    wholesalePrice: item.wholesalePrice, category: item.categoryName,
    businessName: item.businessName, location: item.location,
    stockQuantity: item.stockQuantity, description: item.description,
  }));

  return (
    <CompareProvider>
      <section ref={sectionRef} className="bg-emerald-50/40 py-5 sm:py-8">
        <div className={landingContainerClass}>
          <h2 className={cn(
            "bk-title text-2xl font-extrabold leading-[1.25] transition duration-700 motion-reduce:transition-none sm:text-4xl",
            visible ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0",
          )}>
            {c.landingProductsTitle}
          </h2>
          <p className="mt-1.5 max-w-2xl text-[15px] leading-[1.55] text-stone-600 sm:mt-2 sm:text-lg">
            {c.landingProductsSubtitle}
          </p>
          {isLoading ? (
            <p className="py-8 text-center text-stone-600">{t.common.loading}</p>
          ) : products.length === 0 ? (
            <p className="mt-4 rounded-lg border-2 border-dashed border-emerald-200 bg-white/70 px-4 py-8 text-center text-sm font-semibold text-stone-700">
              {c.noProductsYet}
            </p>
          ) : (
            <ul className="mt-4 grid grid-cols-2 gap-3 sm:mt-5 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
              {products.map((item, index) => (
                <ShopCard key={item.id} item={item}
                  meta={[item.businessName, item.category].filter(Boolean) as string[]}
                  onDetails={setDetails} onShare={setShareTarget}
                  style={{
                    opacity: visible ? 1 : 0,
                    transform: visible ? undefined : "translateY(14px)",
                    transition: `opacity .55s ease ${index * 70}ms, transform .55s ease ${index * 70}ms, background-color .3s ease, box-shadow .3s ease`,
                  }} />
              ))}
            </ul>
          )}
          <div className="mt-5 text-center">
            <Link href={routes.products}
              className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-emerald-700 via-teal-600 to-amber-600 px-6 py-2.5 text-sm font-bold text-white shadow transition duration-300 hover:-translate-y-0.5 hover:shadow-lg active:scale-95 motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:text-base">
              {c.moreProducts} →
            </Link>
          </div>
        </div>
      </section>
      {details ? <ItemDetailsModal item={details} onClose={() => setDetails(null)} /> : null}
      <ShareModal key={shareTarget?.path ?? "none"} target={shareTarget} onClose={() => setShareTarget(null)} />
    </CompareProvider>
  );
}
