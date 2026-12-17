import { api, ApiError } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import { isLocalAuthMode } from "@/lib/config/env";
import { localAuth } from "@/lib/auth/local-auth";
import { dictionaries } from "@/lib/i18n/dictionary";
import { routes } from "@/lib/constants/routes";
import type { Language } from "@/types/i18n";
import type { AppNotification, NotificationList } from "@/types/notifications";
import type {
  BusinessDetails,
  BusinessListResult,
  MarketDetails,
  MarketListResult,
  ProductDetails,
  ProductSearchResult,
  PublicStats,
} from "@/types/public";
import type { ContactMessageInput, ContactMessageResult } from "@/types/contact";
import type {
  Complaint, ComplaintList, ComplaintMessageResult,
} from "@/types/complaint";
import type {
  SubscriptionPlan,
  SubscriptionPlanInput,
  SubscriptionPlanList,
} from "@/types/subscription";
import type {
  BusinessCreateInput,
  BusinessCreateResult,
  MarketRequest,
  MarketRequestInput,
  MarketRequestList,
  ProductCreateInput,
  ProductCreateResult,
} from "@/types/create";
import type {
  AdminAssignInput,
  AdminCategory,
  AdminCategoryInput,
  AdminCategoryList,
  AdminCreateBusinessInput,
  AdminCreateUserInput,
  AdminManagedItem,
  AdminMarketDetails,
  AdminManagedList,
  AdminPermission,
  AdminPermissionInput,
  AdminPermissionList,
  AdminRole,
  AdminRoleInput,
  AdminRoleList,
  AdminUpdateItemInput,
  AdminUpdateUserInput,
  AdminUser,
  AdminUserList,
  ManagedItemStatus,
  SidebarMenu,
  SidebarMenuInput,
  SidebarMenuReorderItem,
  SidebarMenuList,
  ManagedKind,
} from "@/types/admin";
import type {
  LandingCategoryArchSetting,
  LandingCollectionsSetting,
  LandingCustomerBenefitsSetting,
  LandingCustomerSetting,
  LandingHeroSetting,
  LandingShowcaseSetting,
  LandingTestimonialsSetting,
  AboutPageSetting,
  ContactBannerSetting,
  FooterSetting,
  LogoContactSetting,
  PageBannerSetting,
  LandingSliderSetting,
  SiteSettingKey,
  SiteSettingResponse,
} from "@/types/site-settings";

/**
 * THE project API file (user rule, 2026-12-13): every non-auth API
 * call lives here — notifications, public stats/search/listings,
 * contact, create flows (পণ্য/ব্যবসা/মার্কেট request), market request
 * approval and admin full control. Authentication calls live in
 * src/lib/api/auth-api.ts. Both use the one global client
 * (src/lib/api/client.ts) and the central paths in
 * src/lib/api/endpoints.ts.
 */

/**
 * Global notifications service. In api mode the backend is the
 * source of truth (it must notify admin when a market creation
 * request arrives, href /dashboard/markets, and notify the
 * requesting ব্যবসায়ী when admin decides — src/types/create.ts).
 * In the temporary local check mode the only real notifications are
 * employee join requests waiting in the logged-in owner's dashboard
 * (owner-approval gate, user rule 2026-12-13) — derived from the
 * actual local requests, never fake items.
 */

const READ_KEY = "bechakena.localNotifications.read.v1";
const DELETED_KEY = "bechakena.localNotifications.deleted.v1";

function deletedIds(): string[] {
  try {
    const raw = window.localStorage.getItem(DELETED_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === "string") : [];
  } catch {
    return [];
  }
}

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
      const deleted = new Set(deletedIds());
      items = requests
        .filter((request) => request.status === "pending" && !deleted.has(`employee-join-${request.id}`))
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
    isLocalAuthMode ? localList() : api.get<NotificationList>(endpoints.notifications.base),
  markRead: async (id: string) => {
    if (!isLocalAuthMode) {
      return api.patch<{ unreadCount: number }>(`${endpoints.notifications.base}/${id}/read`);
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
      return api.post<{ unreadCount: number }>(`${endpoints.notifications.base}/read-all`);
    }
    const { items } = await localList();
    try {
      window.localStorage.setItem(READ_KEY, JSON.stringify(items.map((item) => item.id)));
    } catch {
      // See markRead.
    }
    return { unreadCount: 0 };
  },
  /** Delete own notification only (server checks recipient). */
  deleteOne: async (id: string) => {
    if (!isLocalAuthMode) {
      return api.delete<{ unreadCount: number }>(endpoints.notifications.item(id));
    }
    try {
      const deleted = new Set(deletedIds());
      deleted.add(id);
      window.localStorage.setItem(DELETED_KEY, JSON.stringify([...deleted]));
    } catch { /* cosmetic in check mode */ }
    const { unreadCount } = await localList();
    return { unreadCount };
  },
  deleteAll: async () => {
    if (!isLocalAuthMode) {
      return api.delete<{ unreadCount: number }>(endpoints.notifications.base);
    }
    const { items } = await localList();
    try {
      const deleted = new Set(deletedIds());
      items.forEach((item) => deleted.add(item.id));
      window.localStorage.setItem(DELETED_KEY, JSON.stringify([...deleted]));
    } catch { /* cosmetic in check mode */ }
    return { unreadCount: 0 };
  },
};

/**
 * Admin অভিযোগ ও বিরোধ + admin→user notification (2026-12-14).
 * Complaints are contact-form submissions; admin links the related
 * user (against / in favour) and messages them in-site/email/SMS
 * (honest not_configured when mail/SMS env is missing).
 */
export const complaintsService = {
  list: () => api.get<ComplaintList>(endpoints.admin.complaints),
  get: (id: string) => api.get<Complaint>(endpoints.admin.complaint(id)),
  assignRelated: (id: string, relatedUserId: string | null, relation: "against" | "for") =>
    api.patch<Complaint>(endpoints.admin.complaintRelated(id), { relatedUserId, relation }),
  setStatus: (id: string, status: "new" | "read" | "resolved") =>
    api.patch<Complaint>(endpoints.admin.complaintStatus(id), { status }),
  messageUser: (
    id: string,
    input: { recipientUserId: string; channels: string[]; subject?: string; body: string },
  ) => api.post<ComplaintMessageResult>(endpoints.admin.complaintMessage(id), input),
  /** Admin sends a notification to any specific user account. */
  notifyUser: (userId: string, input: { title: string; body: string; href?: string }) =>
    api.post<{ sent: boolean }>(endpoints.admin.notifyUser(userId), input),
};

