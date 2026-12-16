"use client";

import Link from "next/link";

import { MenuIcon } from "@/components/dashboard/menu-icon";
import type { DashboardStatCard } from "@/lib/config/dashboard-menus";
import { useLanguage } from "@/lib/i18n/language-context";

/**
 * Stat card with its OWN light background colour per card (user
 * rule, 2026-12-13: the cards after the welcome card each get a
 * different background colour, from the central dashboard config).
 * No fake numbers: until real data exists the value is an honest
 * "—" with the empty hint (project rule).
 */
export function StatCard({ card }: { card: DashboardStatCard }) {
  const { t } = useLanguage();
  return (
    <Link
      href={card.href}
      className={`group relative overflow-hidden rounded-lg border border-stone-900/5 p-4 shadow-sm transition hover:shadow-md sm:p-5 ${card.background}`}
    >
      <span
        aria-hidden="true"
        className={`absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r ${card.gradient}`}
      />
      <span
        aria-hidden="true"
        className={`bk-arch flex h-9 w-9 items-center justify-center sm:h-11 sm:w-11 bg-gradient-to-br ${card.gradient} shadow-sm`}
      >
        <MenuIcon name={card.icon} className="h-5 w-5 [&_*]:stroke-white" />
      </span>
      <p className="mt-3 text-[13px] font-semibold text-stone-600 sm:mt-4 sm:text-sm">{t.dashboards.menu[card.key]}</p>
      <p className="mt-0.5 text-2xl font-bold text-stone-900 sm:mt-1 sm:text-3xl">—</p>
      <p className="mt-1 text-xs font-medium text-emerald-700">
        {t.dashboards.cardEmpty} · {t.dashboards.cardEmptyHint}
      </p>
    </Link>
  );
}
