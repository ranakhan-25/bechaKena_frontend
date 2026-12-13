"use client";

import Link from "next/link";

import { MenuIcon } from "@/components/dashboard/menu-icon";
import type { DashboardMenuItem } from "@/lib/config/dashboard-menus";
import { useLanguage } from "@/lib/i18n/language-context";

/** Role summary shortcuts into that role's own dashboard sections. */
export function SummaryLinks({ items }: { items: DashboardMenuItem[] }) {
  const { t } = useLanguage();
  return (
    <section className="rounded-2xl border border-emerald-900/10 bg-white p-5 shadow-sm sm:p-6">
      <h2 className="text-lg font-bold text-stone-900">{t.dashboards.summaryTitle}</h2>
      <ul className="mt-4 divide-y divide-stone-100">
        {items.map((item) => (
          <li key={item.key}>
            <Link
              href={item.href}
              className="flex items-center gap-3 rounded-lg px-2 py-3 transition hover:bg-emerald-50"
            >
              <MenuIcon name={item.icon} />
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-stone-800">
                  {t.dashboards.menu[item.key]}
                </span>
                {item.section ? (
                  <span className="block truncate text-xs font-medium text-stone-600">
                    {t.dashboards.sections[item.section]}
                  </span>
                ) : null}
              </span>
              <span aria-hidden="true" className="text-emerald-700">→</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