/**
 * Public landing data service (hero stat cards, product search and
 * the navbar Shop dropdown listings: all products / all businesses /
 * markets). Public listings show PUBLIC information only (name,
 * image, price, category, লোকেশন) — never private হিসাব/বাকি/
 * পাওনাদার/profit/contact data, and only active/approved items
 * (privacy rule, 2026-12-14). Backend not live yet -> requests fail
 * and callers show the honest empty state; once the API exists this
 * wiring works unchanged. See src/types/public.ts for the contract.
 */
const firstPage = "?page=1&limit=20";

export const publicService = {
  stats: () => api.get<PublicStats>(endpoints.public.stats),
  searchProducts: (query: string, location = "", offer = false,
    extra: { sort?: string; minPrice?: string; maxPrice?: string;
      category?: string; stock?: boolean } = {}) => {
    const params = new URLSearchParams({ page: "1", limit: "50" });
    if (query) params.set("search", query);
    if (location) params.set("location", location);
    if (offer) params.set("offer", "1");
    if (extra.sort && extra.sort !== "nearest") params.set("sort", extra.sort);
    if (extra.minPrice) params.set("minPrice", extra.minPrice);
    if (extra.maxPrice) params.set("maxPrice", extra.maxPrice);
    if (extra.category) params.set("category", extra.category);
    if (extra.stock) params.set("stock", "1");
    return api.get<ProductSearchResult>(`${endpoints.products.base}?${params.toString()}`);
  },
  /** All products (no search/location filter) for /products. */
  listProducts: (offer = false,
    extra?: { sort?: string; minPrice?: string; maxPrice?: string;
      category?: string; stock?: boolean },
    query = "", location = "") =>
    publicService.searchProducts(query, location, offer, extra),
  recordProductView: (id: string) => {
    // Stable per-browser viewer key so the backend 30-minute
    // dedupe works even behind a shared IP (user rule, 2026-12-16).
    let viewerKey = "";
    try {
      viewerKey = window.localStorage.getItem("bechakena.viewerKey") ?? "";
      if (!viewerKey) {
        viewerKey = Math.random().toString(36).slice(2) + Date.now().toString(36);
        window.localStorage.setItem("bechakena.viewerKey", viewerKey);
      }
    } catch { /* private mode: backend falls back to IP */ }
    return api.post<{ viewCount: number }>(
      endpoints.products.view(id), {},
      viewerKey ? { headers: { "x-viewer-key": viewerKey } } : undefined,
    );
  },
  recordProductShare: (id: string) =>
    api.post<{ shareCount: number }>(endpoints.products.share(id), {}),
  toggleWishlist: (id: string) =>
    api.post<{ wishlisted: boolean; wishlistCount: number }>(endpoints.products.wishlist(id), {}),
  myWishlistIds: () => api.get<{ productIds: string[] }>(endpoints.products.myWishlist),
  myStock: (q: { page: number; perPage: number; search?: string; category?: string; stock?: string }) => {
    const params = new URLSearchParams({ page: String(q.page), perPage: String(q.perPage) });
    if (q.search) params.set("search", q.search);
    if (q.category) params.set("category", q.category);
    if (q.stock) params.set("stock", q.stock);
    return api.get<{
      items: Array<{ id: string; name: string; image: string | null; category: string;
        stockQuantity: number; status: string;
        variants: Array<{ size: string | null; colour: string | null; stockQuantity: number }> }>;
      total: number; page: number; perPage: number;
      summary: { totalProducts: number; inStock: number; stockOut: number; lowStock: number };
    }>(`/products/stock/mine?${params.toString()}`);
  },
  adjustStock: (id: string, delta: number) =>
    api.post<{ id: string; stockQuantity: number }>(`/products/${id}/stock`, { delta }),
  myProducts: (q: { page: number; perPage: number; search?: string; category?: string; status?: string; stock?: string }) => {
    const params = new URLSearchParams({ page: String(q.page), perPage: String(q.perPage) });
    if (q.search) params.set("search", q.search);
    if (q.category) params.set("category", q.category);
    if (q.status) params.set("status", q.status);
    if (q.stock) params.set("stock", q.stock);
    return api.get<{
      items: Array<Record<string, unknown>>; total: number; page: number; perPage: number;
      canAnalytics: boolean;
    }>(`${endpoints.products.mine}?${params.toString()}`);
  },
  listBusinesses: () => api.get<BusinessListResult>(`${endpoints.businesses.base}${firstPage}`),
  listMarkets: () => api.get<MarketListResult>(`${endpoints.markets.base}${firstPage}`),
  productDetails: (id: string) =>
    api.get<ProductDetails>(`${endpoints.products.base}/${id}`),
  businessDetails: (id: string) =>
    api.get<BusinessDetails>(`${endpoints.businesses.base}/${id}`),
  marketDetails: (id: string) =>
    api.get<MarketDetails>(`${endpoints.markets.base}/${id}`),
  /** Own product details for the dashboard route (owner/admin). */
  myProductDetails: (id: string) =>
    api.get<Record<string, unknown>>(`${endpoints.products.mine}/${id}`),
  /** Who viewed/shared/wishlisted (product.analytics gate server-side). */
  productAnalyticsPeople: (id: string, q: {
    type: "view" | "share" | "wishlist"; page?: number; perPage?: number; search?: string;
  }) => {
    const params = new URLSearchParams({ type: q.type });
    if (q.page) params.set("page", String(q.page));
    if (q.perPage) params.set("perPage", String(q.perPage));
    if (q.search) params.set("search", q.search);
    return api.get<{
      type: string; total: number; page: number; perPage: number;
      counts: { viewCount: number; shareCount: number; wishlistCount: number };
      items: Array<{
        userId: string | null; guest: boolean; name: string | null;
        imageUrl: string | null; role: string | null; at: string;
      }>;
    }>(`${endpoints.products.mine}/${id}/analytics?${params.toString()}`);
  },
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

/**
 * Create-flow services (user rules, 2026-12-14): পণ্য / ব্যবসা
 * creation and মার্কেট creation requests from the hero/banner
 * buttons and the ব্যবসায়ী dashboard. Contracts: src/types/create.ts.
 * The client NEVER sends an owner/business/seller id — the backend
 * resolves it from the session and ownership-checks every call
 * (own-data-only privacy rule). Until the endpoints exist these
 * submit for real and the forms show the honest error centre modal;
 * no fake success, no demo data.
 */
/**
 * True when a call failed because the backend endpoint is not live
 * yet (404 route missing / network unreachable), so the UI can show
 * the honest "backend not ready" centre modal instead of a generic
 * failure. Other errors keep the server's own message.
 */
export function isBackendNotReady(error: unknown): boolean {
  return error instanceof ApiError && (error.status === 404 || error.status === 0);
}

/** Server message for a failed call, or undefined to use fallback copy. */
export function serverErrorMessage(error: unknown): string | undefined {
  if (error instanceof ApiError && error.status !== 0 && error.message) {
    return error.message;
  }
  return undefined;
}

function appendBusinessInfo(form: FormData, input: BusinessCreateInput["business"]) {
  form.append("businessName", input.name);
  form.append("businessCategory", input.category);
  form.append("ownerName", input.ownerName);
  form.append("businessPhone", input.phone);
  if (input.email) form.append("businessEmail", input.email);
  if (input.latitude) form.append("latitude", input.latitude);
  if (input.longitude) form.append("longitude", input.longitude);
  form.append("businessLocation", input.location);
}

export const createService = {
  createProduct: (input: ProductCreateInput) => {
    const form = new FormData();
    form.append("name", input.name);
    form.append("category", input.category);
    form.append("description", input.description);
    form.append("retailPrice", String(input.retailPrice));
    if (input.wholesalePrice != null) form.append("wholesalePrice", String(input.wholesalePrice));
    if (input.video) form.append("video", input.video);
    if (input.offerPrice) form.append("offerPrice", String(input.offerPrice));
    if (input.offerPercent) form.append("offerPercent", String(input.offerPercent));
    if (input.offerStartsAt) form.append("offerStartsAt", input.offerStartsAt);
    if (input.offerEndsAt) form.append("offerEndsAt", input.offerEndsAt);
    form.append("stockQuantity", String(input.stockQuantity));
    form.append("variants", JSON.stringify(input.variants));
    for (const image of input.images) form.append("images", image);
    return api.post<ProductCreateResult>(endpoints.products.base, form);
  },
  createBusiness: (input: BusinessCreateInput) => {
    const form = new FormData();
    appendBusinessInfo(form, input.business);
    for (const f of input.businessImages) form.append("businessImages", f);
    if (input.businessVideo) form.append("businessVideo", input.businessVideo);
    return api.post<BusinessCreateResult>(endpoints.businesses.base, form);
  },
  /** Owner resubmits a pending/rejected business for approval. */
  resubmitBusiness: (id: string, business: BusinessCreateInput["business"]) => {
    const form = new FormData();
    appendBusinessInfo(form, business);
    return api.post<{ status: string }>(endpoints.businesses.resubmit(id), form);
  },
  /** মার্কেট request — PENDING until admin approves (never live directly). */
  requestMarket: (input: MarketRequestInput) => {
    const form = new FormData();
    form.append("name", input.name);
    form.append("location", input.location);
    form.append("description", input.description);
    form.append("contactPhone", input.contactPhone);
    for (const f of input.images) form.append("images", f);
    if (input.video) form.append("video", input.video);
    return api.post<MarketRequest>(endpoints.markets.requests, form);
  },
};

/**
 * Admin side of the market rule: pending requests with
 * approve/reject, following the employee owner-approval pattern
 * (approved list, rejected marked not deleted). Admin-only,
 * enforced server-side.
 */
export const marketRequestsService = {
  list: () => api.get<MarketRequestList>(endpoints.markets.requests),
  approve: (id: string) => api.post<MarketRequest>(endpoints.markets.approveRequest(id)),
  reject: (id: string) => api.post<MarketRequest>(endpoints.markets.rejectRequest(id)),
};

/**
 * Admin full control (user rules, 2026-12-14): every role/user,
 * ban/delete/update user, create user under any role (incl.
 * dynamic), update/delete/pending|suspended product/business/
 * market. Contract: src/types/admin.ts. Admin-only server-side;
 * deletes are soft deletes with audit log entries.
 */
const managedEndpoints: Record<
  ManagedKind,
  { list: string; item: (id: string) => string; status: (id: string) => string }
> = {
  products: {
    list: endpoints.admin.products,
    item: endpoints.admin.product,
    status: endpoints.admin.productStatus,
  },
  businesses: {
    list: endpoints.admin.businesses,
    item: endpoints.admin.business,
    status: endpoints.admin.businessStatus,
  },
  markets: {
    list: endpoints.admin.markets,
    item: endpoints.admin.market,
    status: endpoints.admin.marketStatus,
  },
};

export const adminService = {
  listUsers: (filters: { role?: string; status?: string; search?: string } = {}) => {
    const params = new URLSearchParams();
    if (filters.role) params.set("role", filters.role);
    if (filters.status) params.set("status", filters.status);
    if (filters.search) params.set("search", filters.search);
    const suffix = params.toString();
    return api.get<AdminUserList>(
      suffix ? `${endpoints.admin.users}?${suffix}` : endpoints.admin.users,
    );
  },
  getUser: (id: string) => api.get<AdminUser>(endpoints.admin.user(id)),
  createUser: (input: AdminCreateUserInput) => {
    const form = new FormData();
    form.append("name", input.name);
    form.append("email", input.email);
    form.append("phone", input.phone);
    // Initial password: sent once, hashed server-side, never stored
    // in client state/localStorage or displayed back.
    form.append("password", input.password);
    form.append("role", input.role);
    form.append("status", "active");
    if (input.permissions) form.append("permissions", JSON.stringify(input.permissions));
    if (input.menus) form.append("menus", JSON.stringify(input.menus));
    if (input.image) form.append("image", input.image);
    if (input.business) {
      appendBusinessInfo(form, input.business);
      for (const f of input.businessImages ?? []) form.append("businessImages", f);
      if (input.businessVideo) form.append("businessVideo", input.businessVideo);
    }
    if (input.employee?.businessEmail) {
      form.append("businessEmail", input.employee.businessEmail);
    }
    if (input.employee?.businessPhone) {
      form.append("businessPhone", input.employee.businessPhone);
    }
    return api.post<AdminUser>(endpoints.admin.users, form);
  },
  updateUser: (id: string, input: AdminUpdateUserInput) =>
    api.patch<AdminUser>(endpoints.admin.user(id), input),
  banUser: (id: string) => api.post<AdminUser>(endpoints.admin.banUser(id)),
  unbanUser: (id: string) => api.post<AdminUser>(endpoints.admin.unbanUser(id)),
  deleteUser: (id: string) => api.delete<AdminUser>(endpoints.admin.user(id)),
  approveUser: (id: string) => api.post<AdminUser>(endpoints.admin.approveUser(id)),
  rejectUser: (id: string) => api.post<AdminUser>(endpoints.admin.rejectUser(id)),
  restoreUser: (id: string) => api.post<AdminUser>(endpoints.admin.restoreUser(id)),
  listRoles: () => api.get<AdminRoleList>(endpoints.admin.roles),
  createRole: (input: AdminRoleInput) => api.post<AdminRole>(endpoints.admin.roles, input),
  updateRole: (key: string, input: Partial<AdminRoleInput>) =>
    api.patch<AdminRole>(endpoints.admin.role(key), input),
  deleteRole: (key: string) => api.delete<AdminRole>(endpoints.admin.role(key)),
  listPermissions: () => api.get<AdminPermissionList>(endpoints.admin.permissions),
  createPermission: (input: AdminPermissionInput) =>
    api.post<AdminPermission>(endpoints.admin.permissions, input),
  updatePermission: (key: string, input: Partial<AdminPermissionInput>) =>
    api.patch<AdminPermission>(endpoints.admin.permission(key), input),
  deletePermission: (key: string) => api.delete<AdminPermission>(endpoints.admin.permission(key)),
  assignUserRole: (id: string, input: AdminAssignInput) =>
    api.post<AdminUser>(endpoints.admin.assignUserRole(id), input),
  listSidebarMenus: () => api.get<SidebarMenuList>(endpoints.admin.sidebarMenus),
  createSidebarMenu: (input: SidebarMenuInput) =>
    api.post<SidebarMenu>(endpoints.admin.sidebarMenus, input),
  updateSidebarMenu: (key: string, input: Partial<SidebarMenuInput>) =>
    api.patch<SidebarMenu>(endpoints.admin.sidebarMenu(key), input),
  deleteSidebarMenu: (key: string) => api.delete<SidebarMenu>(endpoints.admin.sidebarMenu(key)),
  /** Drag reorder/nest: full flattened tree {key,parentKey,order}[]. */
  reorderSidebarMenus: (items: SidebarMenuReorderItem[]) =>
    api.post<SidebarMenuList>(endpoints.admin.sidebarMenusReorder, { items }),
  /** Sync menu entries from backend modules. */
  syncSidebarMenus: () => api.post<SidebarMenuList>(endpoints.admin.sidebarMenusSync),
  listSubscriptionPlans: () => api.get<SubscriptionPlanList>(endpoints.admin.subscriptionPlans),
  createSubscriptionPlan: (input: SubscriptionPlanInput) =>
    api.post<SubscriptionPlan>(endpoints.admin.subscriptionPlans, input),
  updateSubscriptionPlan: (id: string, input: Partial<SubscriptionPlanInput>) =>
    api.patch<SubscriptionPlan>(endpoints.admin.subscriptionPlan(id), input),
  deleteSubscriptionPlan: (id: string) =>
    api.delete<SubscriptionPlan>(endpoints.admin.subscriptionPlan(id)),
  restoreSubscriptionPlan: (id: string) =>
    api.post<SubscriptionPlan>(endpoints.admin.restoreSubscriptionPlan(id)),
  setSubscriptionPlanStatus: (id: string, isActive: boolean) =>
    api.post<SubscriptionPlan>(endpoints.admin.subscriptionPlanStatus(id), { isActive }),
  listCategories: () => api.get<AdminCategoryList>(endpoints.admin.categories),
  createCategory: (input: AdminCategoryInput) => {
    const form = new FormData();
    form.append("key", input.key);
    form.append("nameBn", input.nameBn);
    form.append("nameEn", input.nameEn);
    if (input.description) form.append("description", input.description);
    if (input.parentKey) form.append("parentKey", input.parentKey);
    if (input.icon) form.append("icon", input.icon);
    form.append("order", String(input.order));
    form.append("isActive", String(input.isActive));
    if (input.image) form.append("image", input.image);
    return api.post<AdminCategory>(endpoints.admin.categories, form);
  },
  updateCategory: (key: string, input: AdminCategoryInput) => {
    const form = new FormData();
    form.append("key", input.key);
    form.append("nameBn", input.nameBn);
    form.append("nameEn", input.nameEn);
    if (input.description) form.append("description", input.description);
    if (input.parentKey) form.append("parentKey", input.parentKey);
    if (input.icon) form.append("icon", input.icon);
    form.append("order", String(input.order));
    form.append("isActive", String(input.isActive));
    if (input.image) form.append("image", input.image);
    return api.patch<AdminCategory>(endpoints.admin.category(key), form);
  },
  deleteCategory: (key: string) => api.delete<AdminCategory>(endpoints.admin.category(key)),
  restoreCategory: (key: string) => api.post<AdminCategory>(endpoints.admin.restoreCategory(key)),
  createMarket: (input: MarketRequestInput) => {
    const form = new FormData();
    form.append("name", input.name);
    form.append("location", input.location);
    form.append("description", input.description);
    form.append("contactPhone", input.contactPhone);
    for (const f of input.images) form.append("images", f);
    if (input.video) form.append("video", input.video);
    return api.post<AdminManagedItem>(endpoints.admin.markets, form);
  },
  getMarket: (id: string) => api.get<AdminMarketDetails>(endpoints.admin.market(id)),
  restoreMarket: (id: string) => api.post<AdminManagedItem>(endpoints.admin.restoreMarket(id)),
  assignMarketBusinesses: (id: string, businessIds: string[]) =>
    api.post<AdminMarketDetails>(endpoints.admin.marketBusinesses(id), {
      businessIds,
    }),
  listManaged: (kind: ManagedKind) => api.get<AdminManagedList>(managedEndpoints[kind].list),
  updateManaged: (kind: ManagedKind, id: string, input: AdminUpdateItemInput) =>
    api.patch<AdminManagedItem>(managedEndpoints[kind].item(id), input),
  setManagedStatus: (kind: ManagedKind, id: string, status: ManagedItemStatus) =>
    api.post<AdminManagedItem>(managedEndpoints[kind].status(id), { status }),
  deleteManaged: (kind: ManagedKind, id: string) =>
    api.delete<AdminManagedItem>(managedEndpoints[kind].item(id)),
  /** Soft-deleted managed item back to active/approved (audit-logged). */
  restoreManaged: (kind: ManagedKind, id: string) =>
    api.post<AdminManagedItem>(
      kind === "products"
        ? endpoints.admin.restoreProduct(id)
        : kind === "businesses"
          ? endpoints.admin.restoreBusiness(id)
          : endpoints.admin.restoreMarket(id),
    ),
  /** Admin ব্যবসা section: create / details / approve / restore. */
  createBusiness: (input: AdminCreateBusinessInput) => {
    const form = new FormData();
    appendBusinessInfo(form, input.business);
    for (const f of input.businessImages) form.append("businessImages", f);
    if (input.businessVideo) form.append("businessVideo", input.businessVideo);
    if (input.ownerId) form.append("ownerId", input.ownerId);
    return api.post<AdminManagedItem>(endpoints.admin.businesses, form);
  },
  getBusiness: (id: string) => api.get<AdminManagedItem>(endpoints.admin.business(id)),
  approveBusiness: (id: string) => api.post<AdminManagedItem>(endpoints.admin.approveBusiness(id)),
  restoreBusiness: (id: string) => api.post<AdminManagedItem>(endpoints.admin.restoreBusiness(id)),
};

/**
 * Dynamic sidebar menus for the logged-in user (user rule,
 * 2026-12-14): role menus + per-user tick override from the
 * backend. Until the endpoint is live the sidebar falls back to
 * the seed config filtered by the user's menu ticks.
 */
export const sidebarMenusService = {
  mine: () => api.get<SidebarMenuList>(endpoints.sidebarMenus),
};

/** Public dynamic categories (active only) for forms/landing. */
export const categoriesService = {
  list: () => api.get<AdminCategoryList>(endpoints.categories.base),
};

/**
 * Public role list for the login select: built-in ক্রেতা/ব্যবসায়ী/
 * কর্মচারী plus admin-created dynamic roles (GET /roles, admin
 * excluded). Registration stays built-in only. Until the backend
 * answers, the select shows the three built-in roles only.
 */
export interface PublicRoleOption {
  key: string;
  nameBn: string;
  nameEn: string;
  isBuiltIn: boolean;
}
export const publicRolesService = {
  list: () => api.get<{ items: PublicRoleOption[] }>(endpoints.roles),
};

/**
 * Public subscription plans (user rule, 2026-12-14): only active
 * plans admin ticked for that location — /packages reads
 * location=packages, the landing section location=landing and
 * renders only when at least one plan comes back. No dummy plans.
 */
export const subscriptionPlansService = {
  list: (location: "packages" | "landing") =>
    api.get<SubscriptionPlanList>(`${endpoints.subscriptionPlans}?location=${location}`),
};

/**
 * Admin Settings-dropdown CMS (user, 2026-12-14): landing hero /
 * slider / category / customer sections. Public read feeds the
 * landing (null value = built-in landing-content fallback);
 * admin save/reset/upload are ADMIN + settings permission
 * server-side. See src/types/site-settings.ts.
 */
export const siteSettingsService = {
  publicGet: <T>(key: SiteSettingKey) =>
    api.get<SiteSettingResponse<T>>(endpoints.public.siteSetting(key)),
  adminGet: <T>(key: SiteSettingKey, audience = "guest") =>
    api.get<SiteSettingResponse<T>>(
      `${endpoints.admin.siteSetting(key)}?audience=${encodeURIComponent(audience)}`,
    ),
  saveHero: (input: LandingHeroSetting, audience = "guest") =>
    api.put<SiteSettingResponse<LandingHeroSetting>>(`${endpoints.admin.siteSettingHero}?audience=${encodeURIComponent(audience)}`, input),
  saveSlider: (input: LandingSliderSetting, audience = "guest") =>
    api.put<SiteSettingResponse<LandingSliderSetting>>(`${endpoints.admin.siteSettingSlider}?audience=${encodeURIComponent(audience)}`, input),
  saveCategoryArch: (input: LandingCategoryArchSetting, audience = "guest") =>
    api.put<SiteSettingResponse<LandingCategoryArchSetting>>(
      `${endpoints.admin.siteSettingCategoryArch}?audience=${encodeURIComponent(audience)}`,
      input,
    ),
  saveCustomer: (input: LandingCustomerSetting, audience = "guest") =>
    api.put<SiteSettingResponse<LandingCustomerSetting>>(
      `${endpoints.admin.siteSettingCustomer}?audience=${encodeURIComponent(audience)}`,
      input,
    ),
  saveBusiness: (input: LandingCustomerSetting, audience = "guest") =>
    api.put<SiteSettingResponse<LandingCustomerSetting>>(
      `${endpoints.admin.siteSettingBusiness}?audience=${encodeURIComponent(audience)}`,
      input,
    ),
  saveGrowth: (input: LandingCustomerSetting, audience = "guest") =>
    api.put<SiteSettingResponse<LandingCustomerSetting>>(
      `${endpoints.admin.siteSettingGrowth}?audience=${encodeURIComponent(audience)}`,
      input,
    ),
  saveCustomerBenefits: (input: LandingCustomerBenefitsSetting, audience = "guest") =>
    api.put<SiteSettingResponse<LandingCustomerBenefitsSetting>>(
      `${endpoints.admin.siteSettingCustomerBenefits}?audience=${encodeURIComponent(audience)}`,
      input,
    ),
  saveCollections: (input: LandingCollectionsSetting, audience = "guest") =>
    api.put<SiteSettingResponse<LandingCollectionsSetting>>(
      `${endpoints.admin.siteSettingCollections}?audience=${encodeURIComponent(audience)}`,
      input,
    ),
  saveShowcase: (input: LandingShowcaseSetting, audience = "guest") =>
    api.put<SiteSettingResponse<LandingShowcaseSetting>>(
      `${endpoints.admin.siteSettingShowcase}?audience=${encodeURIComponent(audience)}`,
      input,
    ),
  saveTestimonials: (input: LandingTestimonialsSetting, audience = "guest") =>
    api.put<SiteSettingResponse<LandingTestimonialsSetting>>(
      `${endpoints.admin.siteSettingTestimonials}?audience=${encodeURIComponent(audience)}`,
      input,
    ),
  saveShopProductsBanner: (input: PageBannerSetting, audience = "guest") =>
    api.put<SiteSettingResponse<PageBannerSetting>>(
      `${endpoints.admin.siteSettingShopProductsBanner}?audience=${encodeURIComponent(audience)}`,
      input,
    ),
  saveShopBusinessesBanner: (input: PageBannerSetting, audience = "guest") =>
    api.put<SiteSettingResponse<PageBannerSetting>>(
      `${endpoints.admin.siteSettingShopBusinessesBanner}?audience=${encodeURIComponent(audience)}`,
      input,
    ),
  saveShopMarketsBanner: (input: PageBannerSetting, audience = "guest") =>
    api.put<SiteSettingResponse<PageBannerSetting>>(
      `${endpoints.admin.siteSettingShopMarketsBanner}?audience=${encodeURIComponent(audience)}`,
      input,
    ),
  saveAboutPage: (input: AboutPageSetting, audience = "guest") =>
    api.put<SiteSettingResponse<AboutPageSetting>>(
      `${endpoints.admin.siteSettingAboutPage}?audience=${encodeURIComponent(audience)}`,
      input,
    ),
  savePackagesBanner: (input: PageBannerSetting, audience = "guest") =>
    api.put<SiteSettingResponse<PageBannerSetting>>(
      `${endpoints.admin.siteSettingPackagesBanner}?audience=${encodeURIComponent(audience)}`,
      input,
    ),
  saveContactBanner: (input: ContactBannerSetting, audience = "guest") =>
    api.put<SiteSettingResponse<ContactBannerSetting>>(
      `${endpoints.admin.siteSettingContactBanner}?audience=${encodeURIComponent(audience)}`,
      input,
    ),
  saveLogoContact: (input: LogoContactSetting, audience = "guest") =>
    api.put<SiteSettingResponse<LogoContactSetting>>(
      `${endpoints.admin.siteSettingLogoContact}?audience=${encodeURIComponent(audience)}`,
      input,
    ),
  saveFooter: (input: FooterSetting, audience = "guest") =>
    api.put<SiteSettingResponse<FooterSetting>>(`${endpoints.admin.siteSettingFooter}?audience=${encodeURIComponent(audience)}`, input),
  reset: (key: SiteSettingKey, audience = "guest") =>
    api.delete<SiteSettingResponse<unknown>>(
      `${endpoints.admin.siteSetting(key)}?audience=${encodeURIComponent(audience)}`,
    ),
  uploadImage: (image: File) => {
    const form = new FormData();
    form.append("image", image);
    return api.post<{ url: string }>(endpoints.admin.siteSettingUpload, form);
  },
};

/** Orders (user rule, 2026-12-16): buy from product details,
 *  manual bKash/Nagad TrxID verification, server-side price/stock. */
export interface OrderItem {
  id: string; productId: string; productName: string;
  businessId: string | null; quantity: number;
  variantSize: string | null; variantColour: string | null;
  unitPrice: number; totalPrice: number;
  fulfilment: "delivery" | "pickup"; deliveryLocation: string | null;
  phone: string; paymentMethod: "bkash" | "nagad" | "sslcommerz";
  paymentSenderNumber: string | null; paymentTrxId: string | null;
  status: string; createdAt: string;
  businessName?: string | null; paymentNumber?: string | null;
  gatewayUrl?: string; testMode?: boolean; gatewayStatus?: string | null;
  customerName?: string | null; productImage?: string | null;
}
export interface CreateOrderInput {
  productId: string; quantity: number;
  variantSize?: string; variantColour?: string;
  fulfilment: "delivery" | "pickup"; deliveryLocation?: string;
  phone: string; paymentMethod: "bkash" | "nagad" | "sslcommerz";
  paymentSenderNumber?: string; paymentTrxId?: string;
}
export interface SaleRow {
  id: string; source: "counter" | "online"; productId: string; productName: string;
  productImage: string | null; quantity: number; totalPrice: number;
  buyerName: string | null; location: string | null; paymentMethod: string;
  paymentTrxId: string | null; createdByName: string | null; createdAt: string;
}
export const saleService = {
  list: (q: { page?: number; perPage?: number; search?: string; payment?: string; period?: string } = {}) => {
    const params = new URLSearchParams();
    if (q.page) params.set("page", String(q.page));
    if (q.perPage) params.set("perPage", String(q.perPage));
    if (q.search) params.set("search", q.search);
    if (q.payment) params.set("payment", q.payment);
    if (q.period) params.set("period", q.period);
    const qs = params.toString();
    return api.get<{
      items: SaleRow[]; total: number; page: number; perPage: number;
      summary: Record<"today" | "month" | "year", { products: number; amount: number }>;
    }>(qs ? `/sales?${qs}` : "/sales");
  },
  details: (id: string) => api.get<SaleRow>(`/sales/${id}`),
  create: (input: {
    items: Array<{ productId: string; quantity: number; unitPrice?: number }>;
    buyerName?: string; buyerPhone?: string;
    paymentMethod: "cash" | "bkash" | "nagad" | "baki";
  }) => api.post<{ items: Array<{ id: string }> }>("/sales", input),
};

export interface ExpenseRow {
  id: string; category: string; amount: number; expenseDate: string;
  description: string | null; productId: string | null; productName: string | null;
  productImage: string | null; paymentMethod: string; createdAt: string;
}
export const expenseService = {
  list: (q: { page?: number; perPage?: number; search?: string; category?: string; period?: string } = {}) => {
    const params = new URLSearchParams();
    if (q.page) params.set("page", String(q.page));
    if (q.perPage) params.set("perPage", String(q.perPage));
    if (q.search) params.set("search", q.search);
    if (q.category) params.set("category", q.category);
    if (q.period) params.set("period", q.period);
    const qs = params.toString();
    return api.get<{
      items: ExpenseRow[]; total: number; page: number; perPage: number;
      summary: { today: number; month: number; year: number;
        byCategory: Record<string, number>; byProduct: Record<string, number> };
    }>(qs ? `/expenses?${qs}` : "/expenses");
  },
  create: (input: { category: string; amount: number; expenseDate: string;
    description?: string; productId?: string; paymentMethod: string }) =>
    api.post<ExpenseRow>("/expenses", input),
  details: (id: string) => api.get<ExpenseRow>(`/expenses/${id}`),
  remove: (id: string) => api.delete<{ id: string }>(`/expenses/${id}`),
};

export interface MyAccountEntryItem {
  id: string; type: string; amount: number; balanceAfter: number;
  description: string | null; flagged: boolean; createdAt: string; businessName?: string;
}
export interface MyAccountOrderItem {
  id: string; productId: string; productName: string; productImageUrl: string | null;
  businessId: string | null; businessName: string; sellerId: string | null;
  quantity: number; unitPrice: number; listPrice: number; totalPrice: number;
  paymentMethod: string; status: string; fulfilment: string;
  deliveryLocation: string | null; createdAt: string;
}
export interface MyAccountBusinessItem {
  id: string; bakiCustomerId: string | null; businessId: string | null; sellerId: string | null;
  businessName: string; businessLocation: string | null; businessImageUrl: string | null;
  orderCount: number; totalSpent: number; bakiBalance: number;
  dueToShop: number; receivableFromShop: number;
  lastTransactionAt: string | null; entries: MyAccountEntryItem[];
}
export interface MyAccountResponse {
  balance: number;
  summary: {
    totalOrders: number; totalSpent: number;
    todaySpent: number; monthSpent: number; yearSpent: number;
    totalDueToShops: number; totalReceivableFromShops: number; totalBusinesses: number;
  };
  businesses: MyAccountBusinessItem[];
  orders: MyAccountOrderItem[];
  entries: MyAccountEntryItem[];
}
export type MyAccountDetailResponse =
  | { kind: "business"; business: MyAccountBusinessItem; orders: MyAccountOrderItem[] }
  | { kind: "order"; order: MyAccountOrderItem; business: MyAccountBusinessItem | null }
  | {
      kind: "summary";
      summaryKind: "spent" | "orders" | "due" | "receivable";
      summary: MyAccountResponse["summary"];
      businesses: MyAccountBusinessItem[];
      orders: MyAccountOrderItem[];
    };

export interface BakiCustomerRow {
  id: string; name: string; phone: string | null; location: string | null;
  imageUrl: string | null; balance: number; lastTransactionAt: string | null;
}
export const bakiService = {
  customers: (q: { page?: number; perPage?: number; search?: string; filter?: string } = {}) => {
    const params = new URLSearchParams();
    if (q.page) params.set("page", String(q.page));
    if (q.perPage) params.set("perPage", String(q.perPage));
    if (q.search) params.set("search", q.search);
    if (q.filter) params.set("filter", q.filter);
    const qs = params.toString();
    return api.get<{ items: BakiCustomerRow[]; total: number; page: number; perPage: number;
      summary: { totalDue: number; customersWithDue: number }; canUpdateDetails: boolean }>(
      qs ? `/baki/customers?${qs}` : "/baki/customers");
  },
  createCustomer: (input: { name: string; phone?: string; location?: string }) =>
    api.post<{ id: string }>("/baki/customers", input),
  details: (id: string) => api.get<BakiCustomerRow & { canUpdateDetails: boolean;
    entries: Array<{ id: string; type: string; amount: number; balanceAfter: number;
      description: string | null; flagged: boolean; createdAt: string }> }>(`/baki/customers/${id}`),
  updateCustomer: (id: string, input: { name?: string; phone?: string; location?: string }) =>
    api.patch<{ id: string }>(`/baki/customers/${id}`, input),
  addEntry: (id: string, input: { type: "due" | "payment" | "correction"; amount: number; description?: string }) =>
    api.post<{ id: string; balanceAfter: number }>(`/baki/customers/${id}/entries`, input),
  myAccount: () => api.get<MyAccountResponse>("/baki/my-account"),
  myAccountDetails: (id: string) => api.get<MyAccountDetailResponse>(`/baki/my-account/${encodeURIComponent(id)}`),
  flagEntry: (id: string) => api.post<{ id: string; flagged: boolean }>(`/baki/entries/${id}/flag`),
};

export interface CreditorRow {
  id: string; name: string; phone: string | null; location: string | null;
  reason: string; description: string | null; dueDate: string | null;
  settlementDate: string | null; totalDue: number; totalPaid: number;
  balance: number; lastTransactionAt: string | null; createdAt: string;
}
export const creditorService = {
  list: (q: { page?: number; perPage?: number; search?: string; filter?: string } = {}) => {
    const params = new URLSearchParams();
    if (q.page) params.set("page", String(q.page));
    if (q.perPage) params.set("perPage", String(q.perPage));
    if (q.search) params.set("search", q.search);
    if (q.filter) params.set("filter", q.filter);
    const qs = params.toString();
    return api.get<{ items: CreditorRow[]; total: number; page: number; perPage: number;
      summary: { creditorCount: number; totalBalance: number; settlingSoon: number } }>(
      qs ? `/creditors?${qs}` : "/creditors");
  },
  create: (input: { name: string; phone?: string; location?: string; reason: string;
    amount: number; dueDate?: string; settlementDate?: string; description?: string }) =>
    api.post<{ id: string }>("/creditors", input),
  details: (id: string) => api.get<CreditorRow & {
    entries: Array<{ id: string; type: string; amount: number; balanceAfter: number;
      description: string | null; createdAt: string }> }>(`/creditors/${id}`),
  addEntry: (id: string, input: { type: "due" | "payment" | "correction"; amount: number; description?: string }) =>
    api.post<{ id: string; balanceAfter: number }>(`/creditors/${id}/entries`, input),
};

export interface EmployeeRow {
  id: string; name: string; phone: string; email: string;
  imageUrl: string | null; designation: string | null; status: string;
  joinedAt: string; permissions: string[];
}
export const employeeService = {
  list: (q: { page?: number; perPage?: number; search?: string; status?: string } = {}) => {
    const params = new URLSearchParams();
    if (q.page) params.set("page", String(q.page));
    if (q.perPage) params.set("perPage", String(q.perPage));
    if (q.search) params.set("search", q.search);
    if (q.status) params.set("status", q.status);
    const qs = params.toString();
    return api.get<{ items: EmployeeRow[]; total: number; page: number; perPage: number;
      summary: { total: number; active: number; pendingRequests: number } }>(
      qs ? `/employees?${qs}` : "/employees");
  },
  performance: (id: string) => api.get<EmployeeRow & { salary?: number | null;
    performance: Record<"today" | "month" | "year",
      { salesAmount: number; productsSold: number; profit: number | null }>;
    shopDeliveredOrders: number;
  }>(`/employees/${id}/performance`),
  create: (input: { name: string; phone: string; email: string; password: string;
    designation?: string; salary?: number; joinedAt?: string;
    permissions?: string[]; image?: File | null }) => {
    const form = new FormData();
    form.append("name", input.name);
    form.append("phone", input.phone);
    form.append("email", input.email);
    form.append("password", input.password);
    if (input.designation) form.append("designation", input.designation);
    if (input.salary != null) form.append("salary", String(input.salary));
    if (input.joinedAt) form.append("joinedAt", input.joinedAt);
    if (input.permissions?.length)
      form.append("permissions", JSON.stringify(input.permissions));
    if (input.image) form.append("image", input.image);
    return api.post<{ id: string }>("/employees", form);
  },
  setDesignation: (id: string, designation: string) =>
    api.patch<{ id: string; designation: string }>(`/employees/${id}/designation`, { designation }),
};

export const orderService = {
  create: (input: CreateOrderInput) => api.post<OrderItem>(endpoints.orders.base, input),
  paymentOptions: () => api.get<{ sslcommerz: boolean; testMode: boolean; sandbox: boolean }>(
    `${endpoints.orders.base}/payment/options`),
  mine: (q: { page?: number; perPage?: number; search?: string; status?: string; payment?: string } = {}) => {
    const params = new URLSearchParams();
    if (q.page) params.set("page", String(q.page));
    if (q.perPage) params.set("perPage", String(q.perPage));
    if (q.search) params.set("search", q.search);
    if (q.status) params.set("status", q.status);
    if (q.payment) params.set("payment", q.payment);
    const qs = params.toString();
    return api.get<{ items: OrderItem[]; total: number; page: number; perPage: number }>(
      qs ? `${endpoints.orders.mine}?${qs}` : endpoints.orders.mine);
  },
  details: (id: string) =>
    api.get<OrderItem>(`${endpoints.orders.base}/${id}`),
  setStatus: (id: string, status: "packed" | "delivered" | "cancelled") =>
    api.patch<OrderItem>(`${endpoints.orders.base}/${id}/status`, { status }),
  confirm: (id: string) => api.post<OrderItem>(endpoints.orders.confirm(id)),
  reject: (id: string) => api.post<OrderItem>(endpoints.orders.reject(id)),
  setPaymentNumbers: (businessId: string, input: { bkashNumber?: string; nagadNumber?: string }) =>
    api.patch<{ id: string; bkashNumber: string | null; nagadNumber: string | null }>(
      endpoints.orders.paymentNumbers(businessId), input),
  myBusinesses: () =>
    api.get<{ items: Array<{ id: string; name: string }> }>(`${endpoints.businesses.base}/mine`),
};

/** Buyer↔seller messaging (Socket.IO chat + REST history). */
export interface ConversationItem {
  id: string; productId: string; businessId: string;
  customerId: string; sellerId: string | null;
  productName: string | null; productImage: string | null;
  productPrice: number | null; businessName: string | null;
  customerName: string | null; customerImage: string | null;
  lastMessage: string | null; lastMessageAt: string; unreadCount: number;
}
export interface ChatMessage {
  id: string; conversationId: string; senderId: string;
  senderSide: "CUSTOMER" | "BUSINESS"; body: string;
  senderName: string | null; senderImage: string | null;
  attachmentUrl: string | null;
  attachmentType: "image" | "video" | "audio" | null;
  attachmentName: string | null; attachmentSize: number | null;
  durationSeconds: number | null; editedAt: string | null;
  readAt: string | null; createdAt: string;
}
export const messagingService = {
  open: (productId: string) =>
    api.post<ConversationItem>("/messages/conversations", { productId }),
  inbox: (q: { page?: number; perPage?: number; search?: string } = {}) => {
    const params = new URLSearchParams();
    if (q.page) params.set("page", String(q.page));
    if (q.perPage) params.set("perPage", String(q.perPage));
    if (q.search) params.set("search", q.search);
    const qs = params.toString();
    return api.get<{ items: ConversationItem[]; total: number; page: number; perPage: number; unreadTotal: number }>(
      qs ? `/messages/conversations?${qs}` : "/messages/conversations");
  },
  history: (id: string, page = 1, perPage = 20) =>
    api.get<{ conversation: ConversationItem; items: ChatMessage[]; total: number; page: number; perPage: number }>(
      `/messages/conversations/${id}?page=${page}&perPage=${perPage}`),
  send: (id: string, body: string) =>
    api.post<{ message: ChatMessage }>(`/messages/conversations/${id}/messages`, { body }),
  sendAttachment: (id: string, file: File, body = "", durationSeconds?: number) => {
    const form = new FormData();
    form.append("file", file);
    if (body) form.append("body", body);
    if (durationSeconds) form.append("durationSeconds", String(Math.round(durationSeconds)));
    return api.post<{ message: ChatMessage }>(
      `/messages/conversations/${id}/attachments`, form);
  },
  edit: (id: string, messageId: string, body: string) =>
    api.patch<{ message: ChatMessage }>(
      `/messages/conversations/${id}/messages/${messageId}`, { body }),
  remove: (id: string, messageId: string) =>
    api.delete<{ messageId: string }>(`/messages/conversations/${id}/messages/${messageId}`),
  markRead: (id: string) => api.post<{ read: number }>(`/messages/conversations/${id}/read`),
  unreadCount: () => api.get<{ unread: number }>("/messages/unread-count"),
};

/** Follow/star businesses. */
export interface FollowedBusiness {
  id: string; name: string; location: string | null; category: string | null;
  imageUrl: string | null; images: string[]; videoUrl: string | null;
  phone: string | null; email: string | null;
  followerCount: number; following: boolean; followedAt: string;
}
export const followService = {
  toggle: (businessId: string) =>
    api.post<{ businessId: string; following: boolean; followerCount: number }>(
      `/business-follows/${businessId}/toggle`),
  status: (businessId: string) =>
    api.get<{ businessId: string; following: boolean; followerCount: number }>(
      `/business-follows/${businessId}/status`),
  mine: (q: { page?: number; perPage?: number; search?: string } = {}) => {
    const params = new URLSearchParams();
    if (q.page) params.set("page", String(q.page));
    if (q.perPage) params.set("perPage", String(q.perPage));
    if (q.search) params.set("search", q.search);
    const qs = params.toString();
    return api.get<{ items: FollowedBusiness[]; total: number; page: number; perPage: number }>(
      qs ? `/business-follows/mine/list?${qs}` : "/business-follows/mine/list");
  },
  myFollowers: () =>
    api.get<{ items: Array<{ businessId: string; name: string; followerCount: number }>; totalFollowers: number }>(
      "/business-follows/mine/followers"),
};

/** Product publish lock: owner edit before publish, request after. */
export const productEditService = {
  update: (id: string, form: FormData) =>
    api.patch<Record<string, unknown>>(`/products/${id}`, form),
  requestChange: (id: string, note?: string) =>
    api.post<{ requested: boolean }>(`/products/${id}/request-change`, { note }),
};
