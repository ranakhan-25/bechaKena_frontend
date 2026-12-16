"use client";

import { DashboardSummary } from "@/components/dashboard/dashboard-summary";
import { DashboardHero } from "@/components/dashboard/dashboard-hero";
import { EmployeeJoinRequestsNotice } from "@/components/dashboard/employee-join-requests";
import { ProfileCard } from "@/components/dashboard/profile-card";
import { SummaryLinks } from "@/components/dashboard/summary-links";
import type { SessionUser } from "@/lib/auth/session";
import { dashboardConfigByRole } from "@/lib/config/dashboard-menus";
import { ROLES } from "@/lib/constants/roles";
import { useLanguage } from "@/lib/i18n/language-context";

/**
 * Business owner (ব্যবসায়ী) dashboard — its own dashboard, sidebar
 * menus, cards and chart (products/stock/sales/baki/creditors/staff),
 * per the requirements doc. Honest empty states until backend data.
 */
export function BusinessDashboard({ user }: { user: SessionUser }) {
  const { t } = useLanguage();
  const config = dashboardConfigByRole[ROLES.SHOPKEEPER];
  const summaryItems = config.menus.filter((item) =>
    ["products", "stock", "creditors", "employees"].includes(item.key),
  );

  return (
    <div className="space-y-6">
      <DashboardHero
        user={user}
        title={t.dashboards.businessOwnerTitle}
        description={t.dashboards.businessOwnerDescription}
      />
      <EmployeeJoinRequestsNotice />
      <DashboardSummary />
      <ProfileCard user={user} />
      <SummaryLinks items={summaryItems} />
    </div>
  );
}
