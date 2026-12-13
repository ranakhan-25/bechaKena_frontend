"use client";

import { AdminDashboard } from "@/components/dashboard/admin-dashboard";
import { BusinessDashboard } from "@/components/dashboard/business-dashboard";
import { CustomerDashboard } from "@/components/dashboard/customer-dashboard";
import { EmployeeDashboard } from "@/components/dashboard/employee-dashboard";
import { useAuth } from "@/lib/auth/auth-context";
import { ROLES } from "@/lib/constants/roles";
import { useLanguage } from "@/lib/i18n/language-context";

/**
 * /dashboard entry: renders the logged-in role's OWN separate
 * dashboard (user rule, 2026-12-13 — each role has its own dashboard
 * and sidebar). Role comes from the session only; a role never sees
 * another role's dashboard, menus or data.
 */
export function DashboardHome() {
  const { t } = useLanguage();
  const { user } = useAuth();
  if (!user) return <p className="py-12 text-center font-medium text-stone-600">{t.common.loading}</p>;

  switch (user.role) {
    case ROLES.SHOPKEEPER:
      return <BusinessDashboard user={user} />;
    case ROLES.ADMIN:
      return <AdminDashboard user={user} />;
    case ROLES.CUSTOMER:
      return <CustomerDashboard user={user} />;
    case ROLES.EMPLOYEE:
      return <EmployeeDashboard user={user} />;
  }
}
