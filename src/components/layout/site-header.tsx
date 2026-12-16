"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState, type CSSProperties } from "react";

import { landingContainerClass } from "@/components/landing/landing-section";
import {
  landingContentByLanguage,
  landingNavLinksByLanguage,
} from "@/components/landing/landing-content";
import { BrandLogo } from "@/components/layout/brand-logo";
import { DesktopNavDropdown, MobileNavSubmenu } from "@/components/layout/nav-dropdown";
import { LanguageToggle } from "@/components/i18n/language-toggle";
import { ProfileMenu } from "@/components/auth/profile-menu";
import { NotificationBell } from "@/components/notifications/notification-bell";
import { MessageIcon } from "@/components/messages/message-icon";
import { buttonClassName } from "@/components/ui/button";
import { GradientDefs } from "@/components/ui/gradient-defs";
import { menuMotionClass } from "@/components/ui/motion";
import { useAuth } from "@/lib/auth/auth-context";
import { homeRouteForRole, settingsRouteForRole } from "@/lib/auth/session";
import { useLogoContactContent } from "@/lib/config/landing-settings";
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
 * - Desktop: nav links (Shop is a dropdown: all products / all
 *   businesses / markets), বাংলা/EN toggle, notification bell, and
 *   only a login button (no registration button — registration is
 *   linked from the login page); after login, profile dropdown instead.
 * - Mobile: the top bar has NO background colour and shows ONLY a
 *   small logo, a small notification bell and a hamburger icon.
 *   Everything else (nav links with the Shop submenu, toggle, login /
 *   profile items) lives inside the hamburger menu. Navbar icons use
 *   gradient colour.
 */
