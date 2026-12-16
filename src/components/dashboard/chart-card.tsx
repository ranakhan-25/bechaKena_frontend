"use client";

import { useId } from "react";

import { useLanguage } from "@/lib/i18n/language-context";

/**
 * Shared dashboard chart area. Lightweight inline SVG (no chart
 * package). Honest empty state only — no invented data series; real
 * series will be drawn here once transactions exist.
 */
export function ChartCard({ title }: { title: string }) {
  const { t } = useLanguage();
  const gradientId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const gridLines = [30, 70, 110, 150, 190];
  return (
    <section className="rounded-2xl border border-emerald-900/10 bg-white p-4 shadow-sm sm:p-6">
      <h2 className="text-lg font-bold text-stone-900">{title}</h2>
      <div className="relative mt-4">
        <svg
          aria-hidden="true"
          viewBox="0 0 560 220"
          className="h-52 w-full"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#047857" stopOpacity="0.35" />
              <stop offset="55%" stopColor="#0d9488" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.3" />
            </linearGradient>
          </defs>
          {gridLines.map((y) => (
            <line key={y} x1="24" x2="544" y1={y} y2={y} stroke="#e7e5e4" strokeWidth="1" />
          ))}
          <line x1="24" x2="24" y1="16" y2="196" stroke="#d6d3d1" strokeWidth="1.5" />
          <line x1="24" x2="544" y1="196" y2="196" stroke="#d6d3d1" strokeWidth="1.5" />
          <rect x="24" y="16" width="520" height="180" fill={`url(#${gradientId})`} opacity="0.35" rx="8" />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
          <p className="font-semibold text-stone-800">{t.dashboards.chart.emptyTitle}</p>
          <p className="mt-1 max-w-md text-sm leading-relaxed text-stone-600">
            {t.dashboards.chart.emptyDescription}
          </p>
        </div>
      </div>
    </section>
  );
}
