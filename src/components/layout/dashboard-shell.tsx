"use client";

import Link from "next/link";
import { useId, useState, type CSSProperties, type ReactNode } from "react";

import { AuthGuard } from "@/components/auth/auth-guard";
import { ProfileMenu } from "@/components/auth/profile-menu";
import { LanguageToggle } from "@/components/i18n/language-toggle";
import { DashboardSidebar } from "@/components/layout/dashboard-sidebar";
import { NotificationBell } from "@/components/notifications/notification-bell";
import { GradientDefs } from "@/components/ui/gradient-defs";
import { useAuth } from "@/lib/auth/auth-context";
import { dashboardConfigByRole } from "@/lib/config/dashboard-menus";
import { sectionBackground } from "@/lib/config/section-theme";
import { routes } from "@/lib/constants/routes";
import { useLanguage } from "@/lib/i18n/language-context";

/**
 * Shared dashboard shell: top navbar consistent with the landing site
 * navbar (logo, gradient notification bell, বাংলা/EN toggle, profile
 * dropdown) + the logged-in role's OWN sidebar. Each role dashboard
 * renders inside this shell with its own menus — never another role's.
 * Mobile: small logo + bell + profile + hamburger opening the sidebar
 * drawer; no black background anywhere.
 */
export function DashboardShell({ children }: { children: ReactNode }) {
  const { t } = useLanguage();
  const { user } = useAuth();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const hamburgerGradientId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const menus = user ? dashboardConfigByRole[user.role].menus : [];

  return (
    <div className="min-h-screen bg-stone-50">
      <header
        className="sticky top-0 z-40 border-b border-emerald-900/10 backdrop-blur"
        style={{ background: sectionBackground("header") } as CSSProperties}
      >
        <div className="mx-auto flex h-14 w-full max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6 lg:h-16">
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="inline-flex h-10 w-10 items-center justify-center rounded-md transition hover:bg-emerald-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 lg:hidden"
              aria-expanded={drawerOpen}
              aria-controls="dashboard-sidebar-drawer"
              aria-label={drawerOpen ? t.nav.closeMenu : t.nav.openMenu}
              onClick={() => setDrawerOpen((open) => !open)}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="h-6 w-6"
                fill="none"
                stroke={`url(#${hamburgerGradientId})`}
                strokeWidth="2"
                strokeLinecap="round"
              >
                <GradientDefs id={hamburgerGradientId} />
                {drawerOpen ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
              </svg>
            </button>
            <Link
              href={routes.home}
              className="flex items-center gap-2.5"
              aria-label={`${t.common.brand} — ${t.common.home}`}
            >
              <span
                aria-hidden="true"
                className="bk-arch flex h-8 w-8 items-center justify-center bg-gradient-to-br from-emerald-700 via-teal-600 to-amber-500 text-base font-bold text-white shadow-sm lg:h-10 lg:w-10 lg:text-lg"
              >
                {t.common.brandShort}
              </span>
              <span className="leading-tight">
                <span className="block text-base font-bold text-emerald-900 lg:text-lg">
                  {t.common.brand}
                </span>
                <span className="hidden text-xs text-stone-500 lg:block">{t.common.brandTagline}</span>
              </span>
            </Link>
            <span className="ml-2 hidden rounded-full bg-gradient-to-r from-emerald-700 via-teal-600 to-amber-500 px-3 py-1 text-xs font-bold text-white sm:block">
              {t.dashboards.title}
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <span className="hidden md:block">
              <LanguageToggle />
            </span>
            <NotificationBell className="h-9 w-9 sm:h-10 sm:w-10" iconClassName="h-5 w-5 sm:h-6 sm:w-6" />
            {user ? <ProfileMenu user={user} /> : null}
          </div>
        </div>
      </header>

      <AuthGuard>
        <div className="mx-auto flex w-full max-w-[1440px] items-start">
          {/* Desktop: this role's own sidebar */}
          <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-64 shrink-0 overflow-y-auto border-r border-emerald-900/10 bg-white/70 px-3 py-5 lg:block">
            <DashboardSidebar menus={menus} />
          </aside>

          {/* Mobile: sidebar drawer */}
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
                className="absolute inset-y-0 left-0 w-72 max-w-[85vw] overflow-y-auto bg-white px-3 py-5 shadow-xl"
              >
                <DashboardSidebar menus={menus} onNavigate={() => setDrawerOpen(false)} />
                <div className="mt-4 flex items-center justify-between gap-3 border-t border-stone-100 px-3 pt-4 md:hidden">
                  <span className="text-sm font-medium text-stone-700">{t.common.language}</span>
                  <LanguageToggle />
                </div>
              </aside>
            </div>
          ) : null}

          <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:py-8">{children}</main>
        </div>
      </AuthGuard>
    </div>
  );
}
