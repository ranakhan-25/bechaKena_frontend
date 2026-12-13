/**
 * Every internal route in one place. Never hard-code path strings in
 * components — import from here so a route change is a one-file edit.
 */
export const routes = {
  home: "/",
  notifications: "/notifications",
  settings: "/settings",
  auth: {
    login: "/login",
    register: "/register",
    forgotPassword: "/forgot-password",
    verifyOtp: "/verify-otp",
  },
  customer: {
    home: "/customer",
    orders: "/customer/orders",
    myLedger: "/customer/my-ledger",
    payments: "/customer/payments",
    profile: "/customer/profile",
  },
  shopkeeper: {
    home: "/shopkeeper",
    products: "/shopkeeper/products",
    stockOut: "/shopkeeper/stock-out",
    orders: "/shopkeeper/orders",
    ledger: "/shopkeeper/ledger",
    creditors: "/shopkeeper/creditors",
    payments: "/shopkeeper/payments",
    reports: "/shopkeeper/reports",
    staff: "/shopkeeper/staff",
    settings: "/shopkeeper/settings",
  },
  admin: {
    home: "/admin",
    shops: "/admin/shops",
    users: "/admin/users",
    categories: "/admin/categories",
    markets: "/admin/markets",
    disputes: "/admin/disputes",
    reports: "/admin/reports",
    settings: "/admin/settings",
  },
} as const;
