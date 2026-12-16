/**
 * Every internal route in one place. Never hard-code path strings in
 * components — import from here so a route change is a one-file edit.
 *
 * User rule (2026-12-13): after login everyone lands on the page named
 * Dashboard (`/dashboard`), which renders the logged-in role's OWN
 * separate dashboard. The old /customer, /shopkeeper and /admin paths
 * only redirect to /dashboard (backward compatibility).
 */
export const routes = {
  home: "/",
  dashboard: "/dashboard",
  /** A dashboard section page, e.g. dashboardSection("products"). */
  dashboardSection: (section: string) => `/dashboard/${section}`,
  /**
   * Per-user permission assignment has its OWN page route (user
   * rule, 2026-12-14 — never a modal): admin users list three-dot
   * "পারমিশন" opens this page for that user.
   */
  userPermissions: (id: string) => `/dashboard/users/${id}/permissions`,
  /** Per-role permission assignment page (same rule, per role). */
  rolePermissions: (key: string) => `/dashboard/roles/${key}/permissions`,
  notifications: "/notifications",
  messages: "/messages",
  messageThread: (id: string) => `/messages/${id}`,
  followedBusinesses: "/followed-businesses",
  /** Product search results: /search?q=<product>&location=<typed area/market> */
  search: "/search",
  searchQuery: (query: string, location = "") => {
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (location) params.set("location", location);
    const suffix = params.toString();
    return suffix ? `/search?${suffix}` : "/search";
  },
  /** Shop dropdown destinations (user rule, 2026-12-13): three
   *  distinct public listing pages under the navbar Shop menu. */
  products: "/products",
  businesses: "/businesses",
  markets: "/markets",
  /** Create-form pages (user rule, 2026-12-14): hero/banner buttons on
   *  /products, /businesses and /markets redirect here; the ব্যবসায়ী
   *  dashboard পণ্য section links to the SAME product form. */
  productCreate: "/products/create",
  businessCreate: "/businesses/create",
  marketCreate: "/markets/create",
  /** Every navbar menu has its own route/page (user rule,
   *  2026-12-13) — no navbar menu is a landing-page anchor. */
  about: "/about",
  packages: "/packages",
  contact: "/contact",
  /**
   * Settings is strictly ADMIN-only (user rule, 2026-12-16): the
   * plain /settings path exists only to block non-admins with a
   * centre modal and send them back to their dashboard. No
   * non-admin sidebar/dropdown ever links here.
   */
  settings: "/settings",
  personalSettings: "/dashboard/settings",
  /** Public details pages (user rule, 2026-12-16): details open
   *  on their own wide route, never in a modal. */
  productDetails: (id: string) => `/products/${id}`,
  businessDetails: (id: string) => `/businesses/${id}`,
  marketDetails: (id: string) => `/markets/${id}`,
  shopDetails: (kind: "products" | "businesses" | "markets", id: string) =>
    `/${kind}/${id}`,
  /** Dashboard details page, e.g. dashboardDetails("orders", id). */
  dashboardDetails: (section: string, id: string) =>
    `/dashboard/${section}/${id}`,
  /** Admin settings (site CMS dropdown) — its OWN route so it never
   *  reads as plain "settings" (user rule, 2026-12-14). */
  adminSettings: "/dashboard/adminSettings",
  profile: "/profile",
  auth: {
    login: "/login",
    register: "/register",
    forgotPassword: "/forgot-password",
    verifyOtp: "/verify-otp",
  },
  /** Separate admin auth pages (user rule, 2026-12-13) — never linked
   *  from the navbar/landing; admin is not in the public role select. */
  adminAuth: {
    login: "/admin/login",
    register: "/admin/register",
  },
  /** Legacy role paths — redirect stubs only, never link to these. */
  legacy: {
    customer: "/customer",
    businessOwner: "/shopkeeper",
    admin: "/admin",
  },
} as const;
