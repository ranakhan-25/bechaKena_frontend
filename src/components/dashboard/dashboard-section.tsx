"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { AdminBusinesses } from "@/components/admin/admin-businesses";
import { AdminCategories } from "@/components/admin/admin-categories";
import { AdminComplaints } from "@/components/admin/admin-complaints";
import { AdminMarkets } from "@/components/admin/admin-markets";
import { AdminManagedList, AdminUsers } from "@/components/admin/admin-management";
import { AdminRolesPage } from "@/components/admin/admin-roles";
import { AdminSubscriptionPlans } from "@/components/admin/admin-subscription-plans";
import { SidebarMenusAdmin } from "@/components/admin/sidebar-menus-admin";
import { CreateEntryButton } from "@/components/create/business-gate";
import { DashboardEmptyState } from "@/components/dashboard/empty-state";
import { EmployeesSection } from "@/components/dashboard/employees-section";
import { MyProductsSection } from "@/components/dashboard/my-products-section";
import { OrdersSection } from "@/components/dashboard/orders-section";
import { BakiSection } from "@/components/dashboard/baki-section";
import { CreditorsSection } from "@/components/dashboard/creditors-section";
import { ExpensesSection } from "@/components/dashboard/expenses-section";
import { MyAccountSection } from "@/components/dashboard/my-account-section";
import { SalesSection } from "@/components/dashboard/sales-section";
import { StockSection } from "@/components/dashboard/stock-section";
import { SettingsPageContent } from "@/components/settings/settings-page-content";
import { PersonalSettingsPage } from "@/components/settings/personal-settings";
import { CentreModal } from "@/components/ui/centre-modal";
import { PageHeader } from "@/components/ui/page-header";
import { useAuth } from "@/lib/auth/auth-context";
import { dashboardConfigByRole, type DashboardSectionKey } from "@/lib/config/dashboard-menus";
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
    ? dashboardConfigByRole[user.role]?.menus.find((menu) => menu.section === section)
    : undefined;
  // Dynamic-role users reach a section when admin ticked its menu
  // for them (menu key = section slug for the shared sections).
  // Admin Settings is strictly admin-only (user rule, 2026-12-16):
  // no permission tick or dynamic menu can grant it.
  const dynamicAllowed = Boolean(
    user && !item && section !== "adminSettings" &&
    user.menus?.includes(section));
  // Settings strictly admin-only (user rule, 2026-12-16): direct
  // /dashboard/settings or /dashboard/adminSettings by a non-admin
  // shows a centre modal, then returns to their own dashboard.
  const settingsBlocked = Boolean(
    user && user.role !== "ADMIN" && section === "adminSettings");
  const [settingsModalSeen, setSettingsModalSeen] = useState(false);

  useEffect(() => {
    if (user && !item && !dynamicAllowed && !settingsBlocked)
      router.replace(routes.dashboard);
  }, [dynamicAllowed, item, router, settingsBlocked, user]);

  if (settingsBlocked && !settingsModalSeen) {
    return (
      <CentreModal open kind="error"
        title={t.compareBuy.settingsAdminOnly}
        message={t.compareBuy.settingsAdminOnlyBody}
        onClose={() => { setSettingsModalSeen(true); router.replace(routes.dashboard); }}
        actions={[{
          label: t.createForms.modalOk, primary: true,
          onClick: () => { setSettingsModalSeen(true); router.replace(routes.dashboard); },
        }]} />
    );
  }

  if (!user || (!item?.section && !dynamicAllowed)) {
    return <p className="py-12 text-center font-medium text-stone-600">{t.common.loading}</p>;
  }

  const sectionKey = (item?.section ?? section) as DashboardSectionKey;
  // Users / roles-permissions / subscription-plans render their
  // own coloured header panel (example-page design) — showing the
  // generic PageHeader too would duplicate the heading.
  const ownHeader =
    sectionKey === "adminSettings" ||
    sectionKey === "users" ||
    sectionKey === "rolesPermissions" ||
    sectionKey === "sidebarMenus" ||
    sectionKey === "subscriptionPlans" ||
    (user.role === "ADMIN" &&
      (sectionKey === "businesses" || sectionKey === "categories" || sectionKey === "markets" || sectionKey === "disputes"));
  return (
    <div>
      {ownHeader ? null : (
        <PageHeader
          title={item ? t.dashboards.menu[item.key] : section}
          description={t.dashboards.sections[sectionKey] ?? t.dashboards.emptyDescription}
          action={
            user.role === "SHOPKEEPER" && sectionKey === "products" ? (
              <CreateEntryButton kind="product" href={routes.productCreate} />
            ) : undefined
          }
        />
      )}
      {sectionKey === "orders" ? (
        <OrdersSection />
      ) : sectionKey === "stock" ? (
        <StockSection />
      ) : sectionKey === "sales" ? (
        <SalesSection />
      ) : sectionKey === "expenses" ? (
        <ExpensesSection />
      ) : sectionKey === "customerLedger" ? (
        <BakiSection />
      ) : sectionKey === "creditors" ? (
        <CreditorsSection />
      ) : sectionKey === "myAccount" ? (
        <MyAccountSection />
      ) : user.role === "SHOPKEEPER" && sectionKey === "employees" ? (
        <EmployeesSection />
      ) : (user.role === "SHOPKEEPER" || user.role === "EMPLOYEE") && sectionKey === "products" ? (
        <MyProductsSection />
      ) : user.role === "ADMIN" && sectionKey === "businesses" ? (
        <AdminBusinesses />
      ) : user.role === "ADMIN" && sectionKey === "products" ? (
        <AdminManagedList kind="products" />
      ) : user.role === "ADMIN" && sectionKey === "markets" ? (
        <AdminMarkets />
      ) : user.role === "ADMIN" && sectionKey === "categories" ? (
        <AdminCategories />
      ) : user.role === "ADMIN" && sectionKey === "disputes" ? (
        <AdminComplaints />
      ) : user.role === "ADMIN" && sectionKey === "users" ? (
        <AdminUsers />
      ) : user.role === "ADMIN" && sectionKey === "rolesPermissions" ? (
        <AdminRolesPage />
      ) : user.role === "ADMIN" && sectionKey === "sidebarMenus" ? (
        <SidebarMenusAdmin />
      ) : (user.role === "ADMIN" || dynamicAllowed) && sectionKey === "subscriptionPlans" ? (
        <AdminSubscriptionPlans />
      ) : sectionKey === "settings" ? (
        <PersonalSettingsPage />
      ) : sectionKey === "adminSettings" && user.role === "ADMIN" ? (
        <SettingsPageContent variant="admin" />
      ) : (
        <DashboardEmptyState description={t.dashboards.emptyDescription} />
      )}
    </div>
  );
}
