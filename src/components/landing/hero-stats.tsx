"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useId, type ReactNode } from "react";

import type { HeroStatIcon } from "@/components/landing/landing-content";
import { useHeroContent } from "@/lib/config/landing-settings";
import { GradientDefs } from "@/components/ui/gradient-defs";
import { publicService } from "@/lib/api/project-api";
import { useLanguage } from "@/lib/i18n/language-context";
import { cn } from "@/lib/utils/cn";

/**
 * Bespoke filled glyph per stat card (no icon dependency), drawn as
 * one coherent family: solid white shapes with translucent layers and
 * a small amber accent, sitting inside the arch badge below.
 */
const statGlyphs: Record<HeroStatIcon, ReactNode> = {
  // Shopfront: scalloped awning, translucent body, arched door.
  store: (
    <>
      <path d="M3.6 9.2 5 4.6h14l1.4 4.6c0 1.8-1.4 3.2-3.2 3.2-1.1 0-2-.5-2.6-1.4-.6.9-1.5 1.4-2.6 1.4s-2-.5-2.6-1.4c-.6.9-1.5 1.4-2.6 1.4-1.8 0-3.2-1.4-3.2-3.2Z" />
      <path d="M5.4 13.6h13.2V20H5.4Z" opacity="0.55" />
      <path d="M10 20v-3.4a2 2 0 0 1 4 0V20Z" />
      <circle cx="12" cy="7.4" r="1.15" fill="#fbbf24" />
    </>
  ),
  // Market pin with a tiny stall canopy inside it.
  market: (
    <>
      <path d="M12 21.4S5.2 16 5.2 10.6a6.8 6.8 0 0 1 13.6 0C18.8 16 12 21.4 12 21.4Z" />
      <path
        d="M8.2 10.2 9.1 7h5.8l.9 3.2c0 .9-.7 1.6-1.6 1.6-.6 0-1.1-.3-1.4-.8-.3.5-.8.8-1.4.8s-1.1-.3-1.4-.8c-.3.5-.8.8-1.4.8-.9 0-1.6-.7-1.6-1.6Z"
        fill="#115e59"
      />
      <path d="M9.4 12.6h5.2v2.6H9.4Z" fill="#115e59" opacity="0.65" />
      <circle cx="18.6" cy="4.6" r="1.3" fill="#fbbf24" />
    </>
  ),
  // Four arch tiles (echoing the badge), one amber.
  grid: (
    <>
      <path d="M4 11.2V7.6A3.6 3.6 0 0 1 11.2 7.6v3.6Z" />
      <path d="M12.8 11.2V7.6a3.6 3.6 0 0 1 7.2 0v3.6Z" opacity="0.55" />
      <path d="M4 20v-3.6a3.6 3.6 0 0 1 7.2 0V20Z" opacity="0.55" />
      <path d="M12.8 20v-3.6a3.6 3.6 0 0 1 7.2 0V20Z" fill="#f59e0b" />
    </>
  ),
  // Isometric product box: three shaded faces, amber tape, sparkle.
  box: (
    <>
      <path d="M12 3.2 20.6 8 12 12.8 3.4 8Z" />
      <path d="M3.4 8 12 12.8v8L3.4 16Z" opacity="0.55" />
      <path d="M20.6 8 12 12.8v8l8.6-4.8Z" opacity="0.82" />
      <path
        d="M7.7 5.6 16.3 10.4M12 12.8v8"
        fill="none"
        stroke="#fbbf24"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path d="M19.4 2.2l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7Z" fill="#fbbf24" />
    </>
  ),
};

/** Per-card gradient (deep stops only — white icon stays readable). */
const statGradients: Record<HeroStatIcon, string> = {
  store: "from-emerald-700 to-teal-600",
  market: "from-teal-700 to-emerald-600",
  grid: "from-amber-600 to-orange-600",
  box: "from-emerald-800 to-amber-600",
};

/**
 * Unique stat icon (user redesign, 2026-12-13): a market-arch badge
 * echoing the brand arch motif — a tilted translucent arch layered
 * behind a deep-gradient arch with an inner highlight ring, the
 * bespoke glyph on top, and a soft ground shadow. On card hover the
 * front arch lifts/tilts while the back arch fans out; all motion is
 * off under prefers-reduced-motion.
 */
