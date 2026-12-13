"use client";

import { ChartCard } from "@/components/dashboard/chart-card";
import { DashboardHero } from "@/components/dashboard/dashboard-hero";
import { ProfileCard } from "@/components/dashboard/profile-card";
import { StatCard } from "@/components/dashboard/stat-card";
import { SummaryLinks } from "@/components/dashboard/summary-links";
import type { SessionUser } from "@/lib/auth/session";
import { dashboardConfigByRole } from "@/lib/config/dashboard-menus";
import { ROLES } from "@/lib/constants/roles";
import { useLanguage } from "@/lib/i18n/language-context";

/**
 * Customer (ক্রেতা) dashboard — its own dashboard, sidebar menus,
 * cards and chart (orders + আমার হিসাব), per the requirements doc.
 * Honest empty states until backend data exists.
 */
export function CustomerDashboard({ user }: { user: SessionUser }) {
  const { t } = useLanguage();
  const config = dashboardConfigByRole[ROLES.CUSTOMER];
  const summaryItems = config.menus.filter((item) =>
    ["orders", "myAccount"].includes(item.key),
  );

  return (
    <div className="space-y-6">
      <DashboardHero
        user={user}
        title={t.dashboards.customerTitle}
        description={t.dashboards.customerDescription}
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {config.cards.map((card) => (
          <StatCard key={card.key} card={card} />
        ))}
      </div>
      <div className="grid items-start gap-4 sm:gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <ChartCard title={t.dashboards.chart[config.chartTitleKey]} />
        </div>
        <ProfileCard user={user} />
      </div>
      <SummaryLinks items={summaryItems} />
    </div>
  );
}
