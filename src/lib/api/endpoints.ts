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
  markets: {
    base: "/markets",
    /** Market creation requests: ব্যবসায়ী requests, admin approves
     *  (user rule, 2026-12-14) — see src/types/create.ts. */
    requests: "/markets/requests",
    approveRequest: (id: string) => `/markets/requests/${id}/approve`,
    rejectRequest: (id: string) => `/markets/requests/${id}/reject`,
  },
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
  /** Dynamic sidebar menus for the logged-in user (role + per-user ticks). */
  sidebarMenus: "/sidebar-menus",
  /** Public subscription plans (?location=packages|landing). */
  subscriptionPlans: "/subscription-plans",
  /** Public roles (built-in + admin-created dynamic) for the login select. */
  roles: "/roles",
  files: { base: "/files" },
  /**
   * Admin full control (user rule, 2026-12-14): admin-only endpoints,
   * enforced server-side — see src/types/admin.ts for the contract.
   */
  admin: {
    base: "/admin",
    users: "/admin/users",
    user: (id: string) => `/admin/users/${id}`,
    banUser: (id: string) => `/admin/users/${id}/ban`,
    unbanUser: (id: string) => `/admin/users/${id}/unban`,
    approveUser: (id: string) => `/admin/users/${id}/approve`,
    rejectUser: (id: string) => `/admin/users/${id}/reject`,
    restoreUser: (id: string) => `/admin/users/${id}/restore`,
    roles: "/admin/roles",
    role: (key: string) => `/admin/roles/${key}`,
    permissions: "/admin/permissions",
    permission: (key: string) => `/admin/permissions/${key}`,
    assignUserRole: (id: string) => `/admin/users/${id}/assign`,
    sidebarMenus: "/admin/sidebar-menus",
    sidebarMenu: (key: string) => `/admin/sidebar-menus/${key}`,
    sidebarMenusReorder: "/admin/sidebar-menus/reorder",
    sidebarMenusSync: "/admin/sidebar-menus/sync",
    subscriptionPlans: "/admin/subscription-plans",
    subscriptionPlan: (id: string) => `/admin/subscription-plans/${id}`,
    restoreSubscriptionPlan: (id: string) => `/admin/subscription-plans/${id}/restore`,
    subscriptionPlanStatus: (id: string) => `/admin/subscription-plans/${id}/status`,
    categories: "/admin/categories",
    category: (key: string) => `/admin/categories/${key}`,
    restoreCategory: (key: string) => `/admin/categories/${key}/restore`,
    restoreMarket: (id: string) => `/admin/markets/${id}/restore`,
    marketBusinesses: (id: string) => `/admin/markets/${id}/businesses`,
    products: "/admin/products",
    product: (id: string) => `/admin/products/${id}`,
    productStatus: (id: string) => `/admin/products/${id}/status`,
    restoreProduct: (id: string) => `/admin/products/${id}/restore`,
    businesses: "/admin/businesses",
    business: (id: string) => `/admin/businesses/${id}`,
    businessStatus: (id: string) => `/admin/businesses/${id}/status`,
    approveBusiness: (id: string) => `/admin/businesses/${id}/approve`,
    restoreBusiness: (id: string) => `/admin/businesses/${id}/restore`,
    markets: "/admin/markets",
    market: (id: string) => `/admin/markets/${id}`,
    marketStatus: (id: string) => `/admin/markets/${id}/status`,
  },
} as const;
