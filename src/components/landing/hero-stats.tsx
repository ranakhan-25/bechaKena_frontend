"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useId } from "react";

import { landingContentByLanguage, type HeroStatIcon } from "@/components/landing/landing-content";
import { GradientDefs } from "@/components/ui/gradient-defs";
import { publicService } from "@/lib/api/public";
import { useLanguage } from "@/lib/i18n/language-context";
import { cn } from "@/lib/utils/cn";

/** Distinct stroke icon per stat card (no icon dependency). */
const statIconPaths: Record<HeroStatIcon, string[]> = {
  // Storefront awning + door (total businesses)
  store: [
    "M4 10.5 5.6 4h12.8L20 10.5a2.8 2.8 0 0 1-5.5.7 2.9 2.9 0 0 1-5 0 2.8 2.8 0 0 1-5.5-.7Z",
    "M5.5 13.5V20h13v-6.5",
    "M9.5 20v-4h5v4",
  ],
  // Market stalls / map pin over stalls (total markets)
  market: [
    "M12 21s-6.5-5.1-6.5-10A6.5 6.5 0 0 1 12 4.5 6.5 6.5 0 0 1 18.5 11c0 4.9-6.5 10-6.5 10Z",
    "M12 13.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z",
  ],
  // Category grid (categories)
  grid: ["M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"],
  // Product box (total products)
  box: ["M21 8l-9-5-9 5v8l9 5 9-5V8Z", "M3 8l9 5 9-5", "M12 13v8"],
};

/** Per-card gradient (deep stops only — white icon stays readable). */
const statGradients: Record<HeroStatIcon, string> = {
  store: "from-emerald-700 to-teal-600",
  market: "from-teal-700 to-emerald-600",
  grid: "from-amber-600 to-orange-600",
  box: "from-emerald-800 to-amber-600",
};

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
  const { stats } = landingContentByLanguage[language].hero;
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
                "group relative flex h-full items-center gap-2.5 overflow-hidden rounded-2xl border border-emerald-900/10 bg-white/90 px-3 py-3 sm:gap-3 sm:px-4 sm:py-4 shadow-sm shadow-emerald-900/5 backdrop-blur",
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
              <span
                aria-hidden="true"
                className={cn(
                  "relative flex h-9 w-9 shrink-0 sm:h-11 sm:w-11 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-sm transition duration-300 group-hover:-rotate-6 group-hover:scale-110 motion-reduce:transition-none motion-reduce:group-hover:rotate-0 motion-reduce:group-hover:scale-100",
                  statGradients[stat.icon],
                )}
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-5 w-5 sm:h-6 sm:w-6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  {statIconPaths[stat.icon].map((path) => (
                    <path key={path} d={path} />
                  ))}
                </svg>
              </span>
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
