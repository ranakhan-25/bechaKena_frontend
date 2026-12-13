"use client";

import Image from "next/image";
import Link from "next/link";

import { LandingSection } from "@/components/landing/landing-section";
import { landingContentByLanguage } from "@/components/landing/landing-content";
import { useLanguage } from "@/lib/i18n/language-context";

/**
 * Infinite image slider right after the hero (user design,
 * 2026-12-13): small images continuously moving right -> left in a
 * seamless loop (track duplicated once, CSS marquee animation).
 * Pauses on hover / focus-within / touch-hold, and stops under
 * prefers-reduced-motion (see globals.css .animate-marquee).
 * Images come from landing-content config (admin CMS later);
 * current files are brand-designed placeholders, no stock photos.
 * This replaced the old text carousel — one slider only, no duplicate.
 * No visible text above the slider (user, 2026-12-13): images only.
 */
export function SliderSection() {
  const { language } = useLanguage();
  const { slider } = landingContentByLanguage[language];
  const track = [...slider.images, ...slider.images];

  return (
    <LandingSection sectionKey="slider" className="overflow-hidden py-8 sm:py-10">
      <div
        role="region"
        aria-label={slider.ariaLabel}
        className="group relative overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]"
      >
        <div className="animate-marquee flex w-max gap-4 pr-4 group-hover:[animation-play-state:paused] group-focus-within:[animation-play-state:paused] group-active:[animation-play-state:paused]">
          {track.map((image, index) => {
            const duplicate = index >= slider.images.length;
            return (
              <Link
                key={`${image.src}-${index}`}
                href={image.href}
                aria-hidden={duplicate || undefined}
                tabIndex={duplicate ? -1 : undefined}
                className="group/card relative shrink-0 overflow-hidden rounded-2xl border border-emerald-900/10 shadow-sm shadow-emerald-900/5 transition duration-300 hover:-translate-y-1 hover:border-emerald-300 hover:shadow-lg hover:shadow-emerald-900/15 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/40 active:scale-[0.98] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
              >
                <Image
                  src={image.src}
                  alt={duplicate ? "" : image.alt}
                  width={320}
                  height={240}
                  unoptimized
                  className="h-28 w-40 object-cover transition duration-500 group-hover/card:scale-105 motion-reduce:transition-none motion-reduce:group-hover/card:scale-100 sm:h-36 sm:w-52"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-emerald-900/15 to-transparent opacity-0 transition duration-300 group-hover/card:opacity-100 motion-reduce:transition-none"
                />
              </Link>
            );
          })}
        </div>
      </div>
    </LandingSection>
  );
}
