"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { MenuIcon } from "@/components/dashboard/menu-icon";
import type { DashboardMenuItem } from "@/lib/config/dashboard-menus";
import { routes } from "@/lib/constants/routes";
import { useLanguage } from "@/lib/i18n/language-context";
import { cn } from "@/lib/utils/cn";

/**
 * One role's own sidebar. Menus come from the central per-role config
 * (lib/config/dashboard-menus.ts) — each role sees only its own menus.
 * Later, admin-created roles/menus from the backend replace that config.
 */
export function DashboardSidebar({
  menus,
  onNavigate,
  className,
}: {
  menus: DashboardMenuItem[];
  onNavigate?: () => void;
  className?: string;
}) {
  const { t } = useLanguage();
  const pathname = usePathname();

  const isActive = (item: DashboardMenuItem) =>
    item.href === routes.dashboard
      ? pathname === routes.dashboard
      : pathname === item.href || pathname.startsWith(`${item.href}/`);

  return (
    <nav aria-label={t.dashboards.sidebarLabel} className={cn("flex flex-col gap-1", className)}>
      {menus.map((item) => {
        const active = isActive(item);
        return (
          <Link
            key={item.key}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition",
              active
                ? "bg-gradient-to-r from-emerald-800 via-emerald-700 to-teal-600 text-white shadow-sm [&_svg]:brightness-0 [&_svg]:invert"
                : "text-stone-700 hover:bg-emerald-50 hover:text-emerald-800",
            )}
          >
            <MenuIcon name={item.icon} />
            <span>{t.dashboards.menu[item.key]}</span>
          </Link>
        );
      })}
    </nav>
  );
}
