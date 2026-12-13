import { api } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import type { NotificationList } from "@/types/notifications";

/**
 * Global notifications service. Until the backend notifications phase
 * lands, requests fail and callers show the honest empty state —
 * never fake notifications.
 */
export const notificationsService = {
  list: () => api.get<NotificationList>(endpoints.notifications.base),
  markRead: (id: string) =>
    api.patch<{ unreadCount: number }>(
      `${endpoints.notifications.base}/${id}/read`,
    ),
  markAllRead: () =>
    api.post<{ unreadCount: number }>(
      `${endpoints.notifications.base}/read-all`,
    ),
};
