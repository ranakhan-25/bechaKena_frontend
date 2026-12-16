"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore, type ReactNode } from "react";

import { AuthGuard } from "@/components/auth/auth-guard";
import { MenuIcon } from "@/components/dashboard/menu-icon";
import { LanguageToggle } from "@/components/i18n/language-toggle";
import { DashboardSidebar } from "@/components/layout/dashboard-sidebar";
import { SiteHeader } from "@/components/layout/site-header";
import { GradientDefs } from "@/components/ui/gradient-defs";
import { menuMotionClass } from "@/components/ui/motion";
import { useAuth } from "@/lib/auth/auth-context";
import { useDynamicSidebarMenus } from "@/lib/config/sidebar-menus";
import { useLanguage } from "@/lib/i18n/language-context";
import { cn } from "@/lib/utils/cn";

/**
 * Dashboard shell: the SAME shared site navbar as the landing page
 * (<SiteHeader /> — user rule, 2026-12-13; no separate dashboard
 * header/badge) + the logged-in role's OWN sidebar. Each role
 * dashboard renders inside this shell with its own menus — never
 * another role's.
 *
 * Mobile: the navbar keeps its exact landing look (small logo +
 * gradient bell + hamburger, no background colour; site links,
 * toggle and profile live in its hamburger menu). The role sidebar
 * stays reachable through a "dashboard menu" button at the top of
 * the dashboard content area, opening the sidebar drawer — so the
 * navbar itself never changes between landing and dashboard.
 */
/**
 * Sidebar minimize/maximize (user rule, 2026-12-14 — EVERY role's
 * dashboard, not only admin): the desktop sidebar collapses to a
 * slim icon-only rail and expands back; the choice persists in
 * localStorage across reload/navigation (default expanded).
 * External-store pattern like the language choice: server snapshot
 * is expanded, so hydration never mismatches. The mobile drawer is
 * unaffected and always shows the full sidebar.
 */
const SIDEBAR_COLLAPSED_KEY = "bechakena-sidebar-collapsed";
let sidebarCollapsed: boolean | null = null;
const sidebarListeners = new Set<() => void>();

function readSidebarCollapsed(): boolean {
  try {
    return window.localStorage.getItem(SIDEBAR_COLLAPSED_KEY) === "1";
  } catch {
    return false;
  }
}

function subscribeSidebar(onChange: () => void): () => void {
  sidebarListeners.add(onChange);
  const onStorage = () => {
    sidebarCollapsed = readSidebarCollapsed();
    onChange();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    sidebarListeners.delete(onChange);
    window.removeEventListener("storage", onStorage);
  };
}

function getSidebarSnapshot(): boolean {
  sidebarCollapsed ??= readSidebarCollapsed();
  return sidebarCollapsed;
}

function setSidebarCollapsed(next: boolean) {
  sidebarCollapsed = next;
  try {
    window.localStorage.setItem(SIDEBAR_COLLAPSED_KEY, next ? "1" : "0");
  } catch {
    // Storage unavailable (private mode): choice lasts this session.
  }
  sidebarListeners.forEach((listener) => listener());
}

