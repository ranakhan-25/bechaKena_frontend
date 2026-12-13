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
  notifications: "/notifications",
  settings: "/settings",
  auth: {
    login: "/login",
    register: "/register",
    forgotPassword: "/forgot-password",
    verifyOtp: "/verify-otp",
  },
  /** Legacy role paths — redirect stubs only, never link to these. */
  legacy: {
    customer: "/customer",
    businessOwner: "/shopkeeper",
    admin: "/admin",
  },
} as const;
