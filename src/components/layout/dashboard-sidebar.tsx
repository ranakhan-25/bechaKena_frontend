"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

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
 *
 * Nested menus (menu manager, 2026-12-14): a group header (no
 * href) renders as a collapsible parent row with a chevron and
 * its children indented under it; the group auto-expands when a
 * child is active. Flat menus render exactly as before. The same
 * component serves the desktop sidebar and the mobile drawer.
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
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});

  const isActive = (item: ResolvedSidebarMenu): boolean => {
    if (item.href) {
      return item.href === routes.dashboard
        ? pathname === routes.dashboard
        : pathname === item.href || pathname.startsWith(`${item.href}/`);
    }
    return (item.children ?? []).some((child) => isActive(child));
  };

  const linkClass = (active: boolean, nested: boolean) =>
    cn(
      "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition motion-reduce:transition-none",
      nested && "py-2 pl-10 text-[13px]",
      active
        ? "bg-gradient-to-r from-emerald-800 via-emerald-700 to-teal-600 text-white shadow-sm [&_svg]:brightness-0 [&_svg]:invert"
        : "text-stone-700 hover:bg-emerald-50 hover:text-emerald-800",
    );

  const renderItem = (item: ResolvedSidebarMenu, nested: boolean) => {
    const label = language === "bn" ? item.labelBn : item.labelEn;
    const children = item.children ?? [];

    if (!item.href || children.length > 0) {
      // Group header (or a parent with children): collapsible row.
      const childActive = children.some((child) => isActive(child));
      const open = openGroups[item.key] ?? childActive;
      return (
        <div key={item.key} className="flex flex-col gap-1">
          <button
            type="button"
            aria-expanded={open}
            aria-label={`${label} — ${open ? t.menuManager.collapse : t.menuManager.expand}`}
            onClick={() => setOpenGroups((state) => ({ ...state, [item.key]: !open }))}
            className={cn(
              "flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold transition motion-reduce:transition-none",
              childActive
                ? "bg-gradient-to-r from-emerald-100 via-teal-50 to-amber-50 text-emerald-900"
                : "text-stone-800 hover:bg-emerald-50 hover:text-emerald-800",
            )}
          >
            <MenuIcon name={item.icon} />
            <span className="min-w-0 flex-1 truncate">{label}</span>
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className={cn(
                "h-4 w-4 shrink-0 text-emerald-700 transition-transform motion-reduce:transition-none",
                open && "rotate-180",
              )}
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>
          {open ? (
            <div className="flex flex-col gap-1">
              {item.href ? (
                <Link
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={isActive(item) && !childActive ? "page" : undefined}
                  className={linkClass(isActive(item) && !childActive, true)}
                >
                  <span>{label}</span>
                </Link>
              ) : null}
              {children.map((child) => renderItem(child, true))}
            </div>
          ) : null}
        </div>
      );
    }

    const active = isActive(item);
    return (
      <Link
        key={item.key}
        href={item.href}
        onClick={onNavigate}
        aria-current={active ? "page" : undefined}
        className={linkClass(active, nested)}
      >
        <MenuIcon name={item.icon} />
        <span>{label}</span>
      </Link>
    );
  };

  return (
    <nav aria-label={t.dashboards.sidebarLabel} className={cn("flex flex-col gap-1", className)}>
      {menus.map((item) => renderItem(item, false))}
    </nav>
  );
}
