"use client";

import Image from "next/image";

import { landingContainerClass } from "@/components/landing/landing-section";
import { landingContentByLanguage } from "@/components/landing/landing-content";
import { sectionBackground } from "@/lib/config/section-theme";
import { useLanguage } from "@/lib/i18n/language-context";
import { cn } from "@/lib/utils/cn";

/**
 * Showcase/collage section (user design, 2026-12-13, modelled on his
 * example screenshot): small images arranged in a loose collage
 * around the edges — left cluster, right cluster, bottom centre —
 * and in the centre exactly two content lines: a large elegant
 * title ("বেচাকেনা / BechaKena") with a hashtag line under it,
 * adapted to BechaKena buying-selling. No eyebrow/badge text.
 *
 * Title/hashtag/images come from landing-content.ts (bn/en); images
 * are the user's own photos from public/, admin CMS after that. Desktop collage is
 * absolutely positioned; mobile reflows to centre text + a neat
 * 3-column image grid below — no overlap, no horizontal scroll.
 *
 * Background (user request 2026-12-13): one background image over
 * the whole section, shown lightly with the entire background
 * blurred — a hazy, faint wash ("ঝাপসা, হালকা দেখা যাবে"), clearly
 * present but soft. Only the background layer is blurred (10px
 * blur at 80% opacity under a light white scrim — reduced
 * 2026-12-13 because 26px/65% hid the image entirely — scaled
 * 110% so blurred
 * edges show no transparent fringe); title, hashtag and the six
 * small images sit above it sharp and fully readable.
 */

/** Desktop collage positions/sizes for the 6 small images. */
const COLLAGE_LAYOUT = [
  "left-[8%] top-2 w-36",
  "left-[16%] top-[52%] w-28",
  "right-[8%] top-4 w-32",
  "right-[17%] top-[54%] w-28",
  "left-[38%] bottom-0 w-32",
  "right-[33%] bottom-2 w-24",
] as const;

const imageClass =
  "aspect-[4/3] h-auto w-full rounded-lg object-cover shadow-md shadow-emerald-900/10 transition duration-300 hover:-translate-y-1.5 hover:scale-[1.03] hover:shadow-lg hover:shadow-emerald-900/15 motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:hover:scale-100";

export function ShowcaseSection() {
  const { language } = useLanguage();
  const { showcase } = landingContentByLanguage[language];

  const centre = (
    <>
      <h2 className="bk-title text-4xl font-extrabold tracking-wide sm:text-5xl">
        {showcase.title}
      </h2>
      <p className="mt-1.5 text-base font-semibold text-stone-600 sm:mt-2 sm:text-lg">{showcase.hashtag}</p>
    </>
  );

  return (
    <section
      className="relative overflow-hidden"
      style={{ background: sectionBackground("showcase") }}
    >
      {/* Hazy blurred background image wash — background only, the
          foreground content above stays sharp. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <Image
          src={showcase.backgroundImage}
          alt=""
          fill
          unoptimized
          sizes="100vw"
          className="scale-110 object-cover opacity-[0.8] blur-[10px]"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-white/40 via-white/25 to-white/45" />
      </div>
      <div className={cn(landingContainerClass, "relative z-10 py-6 sm:py-10")}>
        {/* Mobile/tablet: centre text, images in a grid below. */}
        <div className="animate-fade-up text-center lg:hidden">
          {centre}
          <div className="mx-auto mt-5 grid max-w-md grid-cols-3 gap-2 sm:mt-6 sm:gap-3">
            {showcase.images.map((image) => (
              <Image
                key={image.src}
                src={image.src}
                alt={image.alt}
                width={400}
                height={400}
                unoptimized
                className={imageClass}
              />
            ))}
          </div>
        </div>

        {/* Desktop: loose collage around the centre text. */}
        <div className="relative hidden h-[420px] lg:block">
          {showcase.images.slice(0, 6).map((image, index) => (
            <div
              key={image.src}
              aria-hidden="true"
              className={cn("absolute", COLLAGE_LAYOUT[index])}
            >
              <Image
                src={image.src}
                alt=""
                width={400}
                height={400}
                unoptimized
                className={imageClass}
              />
            </div>
          ))}
          <div className="animate-fade-up absolute inset-x-0 top-[32%] text-center">
            {centre}
          </div>
        </div>
      </div>
    </section>
  );
}