export function DashboardShell({ children }: { children: ReactNode }) {
  const { t } = useLanguage();
  const { user } = useAuth();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const closeGradientId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const menus = useDynamicSidebarMenus(user);
  const sidebarCollapsedState = useSyncExternalStore(
    subscribeSidebar,
    getSidebarSnapshot,
    () => false,
  );
  const drawerButtonRef = useRef<HTMLButtonElement>(null);

  // Escape closes the drawer and returns focus to its trigger button.
  useEffect(() => {
    if (!drawerOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setDrawerOpen(false);
        drawerButtonRef.current?.focus({ preventScroll: true });
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [drawerOpen]);

  return (
    <div className="min-h-screen bg-stone-50">
      <SiteHeader />

      <AuthGuard>
        {/*
          Dashboard container: same max-w-7xl as the main layout, with
          only LIGHT horizontal padding on desktop (lg:px-4, 16px) —
          the landing container's px-8 (32px) left too much empty
          space on the sidebar's left and the content's right, but
          flush edges (lg:px-0) did not look good either (user
          feedback 2026-12-13). Content (flex-1) takes the rest of
          the 7xl width. Mobile/tablet keep px-4/sm:px-6 since the
          sidebar is a drawer there and content needs its padding.
        */}
        <div className="mx-auto flex w-full max-w-7xl items-start px-4 sm:px-6 lg:px-4">
          {/*
            Desktop: this role's own sidebar, minimizable to a slim
            icon-only rail (all roles). Width animates smoothly
            (reduced-motion respected) and the content area takes
            the freed space — no gaps, no horizontal scrollbar.
          */}
          <aside
            id="dashboard-sidebar"
            className={cn(
              "sticky top-16 hidden h-[calc(100dvh-4rem)] shrink-0 overflow-y-auto overscroll-contain border-r border-emerald-900/10 bg-white/70 py-4 transition-[width,padding] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none lg:block",
              sidebarCollapsedState ? "w-[4.5rem] px-1.5" : "w-64 pr-3",
            )}
          >
            <div
              className={cn(
                "mb-3 flex items-center",
                sidebarCollapsedState ? "justify-center" : "justify-between pl-3.5",
              )}
            >
              {sidebarCollapsedState ? null : (
                <span className="truncate text-xs font-bold uppercase tracking-wide text-emerald-800">
                  {t.dashboards.sidebarLabel}
                </span>
              )}
              <button
                type="button"
                aria-label={
                  sidebarCollapsedState ? t.dashboards.sidebarExpand : t.dashboards.sidebarMinimize
                }
                aria-expanded={!sidebarCollapsedState}
                aria-controls="dashboard-sidebar"
                title={
                  sidebarCollapsedState ? t.dashboards.sidebarExpand : t.dashboards.sidebarMinimize
                }
                onClick={() => setSidebarCollapsed(!sidebarCollapsedState)}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-emerald-900/10 bg-white text-emerald-800 shadow-sm transition hover:bg-emerald-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  className={cn(
                    "h-5 w-5 transition-transform duration-300 motion-reduce:transition-none",
                    sidebarCollapsedState && "rotate-180",
                  )}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="m14 6-6 6 6 6" />
                  <path d="M20 6v12" opacity="0.45" />
                </svg>
              </button>
            </div>
            <DashboardSidebar menus={menus} collapsed={sidebarCollapsedState} />
          </aside>

          {/*
            Mobile: sidebar drawer (opened from the content area).
            The drawer sits ABOVE the sticky site navbar (z-50 > header
            z-40) and has its own fixed header row; only the menu list
            below that header scrolls. Previously the whole drawer
            scrolled under the transparent navbar (z-30, pt-20 only),
            so the first item ("ড্যাশবোর্ড/Dashboard") slid inside/
            under the navbar and was clipped — user feedback
            2026-12-13. Keep header shrink-0 + list flex-1 overflow
            so the first item is always fully visible.
          */}
          {/*
            Drawer stays mounted so BOTH opening and closing animate
            smoothly (user rule, 2026-12-13): panel slides in/out,
            backdrop fades. `inert` + visibility + pointer-events keep
            it unfocusable/unclickable while closed.
          */}
          <div
            inert={!drawerOpen}
            aria-hidden={!drawerOpen}
            className={cn(
              "fixed inset-0 z-50 transition-[visibility] lg:hidden",
              menuMotionClass,
              drawerOpen ? "visible" : "invisible pointer-events-none",
            )}
          >
            <button
              type="button"
              aria-label={t.nav.closeMenu}
              tabIndex={drawerOpen ? 0 : -1}
              className={cn(
                "absolute inset-0 bg-emerald-950/30 transition-opacity",
                menuMotionClass,
                drawerOpen ? "opacity-100" : "opacity-0",
              )}
              onClick={() => setDrawerOpen(false)}
            />
            <aside
              id="dashboard-sidebar-drawer"
              className={cn(
                "absolute inset-y-0 left-0 flex h-dvh w-72 max-w-[85vw] flex-col bg-white shadow-xl transition-transform will-change-transform",
                menuMotionClass,
                drawerOpen ? "translate-x-0" : "-translate-x-full",
              )}
            >
              <div className="flex shrink-0 items-center justify-between gap-3 border-b border-emerald-900/10 px-4 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
                <span className="text-base font-bold text-emerald-900">
                  {t.dashboards.sidebarLabel}
                </span>
                <button
                  type="button"
                  aria-label={t.nav.closeMenu}
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md transition hover:bg-emerald-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
                  onClick={() => setDrawerOpen(false)}
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    className="h-6 w-6"
                    fill="none"
                    stroke={`url(#${closeGradientId})`}
                    strokeWidth="2"
                    strokeLinecap="round"
                  >
                    <GradientDefs id={closeGradientId} />
                    <path d="M6 6l12 12M18 6L6 18" />
                  </svg>
                </button>
              </div>
              <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-3">
                <DashboardSidebar menus={menus} onNavigate={() => setDrawerOpen(false)} />
              </div>
              <div className="flex shrink-0 items-center justify-between gap-3 border-t border-emerald-900/10 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
                <span className="text-sm font-medium text-stone-700">{t.common.language}</span>
                <LanguageToggle />
              </div>
            </aside>
          </div>

          <main className="min-w-0 flex-1 py-4 sm:py-6 lg:py-8 lg:pl-6">
            <button
              ref={drawerButtonRef}
              type="button"
              className="mb-5 inline-flex items-center gap-2.5 rounded-xl border border-emerald-900/15 bg-white px-4 py-2.5 text-sm font-semibold text-emerald-900 shadow-sm transition hover:bg-emerald-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 lg:hidden"
              aria-expanded={drawerOpen}
              aria-controls="dashboard-sidebar-drawer"
              onClick={() => setDrawerOpen(true)}
            >
              <MenuIcon name="dashboard" />
              {t.dashboards.sidebarLabel}
            </button>
            {children}
          </main>
        </div>
      </AuthGuard>
    </div>
  );
}
