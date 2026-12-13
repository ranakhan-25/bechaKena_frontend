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
 * A deep teal overlay from the text side keeps the white welcome
 * text readable while the photo stays recognisable on the other
 * side; text-shadow adds a second layer of contrast.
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
    <section className="relative overflow-hidden rounded-lg px-5 py-6 text-white shadow-sm sm:px-8 sm:py-7">
      <Image
        src={dashboardWelcomeImages[user.role]}
        alt=""
        fill
        priority
        sizes="(max-width: 1280px) 100vw, 1280px"
        className="object-cover"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-emerald-950/75 via-teal-900/50 to-teal-900/10"
      />
      <div className="relative [text-shadow:0_1px_8px_rgba(2,44,34,0.65)]">
        <p className="text-xs font-semibold uppercase tracking-wide text-white sm:text-sm">
          {title}
        </p>
        <h1 className="mt-1 text-lg font-bold text-white sm:text-3xl">
          {t.dashboards.welcome(user.name)}
        </h1>
        <p className="mt-2 max-w-2xl text-sm font-medium leading-relaxed text-white">
          {description}
        </p>
      </div>
    </section>
  );
}
