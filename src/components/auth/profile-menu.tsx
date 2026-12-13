"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { menuMotionClass } from "@/components/ui/motion";
import { useAuth } from "@/lib/auth/auth-context";
import { homeRouteForRole, type SessionUser } from "@/lib/auth/session";
import { routes } from "@/lib/constants/routes";
import { useLanguage } from "@/lib/i18n/language-context";
import { cn } from "@/lib/utils/cn";

/**
 * Navbar profile menu (logged-in state): avatar + name button, gradient-
 * highlighted dropdown (user rule, 2026-12-13) with প্রোফাইল /
 * ড্যাশবোর্ড / সেটিংস / লগআউট. The panel header carries the site
 * gradient with the user's name/role; items get gradient icon chips.
 * Smooth open/close with the shared menu motion; the panel stays
 * mounted (inert while closed) so closing animates too.
 */
export function ProfileMenu({ user, className }: { user: SessionUser; className?: string }) {
  const { logout } = useAuth();
  const { t } = useLanguage();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const handleLogout = async () => {
    setOpen(false);
    await logout();
    router.push(routes.home);
    router.refresh();
  };

  const itemClass =
    "flex w-full items-center gap-2.5 px-3 py-2.5 text-left text-sm font-medium text-stone-700 transition hover:bg-emerald-50 hover:text-emerald-800";

  const items = [
    { label: t.common.profile, href: routes.profile, icon: "user" },
    { label: t.common.dashboard, href: homeRouteForRole(user.role), icon: "grid" },
    { label: t.common.settings, href: routes.settings, icon: "gear" },
  ] as const;

  return (
    <div ref={rootRef} className={cn("relative", className)}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={`${t.common.profileMenu} — ${user.name}`}
        className="flex items-center gap-2 rounded-full py-1 pl-1 pr-3 transition hover:bg-emerald-50"
      >
        {user.imageUrl ? (
          <Image
            src={user.imageUrl}
            alt=""
            width={36}
            height={36}
            unoptimized
            className="h-9 w-9 shrink-0 rounded-full object-cover ring-1 ring-emerald-100"
          />
        ) : (
          <span
            aria-hidden="true"
            className="bk-arch flex h-9 w-9 shrink-0 items-center justify-center bg-gradient-to-br from-emerald-700 via-teal-600 to-amber-500 text-sm font-bold text-white"
          >
            {user.name.trim().charAt(0) || t.common.brandShort}
          </span>
        )}
        <span className="hidden max-w-28 truncate text-sm font-semibold text-stone-800 md:block">
          {user.name}
        </span>
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className={cn(
            "h-4 w-4 text-emerald-700 transition-transform",
            menuMotionClass,
            open && "rotate-180",
          )}
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      <div
        role="menu"
        aria-label={t.common.profile}
        aria-hidden={!open}
        inert={!open}
        className={cn(
          "absolute right-0 z-50 mt-2 w-60 origin-top-right overflow-hidden rounded-lg border border-emerald-900/10 bg-white shadow-xl shadow-emerald-900/10 transition-[transform,opacity,visibility]",
          menuMotionClass,
          open
            ? "visible translate-y-0 scale-100 opacity-100"
            : "invisible -translate-y-1 scale-[0.98] opacity-0",
        )}
      >
        {/* Gradient header highlight with the logged-in user's identity. */}
        <div className="flex items-center gap-3 bg-gradient-to-r from-emerald-700 via-teal-600 to-amber-500 px-4 py-3">
          {user.imageUrl ? (
            <Image
              src={user.imageUrl}
              alt=""
              width={40}
              height={40}
              unoptimized
              className="h-10 w-10 shrink-0 rounded-full object-cover ring-2 ring-white/70"
            />
          ) : (
            <span
              aria-hidden="true"
              className="bk-arch flex h-10 w-10 shrink-0 items-center justify-center bg-white/20 text-base font-bold text-white ring-2 ring-white/40"
            >
              {user.name.trim().charAt(0) || t.common.brandShort}
            </span>
          )}
          <span className="min-w-0 leading-tight">
            <span className="block truncate text-sm font-bold text-white">{user.name}</span>
            <span className="block text-xs font-medium text-white/85">
              {t.profilePage.roles[user.role]}
            </span>
          </span>
        </div>

        <div className="py-1.5">
          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className={itemClass}
              role="menuitem"
            >
              <span
                aria-hidden="true"
                className="bk-arch flex h-7 w-7 shrink-0 items-center justify-center bg-gradient-to-br from-emerald-600 via-teal-500 to-amber-400 text-white"
              >
                <ProfileItemIcon icon={item.icon} />
              </span>
              {item.label}
            </Link>
          ))}
          <button
            type="button"
            onClick={() => void handleLogout()}
            className={cn(itemClass, "text-red-700 hover:bg-red-50 hover:text-red-800")}
            role="menuitem"
          >
            <span
              aria-hidden="true"
              className="bk-arch flex h-7 w-7 shrink-0 items-center justify-center bg-gradient-to-br from-red-500 to-orange-400 text-white"
            >
              <ProfileItemIcon icon="logout" />
            </span>
            {t.common.logout}
          </button>
        </div>
      </div>
    </div>
  );
}

function ProfileItemIcon({ icon }: { icon: "user" | "grid" | "gear" | "logout" }) {
  const paths = {
    user: (
      <>
        <circle cx="12" cy="8" r="3.5" />
        <path d="M5 20c1.4-3.2 4-4.5 7-4.5s5.6 1.3 7 4.5" />
      </>
    ),
    grid: (
      <>
        <rect x="4" y="4" width="7" height="7" rx="1.5" />
        <rect x="13" y="4" width="7" height="7" rx="1.5" />
        <rect x="4" y="13" width="7" height="7" rx="1.5" />
        <rect x="13" y="13" width="7" height="7" rx="1.5" />
      </>
    ),
    gear: (
      <>
        <circle cx="12" cy="12" r="3" />
        <path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1" />
      </>
    ),
    logout: (
      <>
        <path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3" />
        <path d="M10 8l-4 4 4 4M6 12h11" />
      </>
    ),
  } as const;
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[icon]}
    </svg>
  );
}
