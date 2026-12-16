import { ROLES, type Role } from "@/lib/constants/roles";
import { routes } from "@/lib/constants/routes";
import type { Dictionary } from "@/lib/i18n/dictionary";

/**
 * Central dashboard definition per role — the ONE place that decides
 * each role's own sidebar menus, stat cards and chart.
 *
 * User rules (2026-12-13): every role has its OWN separate dashboard
 * and its OWN separate sidebar with its own menus; a role never sees
 * another role's menus/data. Later the admin will create roles and
 * tick sidebar menus dynamically from the admin dashboard (backend
 * CMS) — that admin-chosen config will replace this default shape, so
 * components must read menus/cards from here, never hard-code them.
 *
 * Labels live in the bn/en dictionary (dashboards.menu.*); this file
 * only holds structure: keys, icons, links and gradient styling.
 *
 * No Notifications sidebar menu in any role (user rule, 2026-12-13):
 * the navbar bell already opens /notifications, so a duplicate
 * dashboard menu entry is not needed.
 */

export type DashboardMenuKey = keyof Dictionary["dashboards"]["menu"];
export type DashboardSectionKey = keyof Dictionary["dashboards"]["sections"];

export type DashboardIconName =
  | "dashboard"
  | "products"
  | "stock"
  | "orders"
  | "sales"
  | "expenses"
  | "ledger"
  | "creditors"
  | "employees"
  | "account"
  | "businesses"
  | "users"
  | "roles"
  | "categories"
  | "markets"
  | "disputes"
  | "plans"
  | "notifications"
  | "settings";

export interface DashboardMenuItem {
  key: DashboardMenuKey;
  icon: DashboardIconName;
  href: string;
  /** Section slug under /dashboard, when this item opens a section page. */
  section?: DashboardSectionKey;
}

export interface DashboardStatCard {
  key: DashboardMenuKey;
  icon: DashboardIconName;
  href: string;
  /** Tailwind gradient classes for the card accent. */
  gradient: string;
  /** Light background colour class for the whole card — every card
   * its own different colour (user rule, 2026-12-13). */
  background: string;
}

export interface RoleDashboardConfig {
  /** Dictionary key for this role dashboard's chart title. */
  chartTitleKey: "businessTitle" | "customerTitle" | "adminTitle" | "employeeTitle";
  menus: DashboardMenuItem[];
  cards: DashboardStatCard[];
}

const section = (key: DashboardSectionKey): string => routes.dashboardSection(key);

/**
 * Deep/saturated gradients only: white icons/text sit on these
 * (stat-card icon chip, accents), so light ends (yellow-400,
 * lime-500, amber-500) made them unreadable — user feedback
 * 2026-12-13. Keep every stop at 600 or darker.
 */
/**
 * Light card background tints, paired with the accent gradients
 * below so each stat card has its OWN different background colour
 * (user rule, 2026-12-13) while dark text stays readable on it.
 * Central here so the admin CMS can change them later.
 */
const backgrounds = {
  emerald: "bg-emerald-100/70",
  teal: "bg-cyan-100/70",
  amber: "bg-amber-100/80",
  orange: "bg-orange-100/80",
} as const;

const gradients = {
  emerald: "from-emerald-800 via-emerald-700 to-teal-600",
  teal: "from-teal-800 via-teal-700 to-emerald-600",
  amber: "from-amber-700 via-amber-600 to-orange-600",
  orange: "from-orange-700 via-orange-600 to-amber-600",
} as const;

/** Business owner (ব্যবসায়ী) dashboard — products, stock, sales, baki, creditors, staff. */
const businessOwner: RoleDashboardConfig = {
  chartTitleKey: "businessTitle",
  menus: [
    { key: "dashboard", icon: "dashboard", href: routes.dashboard },
    { key: "products", icon: "products", href: section("products"), section: "products" },
    { key: "stock", icon: "stock", href: section("stock"), section: "stock" },
    { key: "orders", icon: "orders", href: section("orders"), section: "orders" },
    { key: "sales", icon: "sales", href: section("sales"), section: "sales" },
    { key: "expenses", icon: "expenses", href: section("expenses"), section: "expenses" },
    {
      key: "customerLedger",
      icon: "ledger",
      href: section("customerLedger"),
      section: "customerLedger",
    },
    { key: "creditors", icon: "creditors", href: section("creditors"), section: "creditors" },
    { key: "employees", icon: "employees", href: section("employees"), section: "employees" },
    { key: "settings", icon: "settings", href: section("settings"), section: "settings" },
  ],
  cards: [
    {
      key: "sales",
      icon: "sales",
      href: section("sales"),
      gradient: gradients.emerald,
      background: backgrounds.emerald,
    },
    {
      key: "orders",
      icon: "orders",
      href: section("orders"),
      gradient: gradients.teal,
      background: backgrounds.teal,
    },
    {
      key: "stock",
      icon: "stock",
      href: section("stock"),
      gradient: gradients.amber,
      background: backgrounds.amber,
    },
    {
      key: "customerLedger",
      icon: "ledger",
      href: section("customerLedger"),
      gradient: gradients.orange,
      background: backgrounds.orange,
    },
  ],
};

