"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { useAuth } from "@/lib/auth/auth-context";
import { useLanguage } from "@/lib/i18n/language-context";
import { homeRouteForRole, type SessionUser } from "@/lib/auth/session";
import { routes } from "@/lib/constants/routes";
import { cn } from "@/lib/utils/cn";

/**
 * Navbar profile menu (logged-in state): avatar initial + name,
 * dropdown with exactly ড্যাশবোর্ড / সেটিংস / লগআউট.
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
    "block w-full px-4 py-2.5 text-left text-sm font-medium text-stone-700 transition hover:bg-emerald-50 hover:text-emerald-800";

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
            className="bk-arch flex h-9 w-9 shrink-0 items-center justify-center bg-emerald-700 text-sm font-bold text-white"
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
          className="h-4 w-4 text-stone-500"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {open ? (
        <div
          role="menu"
          aria-label={t.common.profile}
          className="absolute right-0 z-50 mt-2 w-52 overflow-hidden rounded-2xl border border-emerald-900/10 bg-white py-1.5 shadow-xl shadow-emerald-900/10"
        >
          <Link
            href={homeRouteForRole(user.role)}
            onClick={() => setOpen(false)}
            className={itemClass}
            role="menuitem"
          >
            {t.common.dashboard}
          </Link>
          <Link
            href={routes.settings}
            onClick={() => setOpen(false)}
            className={itemClass}
            role="menuitem"
          >
            {t.common.settings}
          </Link>
          <button
            type="button"
            onClick={() => void handleLogout()}
            className={cn(itemClass, "text-red-700 hover:bg-red-50 hover:text-red-800")}
            role="menuitem"
          >
            {t.common.logout}
          </button>
        </div>
      ) : null}
    </div>
  );
}
