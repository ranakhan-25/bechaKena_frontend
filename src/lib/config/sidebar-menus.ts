"use client";

import { useQuery } from "@tanstack/react-query";

import { sidebarMenusService } from "@/lib/api/project-api";
import type { SessionUser } from "@/lib/auth/session";
import { dashboardConfigByRole, type DashboardIconName } from "@/lib/config/dashboard-menus";
import { dictionaries } from "@/lib/i18n/dictionary";
import type { SidebarMenu } from "@/types/admin";

/**
 * Fully dynamic sidebar (user rule, 2026-12-14): every role's
 * dashboard sidebar renders from dynamic menu DATA — admin decides
 * which menus each role gets, each menu's bn/en label, icon, route
 * and order, plus per-user tick override. The current menus below
 * are only the default SEED/config so nothing breaks before admin
 * changes anything or before the backend endpoint is live; they are
 * not a hardcoded sidebar list in components.
 *
 * Resolution order for a logged-in user:
 * 1. GET /sidebar-menus (role menus + per-user ticks, ordered).
 * 2. Seed menus filtered by the user's own menu ticks
 *    (session.menus) when present.
 * 3. Seed menus for the user's role.
 * Menu visibility is not security — routes/data are
 * permission-checked server-side.
 */

export interface ResolvedSidebarMenu {
  key: string;
  labelBn: string;
  labelEn: string;
  icon: DashboardIconName;
  /** Null = parent GROUP header (collapsible, no navigation). */
  href: string | null;
  order: number;
  /** Nested child menus under a group header. */
  children?: ResolvedSidebarMenu[];
}

const ICON_NAMES: DashboardIconName[] = [
  "dashboard",
  "products",
  "stock",
  "orders",
  "sales",
  "expenses",
  "ledger",
  "creditors",
  "employees",
  "account",
  "businesses",
  "users",
  "roles",
  "categories",
  "markets",
  "disputes",
  "plans",
  "notifications",
  "settings",
];

/** Icon keys admin can pick from (existing gradient icon set). */
export const sidebarIconNames = ICON_NAMES;

function asIconName(value: string): DashboardIconName {
  return (ICON_NAMES as string[]).includes(value) ? (value as DashboardIconName) : "dashboard";
}

/** Default seed menus, derived from the per-role dashboard config. */
export const seedSidebarMenus: ResolvedSidebarMenu[] = (() => {
  const byKey = new Map<string, ResolvedSidebarMenu>();
  let order = 0;
  for (const config of Object.values(dashboardConfigByRole)) {
    for (const menu of config.menus) {
      if (byKey.has(menu.key)) continue;
      order += 1;
      byKey.set(menu.key, {
        key: menu.key,
        labelBn: dictionaries.bn.dashboards.menu[menu.key],
        labelEn: dictionaries.en.dashboards.menu[menu.key],
        icon: menu.icon,
        href: menu.href,
        order,
      });
    }
  }
  return [...byKey.values()];
})();

function seedForUser(user: SessionUser): ResolvedSidebarMenu[] {
  if (user.menus?.length) {
    const ticked = new Set(user.menus);
    const filtered = seedSidebarMenus.filter((menu) => ticked.has(menu.key));
    if (filtered.length) {
      // Keep the tick order admin chose for this user.
      return [...filtered].sort((a, b) => user.menus!.indexOf(a.key) - user.menus!.indexOf(b.key));
    }
  }
  const config = dashboardConfigByRole[user.role];
  if (!config) return seedSidebarMenus.slice(0, 2);
  return config.menus.map((menu, index) => ({
    key: menu.key,
    labelBn: dictionaries.bn.dashboards.menu[menu.key],
    labelEn: dictionaries.en.dashboards.menu[menu.key],
    icon: menu.icon,
    href: menu.href,
    order: index + 1,
  }));
}

function fromApi(items: SidebarMenu[]): ResolvedSidebarMenu[] {
  // Backend returns a nested tree in the user's tick order —
  // preserve it; group headers (empty route) become collapsible
  // parents with their children nested. Flat lists are unchanged.
  return items
    .filter((item) => item.isActive)
    .map((item) => ({
      key: item.key,
      labelBn: item.labelBn,
      labelEn: item.labelEn,
      icon: asIconName(item.icon),
      href: item.route ? item.route : null,
      order: item.order,
      children: item.children?.length ? fromApi(item.children) : undefined,
    }));
}

/** Dynamic sidebar menus for the logged-in user (see header). */
export function useDynamicSidebarMenus(
  user: SessionUser | null | undefined,
): ResolvedSidebarMenu[] {
  const query = useQuery({
    queryKey: ["sidebar-menus", user?.id],
    queryFn: sidebarMenusService.mine,
    enabled: Boolean(user),
    retry: false,
    staleTime: 60_000,
  });
  if (!user) return [];
  const apiMenus = query.data?.items ? fromApi(query.data.items) : [];
  const menus = apiMenus.length ? apiMenus : seedForUser(user);
  // Settings is strictly admin-only (user rule, 2026-12-16): even
  // if an old database tick still contains it, a non-admin never
  // sees a সেটিংস menu.
  if (user.role === "ADMIN") return menus;
  const strip = (items: ResolvedSidebarMenu[]): ResolvedSidebarMenu[] =>
    items
      .filter((m) => m.key !== "adminSettings" &&
        m.href !== "/dashboard/adminSettings")
      .map((m) => ({ ...m, children: m.children ? strip(m.children) : undefined }));
  return strip(menus);
}

/** Real dashboard routes a menu may point at (form validation). */
export const sidebarRouteOptions: { route: string; labelBn: string; labelEn: string }[] =
  seedSidebarMenus
    .filter((menu): menu is ResolvedSidebarMenu & { href: string } => Boolean(menu.href))
    .map((menu) => ({
      route: menu.href,
      labelBn: menu.labelBn,
      labelEn: menu.labelEn,
    }));
