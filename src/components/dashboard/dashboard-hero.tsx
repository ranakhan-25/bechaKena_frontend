"use client";

import type { SessionUser } from "@/lib/auth/session";
import { useLanguage } from "@/lib/i18n/language-context";

/**
 * Gradient welcome banner shared by each role's own dashboard.
 * Contrast (user feedback, 2026-12-13): white text needs a deep
 * gradient — do NOT add .bg-bk-dots here, its background-image
 * overrides the Tailwind gradient and leaves white text on white.
 */
export function DashboardHero({
  user,
  title,
  description,
}: {
  user: SessionUser;
  title: string;
  description: string;
}) {
  const { t } = useLanguage();
  return (
    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-800 via-teal-700 to-amber-700 px-6 py-7 text-white shadow-sm sm:px-8">
      <p className="text-sm font-semibold uppercase tracking-wide text-white">{title}</p>
      <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">
        {t.dashboards.welcome(user.name)}
      </h1>
      <p className="mt-2 max-w-2xl text-sm font-medium leading-relaxed text-white">
        {description}
      </p>
    </section>
  );
}
