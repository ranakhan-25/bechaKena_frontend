/**
 * Every backend endpoint path in one place, grouped by module.
 * Feature code must import from here instead of writing URL strings.
 */
export const endpoints = {
  health: "/health",
  auth: {
    requestOtp: "/auth/otp/request",
    verifyOtp: "/auth/otp/verify",
    refresh: "/auth/refresh",
    logout: "/auth/logout",
    me: "/auth/me",
  },
  users: { base: "/users" },
  shops: { base: "/shops" },
  markets: { base: "/markets" },
  categories: { base: "/categories" },
  products: { base: "/products" },
  orders: { base: "/orders" },
  ledger: { base: "/ledger" },
  creditors: { base: "/creditors" },
  payments: { base: "/payments" },
  notifications: { base: "/notifications" },
  chat: { base: "/chat" },
  files: { base: "/files" },
  admin: { base: "/admin" },
} as const;