function StatIcon({ icon }: { icon: HeroStatIcon }) {
  return (
    <span
      aria-hidden="true"
      className="relative flex h-10 w-9 shrink-0 items-center justify-center sm:h-11 sm:w-10"
    >
      {/* Tilted back arch (layered depth). */}
      <span
        className={cn(
          "absolute inset-0 -rotate-6 rounded-b-lg rounded-t-full bg-gradient-to-br opacity-35 transition duration-300 group-hover:-rotate-12 motion-reduce:transition-none motion-reduce:group-hover:-rotate-6",
          statGradients[icon],
        )}
      />
      {/* Front arch badge with inner highlight ring + ground shadow. */}
      <span
        className={cn(
          "absolute inset-0 flex items-center justify-center rounded-b-lg rounded-t-full bg-gradient-to-br text-white shadow-md shadow-emerald-900/25 ring-1 ring-inset ring-white/40 transition duration-300 group-hover:-translate-y-0.5 group-hover:rotate-3 motion-reduce:transition-none motion-reduce:group-hover:translate-y-0 motion-reduce:group-hover:rotate-0",
          statGradients[icon],
        )}
      >
        <svg viewBox="0 0 24 24" className="mt-1 h-5 w-5 fill-current sm:h-6 sm:w-6">
          {statGlyphs[icon]}
        </svg>
      </span>
      {/* Amber sparkle dot on the arch shoulder. */}
      <span className="absolute -right-0.5 top-0.5 h-1.5 w-1.5 rounded-full bg-amber-400 shadow-sm transition duration-300 group-hover:scale-150 motion-reduce:transition-none motion-reduce:group-hover:scale-100" />
    </span>
  );
}

/**
 * Hero stat cards below the search (user design, 2026-12-13):
 * total businesses / total markets / categories / total products,
 * interactive unique UI with icons — hover lift + icon animation,
 * tap feedback, keyboard-focus ring, reduced-motion respected.
 * Counts are dynamic from GET /api/v1/public/stats; until the
 * backend serves real data the count shows an honest "—",
 * never an invented number.
 */
export function HeroStats() {
  const { language, formatNumber } = useLanguage();
  const { stats } = useHeroContent(language);
  const gradientId = useId().replace(/:/g, "");
  const { data } = useQuery({
    queryKey: ["public-stats"],
    queryFn: publicService.stats,
    retry: false,
    staleTime: 60_000,
  });

  return (
    <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {stats.map((stat, index) => {
        const count = data?.[stat.key];
        return (
          <li key={stat.key}>
            <Link
              href={stat.href}
              className={cn(
                "group relative flex h-full items-center gap-2.5 overflow-hidden rounded-lg border border-emerald-900/10 bg-white/90 px-3 py-2.5 sm:gap-3 sm:px-4 sm:py-3 shadow-sm shadow-emerald-900/5 backdrop-blur",
                "transition duration-300 hover:-translate-y-1 hover:border-emerald-300 hover:shadow-lg hover:shadow-emerald-900/15",
                "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/40",
                "active:scale-[0.98] motion-reduce:transition-none motion-reduce:hover:translate-y-0",
              )}
              style={{ transitionDelay: `${index * 20}ms` }}
            >
              {/* Soft brand corner glow that grows on hover (decorative). */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -right-6 -top-6 h-16 w-16 rounded-full bg-gradient-to-br from-emerald-200/70 to-amber-200/70 opacity-60 blur-md transition duration-500 group-hover:scale-150 group-hover:opacity-100 motion-reduce:transition-none"
              />
              <StatIcon icon={stat.icon} />
              <span className="relative min-w-0">
                <span className="flex items-center gap-1 text-lg font-bold leading-tight text-stone-900 sm:text-2xl">
                  {typeof count === "number" ? formatNumber(count) : "—"}
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    className="h-4 w-4 shrink-0 opacity-0 transition duration-300 group-hover:translate-x-0.5 group-hover:opacity-100 motion-reduce:transition-none"
                    fill="none"
                    stroke={`url(#${gradientId}-${index})`}
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <GradientDefs id={`${gradientId}-${index}`} />
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </span>
                <span className="mt-0.5 block truncate text-[13px] font-medium text-stone-600 sm:text-sm">
                  {stat.label}
                </span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
