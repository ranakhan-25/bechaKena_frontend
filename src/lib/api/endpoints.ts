/**
 * Every backend endpoint path in one place, grouped by module.
 * Feature code must import from here instead of writing URL strings.
 */
export const endpoints = {
  health: "/health",
  auth: {
    login: "/auth/login",
    register: "/auth/register",
    sendOtp: "/auth/otp/send",
    verifyOtp: "/auth/otp/verify",
    forgotPassword: "/auth/forgot-password",
    resetPassword: "/auth/reset-password",
    google: "/auth/google",
    refresh: "/auth/refresh",
    logout: "/auth/logout",
    me: "/auth/me",
  },
  users: { base: "/users" },
  shops: { base: "/shops" },
  /** Public all-businesses listing (navbar Shop dropdown). */
  businesses: { base: "/businesses" },
  markets: { base: "/markets" },
  categories: { base: "/categories" },
  products: { base: "/products" },
  orders: { base: "/orders" },
  ledger: { base: "/ledger" },
  creditors: { base: "/creditors" },
  payments: { base: "/payments" },
  notifications: { base: "/notifications" },
  contact: "/contact",
  /** Employee join requests / owner approval (user rule, 2026-12-13). */
  employees: {
    joinRequests: "/employees/join-requests",
    approveJoinRequest: (id: string) => `/employees/join-requests/${id}/approve`,
    rejectJoinRequest: (id: string) => `/employees/join-requests/${id}/reject`,
  },
  /** Public landing data (hero stats); product search uses products.base?search= */
  public: { stats: "/public/stats" },
  chat: { base: "/chat" },
  files: { base: "/files" },
  admin: { base: "/admin" },
} as const;
