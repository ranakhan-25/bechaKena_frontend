"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { menuMotionClass } from "@/components/ui/motion";
import { useAuth } from "@/lib/auth/auth-context";
import { homeRouteForRole, settingsRouteForRole, type SessionUser } from "@/lib/auth/session";
import { routes } from "@/lib/constants/routes";
import { useLanguage } from "@/lib/i18n/language-context";
import { cn } from "@/lib/utils/cn";

/**
 * Navbar profile menu (logged-in state): the navbar button shows ONLY
 * the profile image — no name (user rule, 2026-12-13); without an
 * image (or if it fails to load) it shows the first letter of the
 * name on the gradient avatar. Gradient-highlighted dropdown with
 * প্রোফাইল / ড্যাশবোর্ড / সেটিংস / লগআউট; the panel header carries
 * the site gradient with the user's name/role; items get gradient
 * icon chips. Smooth open/close with the shared menu motion; the
 * panel stays mounted (inert while closed) so closing animates too.
 */

/** First grapheme of the name (Bangla-safe), uppercased for Latin. */
function nameInitial(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return "";
  const segmenter =
    typeof Intl !== "undefined" && "Segmenter" in Intl
      ? new Intl.Segmenter(undefined, { granularity: "grapheme" })
      : null;
  const first = segmenter
    ? (segmenter.segment(trimmed)[Symbol.iterator]().next().value?.segment ?? "")
    : (Array.from(trimmed)[0] ?? "");
  return first.toLocaleUpperCase();
}

function Avatar({
  user,
  sizeClass,
  textClass,
  ringClass,
  fallbackText,
}: {
  user: SessionUser;
  sizeClass: string;
  textClass: string;
  ringClass: string;
  fallbackText: string;
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showImage = Boolean(user.imageUrl) && failedSrc !== user.imageUrl;

  if (showImage) {
    return (
      <Image
        src={user.imageUrl as string}
        alt=""
        width={40}
        height={40}
        unoptimized
        onError={() => setFailedSrc(user.imageUrl ?? null)}
        className={cn(sizeClass, "shrink-0 rounded-full object-cover", ringClass)}
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className={cn(
        "bk-arch flex shrink-0 items-center justify-center bg-gradient-to-br from-emerald-700 via-teal-600 to-amber-500 font-bold text-white",
        sizeClass,
        textClass,
        ringClass,
      )}
    >
      {nameInitial(user.name) || fallbackText}
    </span>
  );
}
export function ProfileMenu({
  user,
  className,
  align = "right",
}: {
  user: SessionUser;
  className?: string;
  align?: "left" | "right";
}) {
  const { logoutToLogin } = useAuth();
  const { t } = useLanguage();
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
    await logoutToLogin();
  };

  const itemClass =
    "flex w-full items-center gap-2.5 px-3 py-2.5 text-left text-sm font-medium text-stone-700 transition hover:bg-emerald-50 hover:text-emerald-800";

  const items = [
    { label: t.common.profile, href: routes.profile, icon: "user" },
    { label: t.common.dashboard, href: homeRouteForRole(user.role), icon: "grid" },
    // Personal সেটিংস for every user (own font/colour only);
    // Admin Settings CMS separate, admin only (2026-12-16).
    { label: t.dashboards.menu.settings, href: settingsRouteForRole(user.role), icon: "gear" as const },
    ...(user.role === "ADMIN"
      ? [{
          label: t.dashboards.menu.adminSettings,
          href: routes.adminSettings,
          icon: "gear" as const,
        }]
      : []),
  ] as const;

  return (
    <div ref={rootRef} className={cn("relative", className)}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={`${t.common.profileMenu} — ${user.name}`}
        className="flex items-center rounded-full p-0.5 transition hover:bg-emerald-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
      >
        <Avatar
          user={user}
          sizeClass="h-9 w-9"
          textClass="text-sm"
          ringClass="ring-1 ring-emerald-100"
          fallbackText={t.common.brandShort}
        />
      </button>

      <div
        role="menu"
        aria-label={t.common.profile}
        aria-hidden={!open}
        inert={!open}
        className={cn(
          "absolute z-50 mt-2 w-60 overflow-hidden rounded-lg border border-emerald-900/10 bg-white shadow-xl shadow-emerald-900/10 transition-[transform,opacity,visibility]",
          align === "left" ? "left-0 origin-top-left" : "right-0 origin-top-right",
          menuMotionClass,
          open
            ? "visible translate-y-0 scale-100 opacity-100"
            : "invisible -translate-y-1 scale-[0.98] opacity-0",
        )}
      >
        {/* Gradient header highlight with the logged-in user's identity. */}
        <div className="flex items-center gap-3 bg-gradient-to-r from-emerald-700 via-teal-600 to-amber-500 px-4 py-3">
          <Avatar
            user={user}
            sizeClass="h-10 w-10"
            textClass="text-base"
            ringClass="ring-2 ring-white/70"
            fallbackText={t.common.brandShort}
          />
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
