"use client";

import { DashboardSummary } from "@/components/dashboard/dashboard-summary";
import { DashboardHero } from "@/components/dashboard/dashboard-hero";
import { ProfileCard } from "@/components/dashboard/profile-card";
import { SummaryLinks } from "@/components/dashboard/summary-links";
import type { SessionUser } from "@/lib/auth/session";
import { dashboardConfigByRole } from "@/lib/config/dashboard-menus";
import { ROLES } from "@/lib/constants/roles";
import { useLanguage } from "@/lib/i18n/language-context";

/**
 * Employee (কর্মচারী) dashboard — its own dashboard and sidebar
 * (sales/orders/stock/baki/expenses/own salary), scoped to their own
 * business/seller. No owner profit or creditors (user restriction,
 * 2026-12-13). Honest empty states until backend data exists.
 */
export function EmployeeDashboard({ user }: { user: SessionUser }) {
  const { t } = useLanguage();
  const config = dashboardConfigByRole[ROLES.EMPLOYEE];
  const summaryItems = config.menus.filter((item) =>
    ["sales", "orders", "stock", "ledger"].includes(item.key),
  );

  return (
    <div className="space-y-6">
      <DashboardHero
        user={user}
        title={t.dashboards.employeeTitle}
        description={t.dashboards.employeeDescription}
      />
      <DashboardSummary />
      <ProfileCard user={user} />
      <SummaryLinks items={summaryItems} />
    </div>
  );
}
