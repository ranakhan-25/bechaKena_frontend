"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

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
 *
 * Minimized sidebar (user rule, 2026-12-14 — EVERY dashboard, not
 * only admin): with `collapsed` the desktop sidebar is a slim
 * icon-only rail. Labels appear as a portal tooltip on hover/
 * keyboard focus (bn/en by current language, viewport-clamped,
 * never clipped by the sidebar's scroll area); a group icon opens
 * a portal flyout panel with its full labelled children (also
 * clamped, Escape/outside-click closes, focus moves into it).
 * The mobile drawer always renders expanded.
 */

interface FlyoutState {
  key: string;
  top: number;
  left: number;
  maxHeight: number;
}

interface TooltipState {
  label: string;
  top: number;
  left: number;
}

const FLYOUT_WIDTH = 240;
const VIEWPORT_MARGIN = 8;

export function DashboardSidebar({
  menus,
  onNavigate,
  collapsed = false,
  className,
}: {
  menus: ResolvedSidebarMenu[];
  onNavigate?: () => void;
  /** Desktop icon-only mini sidebar (mobile drawer stays expanded). */
  collapsed?: boolean;
  className?: string;
}) {
  const { t, language } = useLanguage();
  const pathname = usePathname();
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});
  const [flyout, setFlyout] = useState<FlyoutState | null>(null);
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);
  const flyoutRef = useRef<HTMLDivElement>(null);
  const flyoutTriggerRef = useRef<HTMLButtonElement | null>(null);

  const isActive = (item: ResolvedSidebarMenu): boolean => {
    if (item.href) {
      return item.href === routes.dashboard
        ? pathname === routes.dashboard
        : pathname === item.href || pathname.startsWith(`${item.href}/`);
    }
    return (item.children ?? []).some((child) => isActive(child));
  };

  const closeFlyout = useCallback((refocus = false) => {
    setFlyout(null);
    if (refocus) flyoutTriggerRef.current?.focus();
  }, []);

  // Flyout: outside click / Escape closes; scroll/resize re-clamps.
  useEffect(() => {
    if (!flyout) return;
    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (flyoutRef.current?.contains(target) || flyoutTriggerRef.current?.contains(target)) {
        return;
      }
      closeFlyout();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeFlyout(true);
    };
    const onReposition = () => {
      const trigger = flyoutTriggerRef.current;
      if (!trigger) return;
      const rect = trigger.getBoundingClientRect();
      setFlyout((state) =>
        state
          ? {
              ...state,
              top: Math.min(
                Math.max(VIEWPORT_MARGIN, rect.top),
                Math.max(VIEWPORT_MARGIN, window.innerHeight - VIEWPORT_MARGIN - state.maxHeight),
              ),
              left: Math.min(
                rect.right + VIEWPORT_MARGIN,
                Math.max(VIEWPORT_MARGIN, window.innerWidth - VIEWPORT_MARGIN - FLYOUT_WIDTH),
              ),
            }
          : state,
      );
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onReposition);
    window.addEventListener("scroll", onReposition, true);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onReposition);
      window.removeEventListener("scroll", onReposition, true);
    };
  }, [flyout, closeFlyout]);

  // Clamp the flyout inside the viewport using its real height
  // (a group near the bottom must not fall off-screen).
  useLayoutEffect(() => {
    if (!flyout || !flyoutRef.current) return;
    const height = Math.min(flyoutRef.current.scrollHeight, flyout.maxHeight);
    const top = Math.min(
      flyout.top,
      Math.max(VIEWPORT_MARGIN, window.innerHeight - VIEWPORT_MARGIN - height),
    );
    if (top !== flyout.top) setFlyout({ ...flyout, top });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flyout?.key]);

  // Move keyboard focus into the flyout when it opens.
  useEffect(() => {
    if (flyout) {
      flyoutRef.current?.querySelector<HTMLElement>("a[href], button:not([disabled])")?.focus();
    }
  }, [flyout?.key]); // eslint-disable-line react-hooks/exhaustive-deps

  const showTooltip = (label: string, target: HTMLElement) => {
    const rect = target.getBoundingClientRect();
    setTooltip({
      label,
      top: Math.min(
        Math.max(VIEWPORT_MARGIN, rect.top + rect.height / 2 - 14),
        Math.max(VIEWPORT_MARGIN, window.innerHeight - 36),
      ),
      left: Math.min(rect.right + VIEWPORT_MARGIN, window.innerWidth - VIEWPORT_MARGIN - 160),
    });
  };

  const linkClass = (active: boolean, nested: boolean) =>
    cn(
      "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition motion-reduce:transition-none",
      nested && "py-2 text-[13px]",
      active
        ? "bg-gradient-to-r from-emerald-800 via-emerald-700 to-teal-600 text-white shadow-sm [&_svg]:brightness-0 [&_svg]:invert"
        : "text-stone-700 hover:bg-emerald-50 hover:text-emerald-800",
    );

  const miniClass = (active: boolean) =>
    cn(
      "flex h-11 w-11 items-center justify-center rounded-xl transition motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600",
      active
        ? "bg-gradient-to-br from-emerald-800 via-emerald-700 to-teal-600 text-white shadow-sm [&_svg]:brightness-0 [&_svg]:invert"
        : "text-stone-700 hover:bg-emerald-50 hover:text-emerald-800",
    );

  /** Expanded rendering (desktop full width, drawer, and flyout). */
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
                  <MenuIcon name={item.icon} />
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

  /** Icon-only rendering for the minimized desktop sidebar. */
  const renderMiniItem = (item: ResolvedSidebarMenu) => {
    const label = language === "bn" ? item.labelBn : item.labelEn;
    const children = item.children ?? [];
    const active = isActive(item);

    if (!item.href || children.length > 0) {
      const open = flyout?.key === item.key;
      return (
        <button
          key={item.key}
          type="button"
          aria-haspopup="menu"
          aria-expanded={open}
          aria-label={label}
          onMouseEnter={(event) => showTooltip(label, event.currentTarget)}
          onMouseLeave={() => setTooltip(null)}
          onFocus={(event) => showTooltip(label, event.currentTarget)}
          onBlur={() => setTooltip(null)}
          onClick={(event) => {
            setTooltip(null);
            if (open) {
              closeFlyout();
              return;
            }
            flyoutTriggerRef.current = event.currentTarget;
            const rect = event.currentTarget.getBoundingClientRect();
            const maxHeight = Math.max(160, window.innerHeight - VIEWPORT_MARGIN * 2);
            setFlyout({
              key: item.key,
              top: Math.min(
                Math.max(VIEWPORT_MARGIN, rect.top),
                Math.max(VIEWPORT_MARGIN, window.innerHeight - VIEWPORT_MARGIN - maxHeight),
              ),
              left: Math.min(
                rect.right + VIEWPORT_MARGIN,
                Math.max(VIEWPORT_MARGIN, window.innerWidth - VIEWPORT_MARGIN - FLYOUT_WIDTH),
              ),
              maxHeight,
            });
          }}
          className={miniClass(active)}
        >
          <MenuIcon name={item.icon} />
        </button>
      );
    }

    return (
      <Link
        key={item.key}
        href={item.href}
        onClick={onNavigate}
        aria-label={label}
        aria-current={active ? "page" : undefined}
        onMouseEnter={(event) => showTooltip(label, event.currentTarget)}
        onMouseLeave={() => setTooltip(null)}
        onFocus={(event) => showTooltip(label, event.currentTarget)}
        onBlur={() => setTooltip(null)}
        className={miniClass(active)}
      >
        <MenuIcon name={item.icon} />
      </Link>
    );
  };

  const flyoutItem = flyout ? menus.find((item) => item.key === flyout.key) : undefined;

  return (
    <>
      <nav
        aria-label={t.dashboards.sidebarLabel}
        className={cn("flex flex-col gap-1", collapsed && "items-center", className)}
      >
        {menus.map((item) => (collapsed ? renderMiniItem(item) : renderItem(item, false)))}
      </nav>
      {collapsed && tooltip && !flyout
        ? createPortal(
            <span
              role="tooltip"
              style={{ top: tooltip.top, left: tooltip.left }}
              className="pointer-events-none fixed z-[80] max-w-40 truncate rounded-lg border border-emerald-900/15 bg-white px-2.5 py-1 text-xs font-semibold text-emerald-900 shadow-lg"
            >
              {tooltip.label}
            </span>,
            document.body,
          )
        : null}
      {collapsed && flyout && flyoutItem
        ? createPortal(
            <div
              ref={flyoutRef}
              role="menu"
              aria-label={language === "bn" ? flyoutItem.labelBn : flyoutItem.labelEn}
              style={{ top: flyout.top, left: flyout.left, maxHeight: flyout.maxHeight }}
              className="fixed z-[80] w-60 overflow-y-auto rounded-lg border border-emerald-900/10 bg-white p-2 shadow-lg ring-1 ring-emerald-900/5"
              onClick={(event) => {
                if ((event.target as HTMLElement).closest("a[href]")) {
                  closeFlyout();
                  onNavigate?.();
                }
              }}
            >
              <p className="px-2 pb-1.5 pt-1 text-xs font-bold uppercase tracking-wide text-emerald-800">
                {language === "bn" ? flyoutItem.labelBn : flyoutItem.labelEn}
              </p>
              <div className="flex flex-col gap-1">
                {flyoutItem.href ? (
                  <Link
                    href={flyoutItem.href}
                    aria-current={isActive(flyoutItem) ? "page" : undefined}
                    className={linkClass(isActive(flyoutItem), false)}
                  >
                    <MenuIcon name={flyoutItem.icon} />
                    <span>{language === "bn" ? flyoutItem.labelBn : flyoutItem.labelEn}</span>
                  </Link>
                ) : null}
                {(flyoutItem.children ?? []).map((child) => renderItem(child, false))}
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
