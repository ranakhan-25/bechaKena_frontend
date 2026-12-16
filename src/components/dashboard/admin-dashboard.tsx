"use client";

import { MarketRequestsNotice } from "@/components/admin/market-requests";
import { DashboardSummary } from "@/components/dashboard/dashboard-summary";
import { DashboardHero } from "@/components/dashboard/dashboard-hero";
import { ProfileCard } from "@/components/dashboard/profile-card";
import { SummaryLinks } from "@/components/dashboard/summary-links";
import type { SessionUser } from "@/lib/auth/session";
import { dashboardConfigByRole } from "@/lib/config/dashboard-menus";
import { ROLES } from "@/lib/constants/roles";
import { useLanguage } from "@/lib/i18n/language-context";

/**
 * Admin dashboard — its own dashboard, sidebar menus, cards and chart
 * (business approval, users, dynamic roles/permissions/menus, CMS).
 * Honest empty states until backend data exists.
 */
export function AdminDashboard({ user }: { user: SessionUser }) {
  const { t } = useLanguage();
  const config = dashboardConfigByRole[ROLES.ADMIN];
  const summaryItems = config.menus.filter((item) =>
    ["businesses", "rolesPermissions", "disputes"].includes(item.key),
  );

  return (
    <div className="space-y-6">
      <DashboardHero
        user={user}
        title={t.dashboards.adminTitle}
        description={t.dashboards.adminDescription}
      />
      <MarketRequestsNotice />
      <DashboardSummary />
      <ProfileCard user={user} />
      <SummaryLinks items={summaryItems} />
    </div>
  );
}
