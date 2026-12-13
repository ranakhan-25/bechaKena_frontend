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
 * user will supply real floating/background images later and admin
 * CMS will manage them after that, without rewriting this component.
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
 */

/** Side positions + tilt for the 4 floating images (2 left, 2 right). */
const FLOAT_LAYOUT = [
  { className: "left-[1%] top-14 xl:left-[3%]", rotate: "-6deg", delay: "0s" },
  { className: "right-[1%] top-20 xl:right-[3%]", rotate: "5deg", delay: "0.8s" },
  { className: "left-[2%] top-[47%] xl:left-[4%]", rotate: "4deg", delay: "1.6s" },
  { className: "right-[2%] top-[51%] xl:right-[4%]", rotate: "-5deg", delay: "2.4s" },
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
      {/* Sliding background images + light overlay for readable text. */}
      <div aria-hidden="true" className="absolute inset-0">
        {hero.backgroundImages.map((src, index) => (
          <div
            key={src}
            className={cn(
              "absolute inset-0 bg-cover bg-center transition-opacity duration-1000 motion-reduce:transition-none",
              index === backgroundIndex ? "opacity-100" : "opacity-0",
            )}
            style={{ backgroundImage: `url(${src})` }}
          />
        ))}
        <div className="absolute inset-0 bg-gradient-to-b from-white/55 via-white/30 to-white/60" />
      </div>

      {/* Four small floating side images (desktop only, no overlap). */}
      {hero.floatingImages.slice(0, 4).map((image, index) => {
        const layout = FLOAT_LAYOUT[index];
        return (
          <div
            key={image.src}
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute z-0 hidden w-28 lg:block xl:w-36 2xl:w-44",
              layout.className,
            )}
          >
            <Image
              src={image.src}
              alt=""
              width={400}
              height={400}
              unoptimized
              className="animate-float h-auto w-full rounded-3xl shadow-lg shadow-emerald-900/15"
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
          "relative z-10 pb-10 pt-10 text-center sm:pb-20 sm:pt-20",
        )}
      >
        <div className="animate-fade-up mx-auto max-w-3xl">
          <h1 className="bk-display text-[1.75rem] font-extrabold leading-snug sm:text-5xl">
            {hero.titleParts.map((part) => (
              <span key={part.text} style={{ color: part.color }}>
                {part.text}
              </span>
            ))}
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-[15px] leading-relaxed text-stone-600 sm:mt-5 sm:text-lg">
            {hero.subtitle}
          </p>
          <ProductSearchBar className="mx-auto mt-6 w-full max-w-3xl text-left sm:mt-8" />
          {/* Category tag pills under the search (example hero). */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5 sm:mt-5 sm:gap-2">
            {hero.categories.map((category) => (
              <Link
                key={category.query}
                href={routes.searchQuery(category.query)}
                className="rounded-full border border-emerald-900/10 bg-white/90 px-3 py-1 text-[13px] sm:px-4 sm:py-1.5 sm:text-sm font-medium text-stone-700 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:border-emerald-600/40 hover:text-emerald-800 hover:shadow-md focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/30 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
              >
                {category.label}
              </Link>
            ))}
          </div>
          <div className="mt-5 flex justify-center sm:mt-7">
            <JoinCta cta={hero.cta} ctaLoggedIn={hero.ctaLoggedIn} />
          </div>
        </div>

        <div className="animate-fade-up mt-8 text-left sm:mt-12 [animation-delay:200ms]">
          <HeroStats />
        </div>
      </div>
    </section>
  );
}