export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const hamburgerGradientId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const { user, logoutToLogin } = useAuth();
  const { language, t } = useLanguage();
  const { auth, brand } = landingContentByLanguage[language];
  const logoContact = useLogoContactContent();
  const landingNavLinks = landingNavLinksByLanguage[language];
  const pathname = usePathname();
  // Every navbar menu is its own route now, so the current menu can be
  // highlighted (home matches only "/" exactly).
  const isActiveLink = (href: string) =>
    href === routes.home ? pathname === routes.home : pathname === href;
  const closeMenu = () => setMenuOpen(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  // Escape closes the mobile menu and returns focus to the hamburger.
  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuButtonRef.current?.focus({ preventScroll: true });
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  const mobileItemClass =
    "rounded-md px-3 py-2.5 text-sm font-medium text-stone-700 transition hover:bg-emerald-50 hover:text-emerald-800";

  return (
    <header
      className="sticky top-0 z-40 bg-transparent lg:border-b lg:border-emerald-900/10 lg:bg-[var(--bk-header-bg)] lg:backdrop-blur"
      style={{ "--bk-header-bg": sectionBackground("header") } as CSSProperties}
    >
      <div
        className={cn(
          landingContainerClass,
          "flex h-14 items-center justify-between gap-4 lg:h-16",
        )}
      >
        {/* Mobile (user, 2026-12-14): NO logo in the top bar — only a
            small profile icon; bell + hamburger stay on the right.
            Desktop keeps the image logo. */}
        <div className="flex items-center lg:hidden">
          {user ? (
            <ProfileMenu user={user} align="left" />
          ) : (
            <Link
              href={auth.login.href}
              onClick={closeMenu}
              aria-label={auth.login.label}
              className="flex h-10 w-10 items-center justify-center rounded-full transition hover:bg-emerald-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="h-6 w-6"
                fill="none"
                stroke="url(#bk-mobile-profile-gradient)"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <GradientDefs id="bk-mobile-profile-gradient" />
                <circle cx="12" cy="8" r="4" />
                <path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5" />
              </svg>
            </Link>
          )}
        </div>
        <Link
          href={routes.home}
          onClick={closeMenu}
          className="hidden items-center gap-2.5 lg:flex"
          aria-label={`${brand} — ${t.common.home}`}
        >
          <BrandLogo
            src={logoContact.navbarLogo}
            brand={brand}
            width={240}
            height={60}
            priority
            className="h-12 w-auto max-w-[200px] object-contain lg:h-14 lg:max-w-[240px]"
          />
        </Link>

        <nav aria-label={t.nav.main} className="hidden items-center gap-1 lg:flex">
          {landingNavLinks.map((link) =>
            link.children ? (
              <DesktopNavDropdown
                key={link.href}
                label={link.label}
                items={link.children}
                menuLabel={t.nav.shopMenu}
              />
            ) : (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActiveLink(link.href) ? "page" : undefined}
                className={cn(
                  "rounded-md px-3 py-2 text-sm font-medium text-stone-700 transition hover:bg-emerald-50 hover:text-emerald-800",
                  isActiveLink(link.href) && "bg-emerald-50 font-semibold text-emerald-800",
                )}
              >
                {link.label}
              </Link>
            ),
          )}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          <LanguageToggle />
          <MessageIcon /><NotificationBell />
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
          <MessageIcon className="h-9 w-9 text-base" /><NotificationBell className="h-9 w-9" iconClassName="h-5 w-5" />
          <button
            ref={menuButtonRef}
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
              <path
                d="M4 7h16M4 12h16M4 17h16"
                className={cn(
                  "origin-center transition-[opacity,transform]",
                  menuMotionClass,
                  menuOpen ? "rotate-90 opacity-0" : "rotate-0 opacity-100",
                )}
                style={{ transformBox: "fill-box" }}
              />
              <path
                d="M6 6l12 12M18 6L6 18"
                className={cn(
                  "origin-center transition-[opacity,transform]",
                  menuMotionClass,
                  menuOpen ? "rotate-0 opacity-100" : "-rotate-90 opacity-0",
                )}
                style={{ transformBox: "fill-box" }}
              />
            </svg>
          </button>
        </div>
      </div>

      {/*
        Mobile menu stays mounted so BOTH opening and closing animate
        smoothly (user rule, 2026-12-13): height via grid-template-rows
        0fr -> 1fr, plus fade/slide. `inert` + visibility keep it
        unfocusable/unclickable while closed. Desktop never shows it.
      */}
      <div
        id="landing-mobile-menu"
        inert={!menuOpen}
        aria-hidden={!menuOpen}
        className={cn(
          "grid transition-[grid-template-rows,opacity,visibility] lg:hidden",
          menuMotionClass,
          menuOpen ? "visible grid-rows-[1fr] opacity-100" : "invisible grid-rows-[0fr] opacity-0",
        )}
      >
        <div className="min-h-0 overflow-hidden">
          <div
            className={cn(
              "max-h-[calc(100dvh-3.5rem)] overflow-y-auto overscroll-contain border-t border-stone-100 bg-white transition-transform",
              menuMotionClass,
              menuOpen ? "translate-y-0" : "-translate-y-2",
            )}
          >
            <nav
              aria-label={t.nav.mobile}
              className={cn(landingContainerClass, "flex flex-col gap-1 py-3")}
            >
              {landingNavLinks.map((link) =>
                link.children ? (
                  <MobileNavSubmenu
                    key={link.href}
                    label={link.label}
                    items={link.children}
                    menuLabel={t.nav.shopMenu}
                    parentOpen={menuOpen}
                    itemClass={mobileItemClass}
                    onNavigate={closeMenu}
                  />
                ) : (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={closeMenu}
                    aria-current={isActiveLink(link.href) ? "page" : undefined}
                    className={cn(
                      mobileItemClass,
                      isActiveLink(link.href) && "bg-emerald-50 font-semibold text-emerald-800",
                    )}
                  >
                    {link.label}
                  </Link>
                ),
              )}

              <div className="mt-2 flex items-center justify-between gap-3 border-t border-stone-100 px-3 pt-3">
                <span className="text-sm font-medium text-stone-700">{t.common.language}</span>
                <LanguageToggle />
              </div>

              <Link href={routes.notifications} onClick={closeMenu} className={mobileItemClass}>
                {t.common.notifications}
              </Link>

              {user ? (
                <div className="mt-1 flex flex-col gap-1 border-t border-stone-100 pt-2">
                  {/* Gradient profile highlight (same as desktop dropdown). */}
                  <div className="mb-1 flex items-center gap-3 rounded-lg bg-gradient-to-r from-emerald-700 via-teal-600 to-amber-500 px-3 py-2.5">
                    <span
                      aria-hidden="true"
                      className="bk-arch flex h-9 w-9 shrink-0 items-center justify-center bg-white/20 text-sm font-bold text-white ring-2 ring-white/40"
                    >
                      {user.name.trim().charAt(0) || t.common.brandShort}
                    </span>
                    <span className="min-w-0 leading-tight">
                      <span className="block truncate text-sm font-bold text-white">
                        {user.name}
                      </span>
                      <span className="block text-xs font-medium text-white/85">
                        {t.profilePage.roles[user.role]}
                      </span>
                    </span>
                  </div>
                  <Link href={routes.profile} onClick={closeMenu} className={mobileItemClass}>
                    {t.common.profile}
                  </Link>
                  <Link
                    href={homeRouteForRole(user.role)}
                    onClick={closeMenu}
                    className={mobileItemClass}
                  >
                    {t.common.dashboard}
                  </Link>
                  {user.role === "ADMIN" ? (
                    <Link
                      href={settingsRouteForRole(user.role)}
                      onClick={closeMenu}
                      className={mobileItemClass}
                    >
                      {t.dashboards.menu.adminSettings}
                    </Link>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => {
                      closeMenu();
                      void logoutToLogin();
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
        </div>
      </div>
    </header>
  );
}
