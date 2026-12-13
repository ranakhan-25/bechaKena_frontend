import { api } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import { isLocalAuthMode } from "@/lib/config/env";
import { localAuth } from "@/lib/auth/local-auth";
import { dictionaries } from "@/lib/i18n/dictionary";
import { routes } from "@/lib/constants/routes";
import type { Language } from "@/types/i18n";
import type { AppNotification, NotificationList } from "@/types/notifications";
import type {
  BusinessListResult,
  MarketListResult,
  ProductSearchResult,
  PublicStats,
} from "@/types/public";
import type { ContactMessageInput, ContactMessageResult } from "@/types/contact";

/**
 * THE project API file (user rule, 2026-12-13): every non-auth API
 * call lives here — notifications, public stats/search/listings,
 * contact, and future products/orders/ledger/etc. calls go here too.
 * Authentication calls live in src/lib/api/auth-api.ts.
 * Both use the one global client (src/lib/api/client.ts) and the
 * central paths in src/lib/api/endpoints.ts.
 */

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

/**
 * Public landing data service (hero stat cards, product search and
 * the navbar Shop dropdown listings: all products / all businesses /
 * markets). Backend not live yet -> requests fail and callers show
 * the honest empty state; once the API exists this wiring works
 * unchanged. See src/types/public.ts for the contract.
 */
const firstPage = "?page=1&limit=20";

export const publicService = {
  stats: () => api.get<PublicStats>(endpoints.public.stats),
  searchProducts: (query: string, location = "") => {
    const params = new URLSearchParams({ page: "1", limit: "20" });
    if (query) params.set("search", query);
    if (location) params.set("location", location);
    return api.get<ProductSearchResult>(`${endpoints.products.base}?${params.toString()}`);
  },
  /** All products (no search/location filter) for /products. */
  listProducts: () => publicService.searchProducts(""),
  listBusinesses: () => api.get<BusinessListResult>(`${endpoints.businesses.base}${firstPage}`),
  listMarkets: () => api.get<MarketListResult>(`${endpoints.markets.base}${firstPage}`),
};

/**
 * Contact message service. Contract: src/types/contact.ts.
 * Local check mode: stored in this browser only (honest UI copy);
 * api mode: POST to the backend.
 */
const LOCAL_KEY = "bechakena.contactMessages.v1";

export const contactService = {
  send: async (input: ContactMessageInput): Promise<ContactMessageResult> => {
    if (!isLocalAuthMode) {
      const result = await api.post<Omit<ContactMessageResult, "storedLocally">>(
        endpoints.contact,
        input,
      );
      return { ...result, storedLocally: false };
    }
    const result: ContactMessageResult = {
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      storedLocally: true,
    };
    try {
      const raw = window.localStorage.getItem(LOCAL_KEY);
      const existing = raw ? (JSON.parse(raw) as unknown[]) : [];
      const list = Array.isArray(existing) ? existing : [];
      list.push({ ...input, ...result });
      window.localStorage.setItem(LOCAL_KEY, JSON.stringify(list));
    } catch {
      // Storage unavailable: still report local-only honestly below.
    }
    return result;
  },
};
