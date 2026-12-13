"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type CSSProperties } from "react";

import { HeroStats } from "@/components/landing/hero-stats";
import { JoinCta } from "@/components/landing/join-cta";
import { landingContainerClass } from "@/components/landing/landing-section";
import { landingContentByLanguage } from "@/components/landing/landing-content";
import { ProductSearchBar } from "@/components/search/product-search-bar";
import { sectionBackground } from "@/lib/config/section-theme";
import { routes } from "@/lib/constants/routes";
import { useLanguage } from "@/lib/i18n/language-context";
import { cn } from "@/lib/utils/cn";

/**
 * Hero (user design, 2026-12-13, example screenshot): centered layout
 * like the example — two-colour big title, subtitle, wide centered
 * search bar, category tag pills, CTA button — with FOUR small tilted
 * floating images at the sides (two left, two right; replaced the old
 * single right-side image) and several background images that keep
 * sliding/crossfading behind everything. No eyebrow/badge above the
 * title (standing user rule, even though the example has one).
 *
 * Everything text/image comes from landing-content.ts (bn/en): the
 * user's own photos from public/ are set there and admin CMS will
 * manage them after that, without rewriting this component.
 *
 * Existing systems stay as built: product search + location free-text
 * INPUT (not a dropdown) submits to /search; category pills link to
 * /search?q=...; CTA logged out -> "আজই যোগ দিন / Join today" to
 * /login, logged in -> "ড্যাশবোর্ড / Dashboard" to /dashboard; the 4
 * stat cards keep honest dynamic counts ("—" until real data).
 *
 * Floating images are decorative side elements: hidden below lg so
 * they can never overlap title/search on mobile/tablet, gentle float
 * animation, all motion off under prefers-reduced-motion (background
 * slider included).
 *
 * They are anchored to the CENTERED hero content (the max-w-3xl
 * title/search column), not to the section edges: each image's inner
 * edge sits at 50% + a fluid clamp() offset, so the gap between the
 * image and the content stays consistent as the screen shrinks and
 * the images travel inward with the content instead of drifting away
 * toward the viewport edges. Image width is a fluid clamp() too, so
 * there are no breakpoint jumps. At lg (1024px) the offset floor and
 * the smaller width still keep the whole image inside the section
 * with a small gap before the content column.
 */

/**
 * Side positions + tilt for the 4 floating images (2 left, 2 right).
 * Left images are placed by their right edge, right images by their
 * left edge, both measured from the section centre (50%): the content
 * column is max-w-3xl (half = 24rem), so an offset of 25-28rem keeps
 * a steady gap beside the title/search at every width.
 */
const FLOAT_LAYOUT = [
  {
    className: "right-[calc(50%_+_clamp(25rem,33vw,28rem))] top-10",
    rotate: "-6deg",
    delay: "0s",
  },
  {
    className: "left-[calc(50%_+_clamp(25rem,33vw,28rem))] top-14",
    rotate: "5deg",
    delay: "0.8s",
  },
  {
    className: "right-[calc(50%_+_clamp(24.5rem,31vw,26rem))] top-[47%]",
    rotate: "4deg",
    delay: "1.6s",
  },
  {
    className: "left-[calc(50%_+_clamp(24.5rem,31vw,26rem))] top-[51%]",
    rotate: "-5deg",
    delay: "2.4s",
  },
] as const;

const BACKGROUND_SLIDE_MS = 5000;

export function HeroSection() {
  const { language } = useLanguage();
  const { hero } = landingContentByLanguage[language];
  const [backgroundIndex, setBackgroundIndex] = useState(0);

  // Background images keep sliding (crossfade). Paused entirely for
  // prefers-reduced-motion; first image stays as a static background.
  useEffect(() => {
    if (hero.backgroundImages.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      setBackgroundIndex((index) => (index + 1) % hero.backgroundImages.length);
    }, BACKGROUND_SLIDE_MS);
    return () => window.clearInterval(timer);
  }, [hero.backgroundImages.length]);

  return (
    <section
      className="relative overflow-hidden"
      style={{ background: sectionBackground("hero") }}
    >
      {/* Sliding background images + blue overlay (user, 2026-12-13):
         blue-tinted and light enough that the photo stays faintly
         visible, slightly deeper blue at the top so the white/amber
         title and white subtitle stay readable over busy photos.
         Never a black background. */}
      <div aria-hidden="true" className="absolute inset-0">
        {hero.backgroundImages.map((src, index) => (
          <div
            key={src}
            className={cn(
              "absolute inset-0 transition-opacity duration-1000 motion-reduce:transition-none",
              index === backgroundIndex ? "opacity-100" : "opacity-0",
            )}
          >
            <Image
              src={src}
              alt=""
              fill
              sizes="100vw"
              priority={index === 0}
              loading={index === 0 ? undefined : "lazy"}
              className="object-cover"
            />
          </div>
        ))}
        <div className="absolute inset-0 bg-gradient-to-b from-blue-950/45 via-blue-900/30 to-blue-100/35" />
      </div>

      {/* Four small floating side images (desktop only, no overlap). */}
      {hero.floatingImages.slice(0, 4).map((image, index) => {
        const layout = FLOAT_LAYOUT[index];
        return (
          <div
            key={image.src}
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute z-0 hidden w-[clamp(4.5rem,8vw,8.5rem)] lg:block",
              layout.className,
            )}
          >
            <Image
              src={image.src}
              alt=""
              width={400}
              height={400}
              className="animate-float aspect-[4/3] h-auto w-full rounded-lg object-cover shadow-lg shadow-emerald-900/15"
              style={
                {
                  "--float-rotate": layout.rotate,
                  animationDelay: layout.delay,
                } as CSSProperties
              }
            />
          </div>
        );
      })}

      <div
        className={cn(
          landingContainerClass,
          "relative z-10 pb-6 pt-6 text-center sm:pb-8 sm:pt-8",
        )}
      >
        <div className="animate-fade-up mx-auto max-w-3xl">
          <h1 className="bk-display pb-1 text-[1.6rem] font-extrabold leading-[1.25] [text-shadow:0_2px_14px_rgba(8,47,73,0.65)] sm:text-[2.6rem] sm:leading-[1.2]">
            {hero.titleParts.map((part) => (
              <span key={part.text} style={{ color: part.color }}>
                {part.text}
              </span>
            ))}
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-[15px] font-medium leading-[1.55] text-white [text-shadow:0_1px_10px_rgba(8,47,73,0.75)] sm:mt-3.5 sm:text-[17px]">
            {hero.subtitle}
          </p>
          <ProductSearchBar className="mx-auto mt-5 w-full max-w-3xl text-left sm:mt-6" />
          {/* Category tag pills under the search (example hero). */}
          <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5 sm:mt-4 sm:gap-2">
            {hero.categories.map((category) => (
              <Link
                key={category.query}
                href={routes.searchQuery(category.query)}
                className="rounded-lg border border-emerald-900/10 bg-white/90 px-3 py-1 text-[13px] sm:px-4 sm:py-1.5 sm:text-sm font-medium text-stone-700 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:border-emerald-600/40 hover:text-emerald-800 hover:shadow-md focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/30 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
              >
                {category.label}
              </Link>
            ))}
          </div>
          <div className="mt-4 flex justify-center sm:mt-5">
            <JoinCta cta={hero.cta} ctaLoggedIn={hero.ctaLoggedIn} />
          </div>
        </div>

        <div className="animate-fade-up mt-5 text-left sm:mt-7 [animation-delay:200ms]">
          <HeroStats />
        </div>
      </div>
    </section>
  );
}
