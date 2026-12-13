"use client";

import Link from "next/link";
import { useId, useState, type CSSProperties } from "react";

import { landingContainerClass } from "@/components/landing/landing-section";
import {
  landingContentByLanguage,
  landingNavLinksByLanguage,
} from "@/components/landing/landing-content";
import { LanguageToggle } from "@/components/i18n/language-toggle";
import { ProfileMenu } from "@/components/auth/profile-menu";
import { NotificationBell } from "@/components/notifications/notification-bell";
import { buttonClassName } from "@/components/ui/button";
import { GradientDefs } from "@/components/ui/gradient-defs";
import { useAuth } from "@/lib/auth/auth-context";
import { homeRouteForRole } from "@/lib/auth/session";
import { sectionBackground } from "@/lib/config/section-theme";
import { routes } from "@/lib/constants/routes";
import { useLanguage } from "@/lib/i18n/language-context";
import { cn } from "@/lib/utils/cn";

/**
 * THE site navbar — one shared component for the landing page AND the
 * dashboard (user rule, 2026-12-13: dashboard-এ same navbar-ই থাকবে).
 * Never copy/fork this markup for a page; render <SiteHeader />.
 *
 * Navbar rules (2026-12-13):
 * - Desktop: nav links, বাংলা/EN toggle, notification bell, and only a
 *   login button (no registration button — registration is linked from
 *   the login page); after login, profile dropdown instead.
 * - Mobile: the top bar has NO background colour and shows ONLY a
 *   small logo, a small notification bell and a hamburger icon.
 *   Everything else (nav links, toggle, login / profile items) lives
 *   inside the hamburger menu. Navbar icons use gradient colour.
 */
export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const hamburgerGradientId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const { user, logout } = useAuth();
  const { language, t } = useLanguage();
  const { auth, brand, brandTagline } = landingContentByLanguage[language];
  const landingNavLinks = landingNavLinksByLanguage[language];
  const closeMenu = () => setMenuOpen(false);

  const mobileItemClass =
    "rounded-md px-3 py-2.5 text-sm font-medium text-stone-700 transition hover:bg-emerald-50 hover:text-emerald-800";

  return (
    <header
      className="sticky top-0 z-40 bg-transparent lg:border-b lg:border-emerald-900/10 lg:bg-[var(--bk-header-bg)] lg:backdrop-blur"
      style={
        { "--bk-header-bg": sectionBackground("header") } as CSSProperties
      }
    >
      <div
        className={cn(
          landingContainerClass,
          "flex h-14 items-center justify-between gap-4 lg:h-16",
        )}
      >
        <Link
          href={routes.home}
          onClick={closeMenu}
          className="flex items-center gap-2.5"
          aria-label={`${brand} — ${t.common.home}`}
        >
          <span
            aria-hidden="true"
            className="bk-arch flex h-8 w-8 items-center justify-center bg-gradient-to-br from-emerald-700 via-teal-600 to-amber-500 text-base font-bold text-white shadow-sm lg:h-10 lg:w-10 lg:text-lg"
          >
            {t.common.brandShort}
          </span>
          <span className="leading-tight">
            <span className="block text-base font-bold text-emerald-900 lg:text-lg">
              {brand}
            </span>
            <span className="hidden text-xs text-stone-500 lg:block">{brandTagline}</span>
          </span>
        </Link>

        <nav aria-label={t.nav.main} className="hidden items-center gap-1 lg:flex">
          {landingNavLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-md px-3 py-2 text-sm font-medium text-stone-700 transition hover:bg-emerald-50 hover:text-emerald-800"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <LanguageToggle />
          <NotificationBell />
          {user ? (
            <ProfileMenu user={user} />
          ) : (
            <Link
              href={auth.login.href}
              className={buttonClassName("primary", "px-5 py-2.5 font-semibold")}
            >
              {auth.login.label}
            </Link>
          )}
        </div>

        <div className="flex items-center gap-1 lg:hidden">
          <NotificationBell className="h-9 w-9" iconClassName="h-5 w-5" />
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-md transition hover:bg-emerald-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
            aria-expanded={menuOpen}
            aria-controls="landing-mobile-menu"
            aria-label={menuOpen ? t.nav.closeMenu : t.nav.openMenu}
            onClick={() => setMenuOpen((open) => !open)}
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
              {menuOpen ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>

      {menuOpen ? (
        <div
          id="landing-mobile-menu"
          className="max-h-[calc(100dvh-3.5rem)] overflow-y-auto overscroll-contain border-t border-stone-100 bg-white lg:hidden"
        >
          <nav
            aria-label={t.nav.mobile}
            className={cn(landingContainerClass, "flex flex-col gap-1 py-3")}
          >
            {landingNavLinks.map((link) => (
              <Link key={link.href} href={link.href} onClick={closeMenu} className={mobileItemClass}>
                {link.label}
              </Link>
            ))}

            <div className="mt-2 flex items-center justify-between gap-3 border-t border-stone-100 px-3 pt-3">
              <span className="text-sm font-medium text-stone-700">{t.common.language}</span>
              <LanguageToggle />
            </div>

            <Link
              href={routes.notifications}
              onClick={closeMenu}
              className={mobileItemClass}
            >
              {t.common.notifications}
            </Link>

            {user ? (
              <div className="mt-1 flex flex-col gap-1 border-t border-stone-100 pt-2">
                <Link
                  href={homeRouteForRole(user.role)}
                  onClick={closeMenu}
                  className={mobileItemClass}
                >
                  {t.common.dashboard}
                </Link>
                <Link href={routes.settings} onClick={closeMenu} className={mobileItemClass}>
                  {t.common.settings}
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    closeMenu();
                    void logout();
                  }}
                  className="rounded-md px-3 py-2.5 text-left text-sm font-medium text-red-700 transition hover:bg-red-50"
                >
                  {t.common.logout}
                </button>
              </div>
            ) : (
              <div className="mt-2 border-t border-stone-100 pt-3">
                <Link
                  href={auth.login.href}
                  onClick={closeMenu}
                  className={buttonClassName("primary", "w-full py-2.5 font-semibold")}
                >
                  {auth.login.label}
                </Link>
              </div>
            )}
          </nav>
        </div>
      ) : null}
    </header>
  );
}
