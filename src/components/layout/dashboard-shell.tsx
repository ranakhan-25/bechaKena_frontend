"use client";

import { useState, type ReactNode } from "react";

import { AuthGuard } from "@/components/auth/auth-guard";
import { MenuIcon } from "@/components/dashboard/menu-icon";
import { landingContainerClass } from "@/components/landing/landing-section";
import { DashboardSidebar } from "@/components/layout/dashboard-sidebar";
import { SiteHeader } from "@/components/layout/site-header";
import { useAuth } from "@/lib/auth/auth-context";
import { dashboardConfigByRole } from "@/lib/config/dashboard-menus";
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
export function DashboardShell({ children }: { children: ReactNode }) {
  const { t } = useLanguage();
  const { user } = useAuth();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const menus = user ? dashboardConfigByRole[user.role].menus : [];

  return (
    <div className="min-h-screen bg-stone-50">
      <SiteHeader />

      <AuthGuard>
        <div className={cn(landingContainerClass, "flex items-start")}>
          {/* Desktop: this role's own sidebar */}
          <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-64 shrink-0 overflow-y-auto border-r border-emerald-900/10 bg-white/70 py-5 pr-3 lg:block">
            <DashboardSidebar menus={menus} />
          </aside>

          {/* Mobile: sidebar drawer (opened from the content area) */}
          {drawerOpen ? (
            <div className="fixed inset-0 z-30 lg:hidden">
              <button
                type="button"
                aria-label={t.nav.closeMenu}
                className="absolute inset-0 bg-emerald-950/30"
                onClick={() => setDrawerOpen(false)}
              />
              <aside
                id="dashboard-sidebar-drawer"
                className="absolute inset-y-0 left-0 w-72 max-w-[85vw] overflow-y-auto bg-white px-3 pb-5 pt-20 shadow-xl"
              >
                <DashboardSidebar menus={menus} onNavigate={() => setDrawerOpen(false)} />
              </aside>
            </div>
          ) : null}

          <main className="min-w-0 flex-1 py-6 lg:py-8 lg:pl-6">
            <button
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
