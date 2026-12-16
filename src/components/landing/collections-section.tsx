"use client";

import Image from "next/image";
import Link from "next/link";

import { LandingSection, SectionHeading } from "@/components/landing/landing-section";
import { useCollectionsContent } from "@/lib/config/landing-settings";
import { useLanguage } from "@/lib/i18n/language-context";

/**
 * Collections section (user design, 2026-12-13, modelled on the
 * example screenshot he shared): centred title + subtitle, then two
 * large equal-size image cards side by side (stacked on mobile),
 * each with overlay title, one-line subtitle and a white
 * "Shop now" button at the bottom-left. Images/copy come from
 * landing-content — user photos from public/ for now, admin will
 * replace the images later via CMS. No eyebrow/badge text.
 */
export function CollectionsSection() {
  const { language } = useLanguage();
  const { content: collections, backgroundColor } = useCollectionsContent(language);

  return (
    <LandingSection id="collections" sectionKey="collections" backgroundColor={backgroundColor}>
      <SectionHeading {...collections.heading} />
      <div className="mt-5 grid gap-4 sm:mt-5 sm:gap-5 md:grid-cols-2">
        {collections.items.map((item) => (
          <article
            key={item.title}
            className="group relative aspect-[4/3] overflow-hidden rounded-lg shadow-sm shadow-emerald-900/10 transition duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-emerald-900/15 lg:aspect-[16/11]"
          >
            <Image
              src={item.image}
              alt={item.imageAlt}
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover transition duration-500 group-hover:scale-105"
            />
            <div
              aria-hidden
              className="absolute inset-0 bg-gradient-to-t from-emerald-950/65 via-emerald-950/15 to-transparent"
            />
            <div className="absolute inset-x-0 bottom-0 p-4 text-left sm:p-6">
              <h3 className="text-xl font-bold leading-snug text-white sm:text-3xl">
                {item.title}
              </h3>
              <p className="mt-1.5 max-w-md text-sm leading-relaxed text-white/90 sm:text-base">
                {item.subtitle}
              </p>
              <Link
                href={item.href}
                className="mt-3 inline-block rounded-lg bg-white px-5 py-2 sm:mt-4 sm:px-6 sm:py-2.5 text-xs font-bold uppercase tracking-widest text-stone-900 shadow-sm transition hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
              >
                {item.ctaLabel}
              </Link>
            </div>
          </article>
        ))}
      </div>
    </LandingSection>
  );
}
