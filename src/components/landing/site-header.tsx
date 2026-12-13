"use client";

import Link from "next/link";
import { useState } from "react";

import { landingContainerClass } from "@/components/landing/landing-section";
import { landingContent, landingNavLinks } from "@/components/landing/landing-content";
import { ProfileMenu } from "@/components/auth/profile-menu";
import { NotificationBell } from "@/components/notifications/notification-bell";
import { useAuth } from "@/lib/auth/auth-context";
import { homeRouteForRole } from "@/lib/auth/session";
import { buttonClassName } from "@/components/ui/button";
import { sectionBackground } from "@/lib/config/section-theme";
import { routes } from "@/lib/constants/routes";
import { cn } from "@/lib/utils/cn";

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const { auth, brand, brandTagline } = landingContent;

  return (
    <header
      className="sticky top-0 z-40 border-b border-emerald-900/10 backdrop-blur"
      style={{ background: sectionBackground("header") }}
    >
      <div className={cn(landingContainerClass, "flex h-16 items-center justify-between gap-4")}>
        <Link href={routes.home} className="flex items-center gap-2.5" aria-label={`${brand} — হোম`}>
          <span
            aria-hidden="true"
            className="flex h-10 w-10 items-center justify-center bk-arch bg-emerald-700 text-lg font-bold text-white shadow-sm"
          >
            বে
          </span>
          <span className="leading-tight">
            <span className="block text-lg font-bold text-emerald-900">{brand}</span>
            <span className="hidden text-xs text-stone-500 sm:block">{brandTagline}</span>
          </span>
        </Link>

        <nav aria-label="প্রধান নেভিগেশন" className="hidden items-center gap-1 lg:flex">
          {landingNavLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="rounded-md px-3 py-2 text-sm font-medium text-stone-700 transition hover:bg-emerald-50 hover:text-emerald-800"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-2 sm:flex">
          <NotificationBell />
          {user ? (
            <ProfileMenu user={user} />
          ) : (
            <>
              <Link
                href={auth.login.href}
                className={buttonClassName("secondary", "px-5 py-2.5 font-semibold")}
              >
                {auth.login.label}
              </Link>
              <Link href={auth.register.href} className={buttonClassName("primary", "px-5 py-2.5")}>
                {auth.register.label}
              </Link>
            </>
          )}
        </div>

        <div className="flex items-center gap-1 lg:hidden">
          <NotificationBell className="sm:hidden" />
          {user ? <ProfileMenu user={user} className="sm:hidden" /> : null}
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-md text-stone-700 transition hover:bg-emerald-50"
          aria-expanded={menuOpen}
          aria-controls="landing-mobile-menu"
          aria-label={menuOpen ? "মেনু বন্ধ করুন" : "মেনু খুলুন"}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            {menuOpen ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>

      {menuOpen ? (
        <div id="landing-mobile-menu" className="border-t border-stone-100 bg-white lg:hidden">
          <nav aria-label="মোবাইল নেভিগেশন" className={cn(landingContainerClass, "flex flex-col gap-1 py-3")}>
            {landingNavLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="rounded-md px-3 py-2.5 text-sm font-medium text-stone-700 transition hover:bg-emerald-50 hover:text-emerald-800"
              >
                {link.label}
              </a>
            ))}
            {user ? (
              <div className="mt-2 flex flex-col gap-1 border-t border-stone-100 pt-3 sm:hidden">
                <Link
                  href={homeRouteForRole(user.role)}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-md px-3 py-2.5 text-sm font-medium text-stone-700 transition hover:bg-emerald-50 hover:text-emerald-800"
                >
                  ড্যাশবোর্ড
                </Link>
                <Link
                  href={routes.settings}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-md px-3 py-2.5 text-sm font-medium text-stone-700 transition hover:bg-emerald-50 hover:text-emerald-800"
                >
                  সেটিংস
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    void logout();
                  }}
                  className="rounded-md px-3 py-2.5 text-left text-sm font-medium text-red-700 transition hover:bg-red-50"
                >
                  লগআউট
                </button>
              </div>
            ) : (
              <div className="mt-2 flex gap-2 sm:hidden">
                <Link href={auth.login.href} className={buttonClassName("secondary", "flex-1 py-2.5 font-semibold")}>
                  {auth.login.label}
                </Link>
                <Link href={auth.register.href} className={buttonClassName("primary", "flex-1 py-2.5")}>
                  {auth.register.label}
                </Link>
              </div>
            )}
          </nav>
        </div>
      ) : null}
    </header>
  );
}
