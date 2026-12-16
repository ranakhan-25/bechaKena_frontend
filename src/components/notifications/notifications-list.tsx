"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";

import {
  ActionMenu,
  adminMenuDangerItemClass,
  adminMenuItemClass,
  useAdminConfirm,
} from "@/components/admin/admin-shared";
import { notificationsService } from "@/lib/api/project-api";
import { useAuth } from "@/lib/auth/auth-context";
import { useLanguage } from "@/lib/i18n/language-context";
import type { AppNotification } from "@/types/notifications";

/**
 * Full notifications list for the /notifications section.
 * Personal per account (user rules, 2026-12-14): query keyed by
 * the logged-in account UUID, server returns only own items;
 * each person can mark-read / delete own notifications and
 * delete-all own — never anyone else's. Bell count updates via
 * the same ["notifications"] query prefix invalidation.
 */
export function NotificationsList() {
  const { language, t } = useLanguage();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { ask, modals } = useAdminConfirm();
  const { data, isLoading } = useQuery({
    queryKey: ["notifications", user?.id],
    queryFn: notificationsService.list,
    enabled: Boolean(user),
    retry: false,
    staleTime: 15_000,
    refetchInterval: 30_000,
    refetchOnWindowFocus: true,
  });
  const items = data?.items ?? [];
  const unreadCount = data?.unreadCount ?? 0;

  const refresh = () =>
    queryClient.invalidateQueries({ queryKey: ["notifications"] });

  const markRead = async (item: AppNotification) => {
    if (item.isRead) return;
    try {
      await notificationsService.markRead(item.id);
    } catch {
      // Refetch below restores server truth.
    }
    void refresh();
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
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-end gap-2">
        {unreadCount > 0 ? (
          <button
            type="button"
            className="rounded-lg border border-emerald-900/15 bg-white px-3 py-1.5 text-xs font-semibold text-stone-800 transition hover:border-emerald-300 hover:text-emerald-800 sm:text-sm"
            onClick={() =>
              ask({
                message: t.notificationsPage.markAllRead,
                action: () => notificationsService.markAllRead(),
                successMessage: t.notificationsPage.allRead,
                onDone: refresh,
              })
            }
          >
            {t.notificationsPage.markAllRead}
          </button>
        ) : null}
        <button
          type="button"
          className="rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-50 sm:text-sm"
          onClick={() =>
            ask({
              message: t.notificationsPage.confirmDeleteAll,
              action: () => notificationsService.deleteAll(),
              successMessage: t.notificationsPage.allDeleted,
              onDone: refresh,
            })
          }
        >
          {t.notificationsPage.deleteAll}
        </button>
      </div>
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
              <span className="min-w-0">
                <span className="block font-semibold text-stone-900">
                  {item.title}
                </span>
                <span className="mt-0.5 block leading-relaxed text-stone-600">
                  {item.message}
                </span>
                <span className="mt-1 block text-xs text-stone-400">
                  {new Date(item.createdAt).toLocaleString(
                    language === "bn" ? "bn-BD" : "en-GB",
                  )}
                </span>
              </span>
            </span>
          );
          return (
            <li
              key={item.id}
              className="flex items-start border-b border-stone-100 last:border-0"
            >
              <div className="min-w-0 flex-1">
                {item.href ? (
                  <Link
                    href={item.href}
                    onClick={() => void markRead(item)}
                    className="block px-4 py-3 transition hover:bg-emerald-50/60 sm:px-5 sm:py-4"
                  >
                    {content}
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => void markRead(item)}
                    className="block w-full px-4 py-3 text-left transition hover:bg-emerald-50/60 sm:px-5 sm:py-4"
                  >
                    {content}
                  </button>
                )}
              </div>
              <div className="pr-2 pt-2">
                <ActionMenu label={`${t.notificationsPage.title}: ${item.title}`}>
                  {!item.isRead ? (
                    <button
                      type="button"
                      role="menuitem"
                      className={adminMenuItemClass}
                      onClick={() => void markRead(item)}
                    >
                      {t.notificationsPage.markRead}
                    </button>
                  ) : null}
                  <button
                    type="button"
                    role="menuitem"
                    className={adminMenuDangerItemClass}
                    onClick={() =>
                      ask({
                        message: t.notificationsPage.confirmDelete,
                        action: () => notificationsService.deleteOne(item.id),
                        successMessage: t.notificationsPage.deleted,
                        onDone: refresh,
                      })
                    }
                  >
                    {t.notificationsPage.delete}
                  </button>
                </ActionMenu>
              </div>
            </li>
          );
        })}
      </ul>
      {modals}
    </div>
  );
}