/** Customer (ক্রেতা) dashboard — orders and আমার হিসাব (own ledger). */
const customer: RoleDashboardConfig = {
  chartTitleKey: "customerTitle",
  menus: [
    { key: "dashboard", icon: "dashboard", href: routes.dashboard },
    { key: "orders", icon: "orders", href: section("orders"), section: "orders" },
    { key: "myAccount", icon: "account", href: section("myAccount"), section: "myAccount" },
    { key: "settings", icon: "settings", href: section("settings"), section: "settings" },
  ],
  cards: [
    {
      key: "orders",
      icon: "orders",
      href: section("orders"),
      gradient: gradients.emerald,
      background: backgrounds.emerald,
    },
    {
      key: "myAccount",
      icon: "account",
      href: section("myAccount"),
      gradient: gradients.amber,
      background: backgrounds.amber,
    },
    {
      key: "notifications",
      icon: "notifications",
      href: routes.notifications,
      gradient: gradients.teal,
      background: backgrounds.teal,
    },
  ],
};

/** Admin dashboard — platform management, dynamic roles/permissions/menus later. */
const admin: RoleDashboardConfig = {
  chartTitleKey: "adminTitle",
  menus: [
    { key: "dashboard", icon: "dashboard", href: routes.dashboard },
    { key: "businesses", icon: "businesses", href: section("businesses"), section: "businesses" },
    { key: "products", icon: "products", href: section("products"), section: "products" },
    { key: "users", icon: "users", href: section("users"), section: "users" },
    {
      key: "rolesPermissions",
      icon: "roles",
      href: section("rolesPermissions"),
      section: "rolesPermissions",
    },
    {
      key: "sidebarMenus",
      icon: "roles",
      href: section("sidebarMenus"),
      section: "sidebarMenus",
    },
    { key: "categories", icon: "categories", href: section("categories"), section: "categories" },
    { key: "markets", icon: "markets", href: section("markets"), section: "markets" },
    {
      key: "subscriptionPlans",
      icon: "plans",
      href: section("subscriptionPlans"),
      section: "subscriptionPlans",
    },
    { key: "disputes", icon: "disputes", href: section("disputes"), section: "disputes" },
    {
      key: "adminSettings",
      icon: "settings",
      href: section("adminSettings"),
      section: "adminSettings",
    },
    { key: "settings", icon: "settings", href: section("settings"), section: "settings" },
  ],
  cards: [
    {
      key: "businesses",
      icon: "businesses",
      href: section("businesses"),
      gradient: gradients.emerald,
      background: backgrounds.emerald,
    },
    {
      key: "users",
      icon: "users",
      href: section("users"),
      gradient: gradients.teal,
      background: backgrounds.teal,
    },
    {
      key: "markets",
      icon: "markets",
      href: section("markets"),
      gradient: gradients.amber,
      background: backgrounds.amber,
    },
    {
      key: "disputes",
      icon: "disputes",
      href: section("disputes"),
      gradient: gradients.orange,
      background: backgrounds.orange,
    },
  ],
};

/** Employee (কর্মচারী) dashboard — counter sales, orders, stock, baki, own salary.
 * No owner profit / creditors menus (user restriction, 2026-12-13);
 * owner-granted per-employee permissions will filter these later. */
const employee: RoleDashboardConfig = {
  chartTitleKey: "employeeTitle",
  menus: [
    { key: "dashboard", icon: "dashboard", href: routes.dashboard },
    { key: "sales", icon: "sales", href: section("sales"), section: "sales" },
    { key: "orders", icon: "orders", href: section("orders"), section: "orders" },
    { key: "stock", icon: "stock", href: section("stock"), section: "stock" },
    { key: "ledger", icon: "ledger", href: section("ledger"), section: "ledger" },
    { key: "expenses", icon: "expenses", href: section("expenses"), section: "expenses" },
    { key: "mySalary", icon: "account", href: section("mySalary"), section: "mySalary" },
    { key: "settings", icon: "settings", href: section("settings"), section: "settings" },
  ],
  cards: [
    {
      key: "sales",
      icon: "sales",
      href: section("sales"),
      gradient: gradients.emerald,
      background: backgrounds.emerald,
    },
    {
      key: "orders",
      icon: "orders",
      href: section("orders"),
      gradient: gradients.teal,
      background: backgrounds.teal,
    },
    {
      key: "stock",
      icon: "stock",
      href: section("stock"),
      gradient: gradients.amber,
      background: backgrounds.amber,
    },
    {
      key: "mySalary",
      icon: "account",
      href: section("mySalary"),
      gradient: gradients.orange,
      background: backgrounds.orange,
    },
  ],
};

/** Each role's own dashboard definition. Future dynamic roles plug in here. */
export const dashboardConfigByRole: Record<Role, RoleDashboardConfig> = {
  [ROLES.SHOPKEEPER]: businessOwner,
  [ROLES.CUSTOMER]: customer,
  [ROLES.EMPLOYEE]: employee,
  [ROLES.ADMIN]: admin,
};
