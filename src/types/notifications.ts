/**
 * Notification contract for the later backend + real-time phase.
 * GET    /api/v1/notifications            -> { items, unreadCount }
 * PATCH  /api/v1/notifications/:id/read   -> { unreadCount }
 * POST   /api/v1/notifications/read-all   -> { unreadCount }
 * Real-time (Socket.IO) will push new items into the same shape.
 */
export interface AppNotification {
  id: string;
  title: string;
  message: string;
  href?: string;
  isRead: boolean;
  createdAt: string;
}

export interface NotificationList {
  items: AppNotification[];
  unreadCount: number;
}
