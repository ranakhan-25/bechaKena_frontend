"use client";

import Link from "next/link";

import { MenuIcon } from "@/components/dashboard/menu-icon";
import type { DashboardStatCard } from "@/lib/config/dashboard-menus";
import { useLanguage } from "@/lib/i18n/language-context";

/**
 * Gradient stat card. No fake numbers: until real data exists the
 * value is an honest "—" with the empty hint (project rule).
 */
export function StatCard({ card }: { card: DashboardStatCard }) {
  const { t } = useLanguage();
  return (
    <Link
      href={card.href}
      className="group relative overflow-hidden rounded-2xl border border-emerald-900/10 bg-white p-5 shadow-sm transition hover:shadow-md"
    >
      <span
        aria-hidden="true"
        className={`absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r ${card.gradient}`}
      />
      <span
        aria-hidden="true"
        className={`bk-arch flex h-11 w-11 items-center justify-center bg-gradient-to-br ${card.gradient} shadow-sm`}
      >
        <MenuIcon name={card.icon} className="h-5 w-5 [&_*]:stroke-white" />
      </span>
      <p className="mt-4 text-sm font-semibold text-stone-600">{t.dashboards.menu[card.key]}</p>
      <p className="mt-1 text-3xl font-bold text-stone-900">—</p>
      <p className="mt-1 text-xs font-medium text-emerald-700">
        {t.dashboards.cardEmpty} · {t.dashboards.cardEmptyHint}
      </p>
    </Link>
  );
}
