"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { MenuIcon } from "@/components/dashboard/menu-icon";
import type { ResolvedSidebarMenu } from "@/lib/config/sidebar-menus";
import { routes } from "@/lib/constants/routes";
import { useLanguage } from "@/lib/i18n/language-context";
import { cn } from "@/lib/utils/cn";

/**
 * One role's own sidebar, rendered from DYNAMIC menu data (user
 * rule, 2026-12-14): admin decides which menus each role gets and
 * each menu's bn/en label, icon, route and order, with per-user
 * tick override. Resolution lives in lib/config/sidebar-menus.ts
 * (backend menus, else seed config filtered by the user's ticks) —
 * no hardcoded menu list here. Menu visibility is not security;
 * routes/data are permission-checked server-side.
 */
export function DashboardSidebar({
  menus,
  onNavigate,
  className,
}: {
  menus: ResolvedSidebarMenu[];
  onNavigate?: () => void;
  className?: string;
}) {
  const { t, language } = useLanguage();
  const pathname = usePathname();

  const isActive = (item: ResolvedSidebarMenu) =>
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
            <span>{language === "bn" ? item.labelBn : item.labelEn}</span>
          </Link>
        );
      })}
    </nav>
  );
}
