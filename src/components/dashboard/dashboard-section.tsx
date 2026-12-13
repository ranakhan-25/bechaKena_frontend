"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { DashboardEmptyState } from "@/components/dashboard/empty-state";
import { EmployeeJoinRequests } from "@/components/dashboard/employee-join-requests";
import { PageHeader } from "@/components/ui/page-header";
import { useAuth } from "@/lib/auth/auth-context";
import {
  dashboardConfigByRole,
  type DashboardSectionKey,
} from "@/lib/config/dashboard-menus";
import { routes } from "@/lib/constants/routes";
import { useLanguage } from "@/lib/i18n/language-context";

/**
 * One dashboard section page (e.g. /dashboard/products) inside the
 * role's own dashboard. Only sections in the logged-in role's own
 * sidebar are reachable — anything else goes back to /dashboard, so a
 * role never sees another role's section. Honest empty state until
 * the feature/backend data lands; no demo data.
 */
export function DashboardSection({ section }: { section: string }) {
  const { t } = useLanguage();
  const { user } = useAuth();
  const router = useRouter();

  const item = user
    ? dashboardConfigByRole[user.role].menus.find((menu) => menu.section === section)
    : undefined;

  useEffect(() => {
    if (user && !item) router.replace(routes.dashboard);
  }, [item, router, user]);

  if (!user || !item || !item.section) {
    return <p className="py-12 text-center font-medium text-stone-600">{t.common.loading}</p>;
  }

  const sectionKey: DashboardSectionKey = item.section;
  return (
    <div>
      <PageHeader
        title={t.dashboards.menu[item.key]}
        description={t.dashboards.sections[sectionKey]}
      />
      {user.role === "SHOPKEEPER" && sectionKey === "employees" ? (
        <EmployeeJoinRequests />
      ) : (
        <DashboardEmptyState description={t.dashboards.emptyDescription} />
      )}
    </div>
  );
}
