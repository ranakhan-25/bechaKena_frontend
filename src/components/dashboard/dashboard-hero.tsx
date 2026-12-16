"use client";

import Image from "next/image";

import type { SessionUser } from "@/lib/auth/session";
import { dashboardWelcomeImages } from "@/lib/config/dashboard-welcome";
import { useLanguage } from "@/lib/i18n/language-context";

/**
 * Welcome banner shared by each role's own dashboard. Background is
 * a photo, a different one per role (user rule, 2026-12-13 — image,
 * not a gradient colour); the per-role image comes from the central
 * dashboard-welcome config so the admin CMS can change it later.
 * The photo stays faint/light in the background (low opacity under
 * a light overlay, user rule 2026-12-13) so the dark welcome text
 * reads clearly and the image never covers the writing.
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
    <section className="relative overflow-hidden rounded-lg bg-emerald-50 px-5 py-6 shadow-sm sm:px-8 sm:py-7">
      <Image
        src={dashboardWelcomeImages[user.role]}
        alt=""
        fill
        priority
        sizes="(max-width: 1280px) 100vw, 1280px"
        className="object-cover opacity-25"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-white/75 via-emerald-50/55 to-transparent"
      />
      <div className="relative">
        <p className="text-xs font-semibold uppercase tracking-wide text-emerald-800 sm:text-sm">
          {title}
        </p>
        <h1 className="mt-1 text-lg font-bold text-emerald-950 sm:text-3xl">
          {t.dashboards.welcome(user.name)}
        </h1>
        <p className="mt-2 max-w-2xl text-sm font-medium leading-relaxed text-stone-700">
          {description}
        </p>
      </div>
    </section>
  );
}
