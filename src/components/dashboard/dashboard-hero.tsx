"use client";

import type { SessionUser } from "@/lib/auth/session";
import { useLanguage } from "@/lib/i18n/language-context";

/** Gradient welcome banner shared by each role's own dashboard. */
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
    <section className="bg-bk-dots relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-700 via-teal-600 to-amber-500 px-6 py-7 text-white shadow-sm sm:px-8">
      <p className="text-sm font-semibold uppercase tracking-wide text-emerald-50/90">{title}</p>
      <h1 className="mt-1 text-2xl font-bold sm:text-3xl">{t.dashboards.welcome(user.name)}</h1>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-emerald-50">{description}</p>
    </section>
  );
}
