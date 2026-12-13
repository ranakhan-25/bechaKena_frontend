import { api } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import { isLocalAuthMode } from "@/lib/config/env";
import { localAuth } from "@/lib/auth/local-auth";
import { dictionaries } from "@/lib/i18n/dictionary";
import { routes } from "@/lib/constants/routes";
import type { Language } from "@/types/i18n";
import type { AppNotification, NotificationList } from "@/types/notifications";

/**
 * Global notifications service. In api mode the backend is the
 * source of truth. In the temporary local check mode the only real
 * notifications are employee join requests waiting in the logged-in
 * owner's dashboard (owner-approval gate, user rule 2026-12-13) —
 * derived from the actual local requests, never fake items.
 */

const READ_KEY = "bechakena.localNotifications.read.v1";

function readIds(): string[] {
  try {
    const raw = window.localStorage.getItem(READ_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === "string") : [];
  } catch {
    return [];
  }
}

function currentLanguage(): Language {
  try {
    return window.localStorage.getItem("bechakena-language") === "en" ? "en" : "bn";
  } catch {
    return "bn";
  }
}

async function localList(): Promise<NotificationList> {
  let items: AppNotification[] = [];
  try {
    const user = await localAuth.me();
    if (user.role === "SHOPKEEPER") {
      const t = dictionaries[currentLanguage()].dashboards.employeeRequests;
      const read = new Set(readIds());
      const { items: requests } = await localAuth.listEmployeeJoinRequests();
      items = requests
        .filter((request) => request.status === "pending")
        .map((request) => ({
          id: `employee-join-${request.id}`,
          title: t.notificationTitle,
          message: t.notificationMessage(request.employeeName),
          href: routes.dashboardSection("employees"),
          isRead: read.has(`employee-join-${request.id}`),
          createdAt: request.requestedAt,
        }));
    }
  } catch {
    items = [];
  }
  return { items, unreadCount: items.filter((item) => !item.isRead).length };
}

export const notificationsService = {
  list: () =>
    isLocalAuthMode
      ? localList()
      : api.get<NotificationList>(endpoints.notifications.base),
  markRead: async (id: string) => {
    if (!isLocalAuthMode) {
      return api.patch<{ unreadCount: number }>(
        `${endpoints.notifications.base}/${id}/read`,
      );
    }
    try {
      const read = new Set(readIds());
      read.add(id);
      window.localStorage.setItem(READ_KEY, JSON.stringify([...read]));
    } catch {
      // Read state is cosmetic in check mode; list below stays honest.
    }
    const { unreadCount } = await localList();
    return { unreadCount };
  },
  markAllRead: async () => {
    if (!isLocalAuthMode) {
      return api.post<{ unreadCount: number }>(
        `${endpoints.notifications.base}/read-all`,
      );
    }
    const { items } = await localList();
    try {
      window.localStorage.setItem(READ_KEY, JSON.stringify(items.map((item) => item.id)));
    } catch {
      // See markRead.
    }
    return { unreadCount: 0 };
  },
};
