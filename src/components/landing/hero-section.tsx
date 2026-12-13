"use client";

import Image from "next/image";

import { HeroStats } from "@/components/landing/hero-stats";
import { JoinCta } from "@/components/landing/join-cta";
import { landingContainerClass } from "@/components/landing/landing-section";
import { landingContentByLanguage } from "@/components/landing/landing-content";
import { ProductSearchBar } from "@/components/search/product-search-bar";
import { sectionBackground } from "@/lib/config/section-theme";
import { useLanguage } from "@/lib/i18n/language-context";
import { cn } from "@/lib/utils/cn";

/**
 * Hero (user design, 2026-12-13): left side minimal text — one title,
 * one small subtitle, one button; right side an image; background image
 * behind the whole section. Title/subtitle/button/image/background all
 * come from landing-content.ts (bn/en) so admin CMS can replace the
 * text and images later without rewriting this component.
 *
 * Button (user rule, 2026-12-13): logged out -> "আজই যোগ দিন / Join
 * today" to the login page; already logged in -> "ড্যাশবোর্ড /
 * Dashboard" to /dashboard. Session state comes from the same shared
 * useAuth() the navbar profile uses (local check mode + api mode).
 * While the session is still loading, an invisible same-size button
 * placeholder holds the space so neither label flashes wrongly and
 * the layout does not jump.
 *
 * Search + stat cards (user design, 2026-12-13): product search bar
 * under the subtitle (interactive gradient search icon, submits to
 * /search?q=...), then the one CTA button; below the whole hero grid,
 * a full-width row of interactive stat cards (total businesses /
 * markets / categories / products, 2x2 on mobile) with dynamic
 * counts and honest "—" until real data exists.
 */
export function HeroSection() {
  const { language } = useLanguage();
  const { hero } = landingContentByLanguage[language];

  return (
    <section
      className="relative overflow-hidden bg-cover bg-center"
      style={{
        backgroundColor: sectionBackground("hero"),
        backgroundImage: `url(${hero.backgroundImage})`,
      }}
    >
      <div
        className={cn(
          landingContainerClass,
          "relative grid items-center gap-10 pb-10 pt-14 sm:pb-12 sm:pt-20 lg:grid-cols-2 lg:gap-14",
        )}
      >
        <div className="animate-fade-up">
          <h1 className="bk-display text-4xl font-extrabold leading-snug sm:text-5xl">
            {hero.titleParts.map((part) => (
              <span key={part.text} style={{ color: part.color }}>
                {part.text}
              </span>
            ))}
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-stone-600">{hero.subtitle}</p>
          <ProductSearchBar className="mt-7 max-w-xl" />
          {/* Mobile/stacked view: CTA button centered (user,
              2026-12-13); desktop two-column keeps it left-aligned. */}
          <div className="mt-6 flex justify-center lg:justify-start">
            <JoinCta cta={hero.cta} ctaLoggedIn={hero.ctaLoggedIn} />
          </div>
        </div>

        <div className="animate-fade-up [animation-delay:120ms]">
          <Image
            src={hero.image}
            alt={hero.imageAlt}
            width={800}
            height={640}
            priority
            unoptimized
            className="h-auto w-full rounded-3xl shadow-lg shadow-emerald-900/10"
          />
        </div>
      </div>
      <div className={cn(landingContainerClass, "relative pb-14 sm:pb-20")}>
        <div className="animate-fade-up [animation-delay:200ms]">
          <HeroStats />
        </div>
      </div>
    </section>
  );
}
