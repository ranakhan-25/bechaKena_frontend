"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";

import { notificationsService } from "@/lib/api/notifications";
import { useLanguage } from "@/lib/i18n/language-context";
import type { AppNotification } from "@/types/notifications";

/**
 * Full notifications list for the /notifications section.
 * Backend not live yet -> honest Bangla empty state, no fake items.
 * Real-time updates will invalidate the same query key later.
 */
export function NotificationsList() {
  const { language, t } = useLanguage();
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ["notifications"],
    queryFn: notificationsService.list,
    retry: false,
    staleTime: 30_000,
  });
  const items = data?.items ?? [];

  const markRead = async (item: AppNotification) => {
    if (item.isRead) return;
    try {
      await notificationsService.markRead(item.id);
    } catch {
      // Refetch below restores server truth.
    }
    void queryClient.invalidateQueries({ queryKey: ["notifications"] });
  };

  if (isLoading) {
    return (
      <p className="py-12 text-center text-stone-500">{t.common.loading}</p>
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border-2 border-dashed border-emerald-200 bg-emerald-50/50 px-6 py-14 text-center">
        <p className="text-lg font-semibold text-stone-800">
          {t.notificationsPage.emptyTitle}
        </p>
        <p className="mt-2 text-sm leading-relaxed text-stone-500">
          {t.notificationsPage.emptyDescription}
        </p>
      </div>
    );
  }

  return (
    <ul className="overflow-hidden rounded-2xl border border-emerald-900/10 bg-white">
      {items.map((item) => {
        const content = (
          <span className="flex items-start gap-3">
            {!item.isRead ? (
              <span
                aria-hidden="true"
                className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-amber-500"
              />
            ) : (
              <span aria-hidden="true" className="mt-1.5 h-2.5 w-2.5 shrink-0" />
            )}
            <span>
              <span className="block font-semibold text-stone-900">
                {item.title}
              </span>
              <span className="mt-0.5 block leading-relaxed text-stone-600">
                {item.message}
              </span>
              <span className="mt-1 block text-xs text-stone-400">
                {new Date(item.createdAt).toLocaleString(language === "bn" ? "bn-BD" : "en-GB")}
              </span>
            </span>
          </span>
        );
        return (
          <li key={item.id} className="border-b border-stone-100 last:border-0">
            {item.href ? (
              <Link
                href={item.href}
                onClick={() => void markRead(item)}
                className="block px-5 py-4 transition hover:bg-emerald-50/60"
              >
                {content}
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => void markRead(item)}
                className="block w-full px-5 py-4 text-left transition hover:bg-emerald-50/60"
              >
                {content}
              </button>
            )}
          </li>
        );
      })}
    </ul>
  );
}
