"use client";

import Image from "next/image";
import Link from "next/link";

import { landingContainerClass } from "@/components/landing/landing-section";
import { landingContentByLanguage } from "@/components/landing/landing-content";
import { buttonClassName } from "@/components/ui/button";
import { sectionBackground } from "@/lib/config/section-theme";
import { useLanguage } from "@/lib/i18n/language-context";
import { cn } from "@/lib/utils/cn";

/**
 * Hero (user design, 2026-12-13): left side minimal text — one title,
 * one small subtitle, one button; right side an image; background image
 * behind the whole section. Title/subtitle/button/image/background all
 * come from landing-content.ts (bn/en) so admin CMS can replace the
 * text and images later without rewriting this component.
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
          "relative grid items-center gap-10 py-14 sm:py-20 lg:grid-cols-2 lg:gap-14",
        )}
      >
        <div className="animate-fade-up">
          <h1 className="text-4xl font-bold leading-snug sm:text-5xl">
            {hero.titleParts.map((part) => (
              <span key={part.text} style={{ color: part.color }}>
                {part.text}
              </span>
            ))}
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-stone-600">
            {hero.subtitle}
          </p>
          <div className="mt-8">
            <Link
              href={hero.cta.href}
              className={buttonClassName("primary", "px-6 py-3 text-base shadow-sm")}
            >
              {hero.cta.label}
            </Link>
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
    </section>
  );
}
