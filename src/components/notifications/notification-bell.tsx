"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";

import { notificationsService } from "@/lib/api/notifications";
import { routes } from "@/lib/constants/routes";
import { cn } from "@/lib/utils/cn";

const banglaDigits = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
const toBanglaNumber = (value: number) =>
  String(value).replace(/\d/g, (digit) => banglaDigits[Number(digit)]);

/**
 * Reusable navbar notification bell (global component).
 * Click -> /notifications section with ALL notifications.
 * Unread badge shows only when count > 0. Backend not live yet ->
 * count stays 0 and the page shows the honest empty state.
 */
export function NotificationBell({ className }: { className?: string }) {
  const { data } = useQuery({
    queryKey: ["notifications"],
    queryFn: notificationsService.list,
    retry: false,
    staleTime: 30_000,
  });
  const unreadCount = data?.unreadCount ?? 0;

  return (
    <Link
      href={routes.notifications}
      aria-label={
        unreadCount > 0
          ? `নোটিফিকেশন, ${toBanglaNumber(unreadCount)}টি অপঠিত`
          : "নোটিফিকেশন"
      }
      className={cn(
        "relative inline-flex h-10 w-10 items-center justify-center rounded-full text-stone-700 transition hover:bg-emerald-50 hover:text-emerald-800",
        className,
      )}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="h-6 w-6"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
        <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
      </svg>
      {unreadCount > 0 ? (
        <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-500 px-1 text-[11px] font-bold leading-none text-white">
          {toBanglaNumber(unreadCount > 99 ? 99 : unreadCount)}
        </span>
      ) : null}
    </Link>
  );
}
