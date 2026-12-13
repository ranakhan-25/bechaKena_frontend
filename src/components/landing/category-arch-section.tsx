"use client";

import Image from "next/image";
import Link from "next/link";

import { landingContainerClass } from "@/components/landing/landing-section";
import { landingContentByLanguage } from "@/components/landing/landing-content";
import { sectionBackground } from "@/lib/config/section-theme";
import { routes } from "@/lib/constants/routes";
import { useLanguage } from "@/lib/i18n/language-context";
import { cn } from "@/lib/utils/cn";

/**
 * Category arch section (user design, 2026-12-13, modelled on his
 * example screenshot): a row of six arch-top images (rounded arch
 * top, straight sides — the bk-arch signature shape) each with a
 * category label centred below; the last arch is solid brand
 * gradient with "• অফার • / • OFFERS •". Below, a wide banner strip:
 * "নতুন কালেকশন / NEW COLLECTION" left, brand + tagline middle,
 * product image right-of-centre, dark "আরও দেখুন / See more"
 * button at right. Content adapted to BechaKena (bn/en).
 *
 * Labels/images come from landing-content.ts; images are brand
 * placeholders (public/images/category-*.svg, banner-collection.svg)
 * the user will set/replace later, admin CMS after that. Each arch
 * links to /search?q=<category>, offers + banner to /search. No
 * fake prices or discount percentages. Mobile: arches 3 per row
 * (2 rows), banner stacks — compact, no overflow.
 */
export function CategoryArchSection() {
  const { language } = useLanguage();
  const { categoryArch } = landingContentByLanguage[language];
  const { banner } = categoryArch;

  return (
    <section
      className="relative overflow-hidden"
      style={{ background: sectionBackground("categoryArch") }}
    >
      <div className={cn(landingContainerClass, "relative py-10 sm:py-14")}>
        <ul className="grid grid-cols-3 gap-x-3 gap-y-5 sm:gap-x-5 lg:grid-cols-6">
          {categoryArch.items.map((item) => (
            <li key={item.query}>
              <Link
                href={routes.searchQuery(item.query)}
                className="group block text-center focus-visible:outline-none"
              >
                <span className="bk-arch block overflow-hidden shadow-sm shadow-emerald-900/10 transition duration-300 group-hover:-translate-y-1 group-hover:shadow-lg group-hover:shadow-emerald-900/15 group-focus-visible:ring-4 group-focus-visible:ring-emerald-500/40 motion-reduce:transition-none motion-reduce:group-hover:translate-y-0">
                  <Image
                    src={item.image}
                    alt={item.imageAlt}
                    width={400}
                    height={460}
                    unoptimized
                    className="aspect-[4/5] h-auto w-full object-cover transition duration-500 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                  />
                </span>
                <span className="mt-2 block text-[13px] font-semibold text-stone-800 transition group-hover:text-emerald-800 sm:mt-3 sm:text-base">
                  {item.label}
                </span>
              </Link>
            </li>
          ))}
          <li>
            <Link
              href={routes.search}
              className="group block text-center focus-visible:outline-none"
            >
              <span className="bk-arch flex aspect-[4/5] items-center justify-center bg-gradient-to-br from-emerald-700 via-teal-600 to-amber-600 px-2 shadow-sm shadow-emerald-900/20 transition duration-300 group-hover:-translate-y-1 group-hover:shadow-lg group-hover:shadow-emerald-900/25 group-focus-visible:ring-4 group-focus-visible:ring-emerald-500/40 motion-reduce:transition-none motion-reduce:group-hover:translate-y-0">
                <span className="text-sm font-extrabold tracking-widest text-white sm:text-lg">
                  {categoryArch.offers.archText}
                </span>
              </span>
              <span className="mt-2 block text-[13px] font-semibold text-stone-800 transition group-hover:text-emerald-800 sm:mt-3 sm:text-base">
                {categoryArch.offers.label}
              </span>
            </Link>
          </li>
        </ul>

        {/* Wide new-collection banner strip. */}
        <div className="bg-bk-dots relative mt-8 overflow-hidden rounded-2xl border border-emerald-900/10 bg-[#fbf8f1] shadow-sm shadow-emerald-900/5 sm:mt-10">
          <div className="relative flex flex-col items-center gap-4 px-5 py-6 text-center sm:px-8 md:flex-row md:gap-6 md:py-5 md:text-left">
            <p className="bk-display shrink-0 text-2xl font-extrabold leading-tight text-stone-800 sm:text-3xl">
              {banner.title}
            </p>
            <div className="shrink-0 md:mx-auto">
              <p className="bk-title text-3xl font-extrabold leading-tight sm:text-4xl">
                {banner.brand}
              </p>
              <p className="mt-0.5 text-[13px] font-medium text-stone-600 sm:text-sm">
                {banner.tagline}
              </p>
            </div>
            <Image
              src={banner.image}
              alt={banner.imageAlt}
              width={800}
              height={400}
              unoptimized
              className="h-28 w-auto max-w-full rounded-xl object-cover shadow-sm sm:h-32 md:h-36"
            />
            <Link
              href={routes.search}
              className="shrink-0 rounded-full bg-emerald-900 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition duration-300 hover:scale-[1.03] hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/40 active:scale-95 motion-reduce:transition-none motion-reduce:hover:scale-100"
            >
              {banner.ctaLabel}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
