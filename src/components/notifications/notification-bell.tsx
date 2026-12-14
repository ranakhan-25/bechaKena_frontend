"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useId } from "react";

import { GradientDefs } from "@/components/ui/gradient-defs";

import { notificationsService } from "@/lib/api/project-api";
import { useAuth } from "@/lib/auth/auth-context";
import { useLanguage } from "@/lib/i18n/language-context";
import { routes } from "@/lib/constants/routes";
import { cn } from "@/lib/utils/cn";


/**
 * Reusable navbar notification bell (global component).
 * Click -> /notifications section with ALL notifications.
 * Unread badge shows only when count > 0 (১/২/৩…, cap ৯৯+/99+).
 * Personal per account (user rule, 2026-12-14): the query is keyed
 * by the logged-in account UUID and only runs when logged in, so
 * switching role accounts can never show another account's count.
 * Refetches every 30s and on window focus (no Socket.IO yet).
 */
export function NotificationBell({
  className,
  iconClassName = "h-6 w-6",
}: {
  className?: string;
  iconClassName?: string;
}) {
  const gradientId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const { t, formatNumber } = useLanguage();
  const { user } = useAuth();
  const { data } = useQuery({
    queryKey: ["notifications", user?.id],
    queryFn: notificationsService.list,
    enabled: Boolean(user),
    retry: false,
    staleTime: 15_000,
    refetchInterval: 30_000,
    refetchOnWindowFocus: true,
  });
  const unreadCount = data?.unreadCount ?? 0;

  return (
    <Link
      href={routes.notifications}
      aria-label={
        unreadCount > 0
          ? t.notificationsPage.unread(formatNumber(unreadCount))
          : t.common.notifications
      }
      className={cn(
        "relative inline-flex h-10 w-10 items-center justify-center rounded-full text-stone-700 transition hover:bg-emerald-50 hover:text-emerald-800",
        className,
      )}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className={iconClassName}
        fill="none"
        stroke={`url(#${gradientId})`}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <GradientDefs id={gradientId} />
        <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
        <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
      </svg>
      {unreadCount > 0 ? (
        <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-500 px-1 text-[11px] font-bold leading-none text-white">
          {unreadCount > 99 ? `${formatNumber(99)}+` : formatNumber(unreadCount)}
        </span>
      ) : null}
    </Link>
  );
}
