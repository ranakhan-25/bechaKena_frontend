import { dashboardConfigByRole } from "@/lib/config/dashboard-menus";
import { ROLES, type Role } from "@/lib/constants/roles";

/**
 * Granular permission catalogue (user rule, 2026-12-14): permissions
 * are fine-grained per ACTION, grouped by module, stable
 * module.action keys, bn/en labels. Ticked per role and per user in
 * the ONE unified system (role default, per-user override wins).
 * Action gates check the relevant permission in addition to
 * login/role; without it the big centre modal names the missing
 * permission. Server must enforce every permission server-side —
 * UI gating/hiding is not security. Contract: src/types/admin.ts.
 */

export interface PermissionDefinition {
  key: string;
  label: { bn: string; en: string };
}

export const permissionCatalog: PermissionDefinition[] = [
  { key: "business.view", label: { bn: "ব্যবসা দেখা", en: "View businesses" } },
  { key: "business.create", label: { bn: "নতুন ব্যবসা তৈরি", en: "Create new business" } },
  { key: "business.update", label: { bn: "ব্যবসা আপডেট", en: "Update business" } },
  { key: "business.delete", label: { bn: "ব্যবসা মুছে ফেলা", en: "Delete business" } },
  { key: "business.restore", label: { bn: "ব্যবসা রিস্টোর", en: "Restore business" } },
  { key: "business.approve", label: { bn: "ব্যবসা অনুমোদন", en: "Approve business" } },
  {
    key: "business.suspend",
    label: { bn: "ব্যবসা পেন্ডিং/সাসপেন্ড", en: "Set business pending/suspended" },
  },
  { key: "seller.access", label: { bn: "ব্যবসায়ী (seller) অ্যাক্সেস", en: "Seller access" } },
  { key: "product.view", label: { bn: "পণ্য দেখা", en: "View products" } },
  { key: "product.create", label: { bn: "পণ্য যোগ করা", en: "Add product" } },
  { key: "product.update", label: { bn: "পণ্য আপডেট", en: "Update product" } },
  { key: "product.delete", label: { bn: "পণ্য মুছে ফেলা", en: "Delete product" } },
  { key: "product.restore", label: { bn: "পণ্য রিস্টোর", en: "Restore product" } },
  { key: "employee.add", label: { bn: "নতুন কর্মচারী যোগ করা", en: "Add new employee" } },
  { key: "baki.customer.update", label: { bn: "বাকির খাতায় ক্রেতার details update", en: "Update baki customer details" } },
  { key: "product.analytics", label: { bn: "পণ্যের analytics (view/share/wishlist) দেখা", en: "View product analytics (views/shares/wishlist)" } },
  { key: "product.price", label: { bn: "দাম বদলানো/ডিসকাউন্ট", en: "Change price/discount" } },
  { key: "market.view", label: { bn: "মার্কেট দেখা", en: "View markets" } },
  { key: "market.request", label: { bn: "মার্কেটের অনুরোধ পাঠানো", en: "Request a market" } },
  { key: "market.create", label: { bn: "মার্কেট তৈরি", en: "Create market" } },
  { key: "market.update", label: { bn: "মার্কেট আপডেট", en: "Update market" } },
  { key: "market.delete", label: { bn: "মার্কেট মুছে ফেলা", en: "Delete market" } },
  { key: "market.approve", label: { bn: "মার্কেট অনুমোদন/প্রত্যাখ্যান", en: "Approve/reject market" } },
  { key: "order.view", label: { bn: "অর্ডার দেখা", en: "View orders" } },
  { key: "order.confirm", label: { bn: "অর্ডার নিশ্চিত করা", en: "Confirm order" } },
  { key: "order.pack", label: { bn: "অর্ডার প্যাক করা", en: "Pack order" } },
  { key: "order.delivery", label: { bn: "ডেলিভারি অবস্থা দেওয়া", en: "Update delivery status" } },
  { key: "order.cancel", label: { bn: "অর্ডার বাতিল", en: "Cancel order" } },
  { key: "sale.create", label: { bn: "বিক্রির এন্ট্রি", en: "Enter sale" } },
  { key: "sale.view", label: { bn: "বিক্রি দেখা", en: "View sales" } },
  { key: "stock.view", label: { bn: "স্টক দেখা", en: "View stock" } },
  { key: "stock.in", label: { bn: "স্টক-ইন এন্ট্রি", en: "Stock-in entry" } },
  { key: "stock.out", label: { bn: "স্টক-আউট তালিকা", en: "Stock-out list" } },
  { key: "expense.create", label: { bn: "খরচের এন্ট্রি", en: "Enter expense" } },
  { key: "expense.view", label: { bn: "খরচ দেখা", en: "View expenses" } },
  { key: "baki.view", label: { bn: "বাকির খাতা দেখা", en: "View credit ledger" } },
  { key: "baki.create", label: { bn: "বাকির এন্ট্রি", en: "Enter credit" } },
  { key: "baki.collect", label: { bn: "বাকি আদায়ের এন্ট্রি", en: "Enter credit collection" } },
  { key: "creditor.view", label: { bn: "পাওনাদার দেখা", en: "View creditors" } },
  { key: "creditor.create", label: { bn: "পাওনাদার যোগ করা", en: "Add creditor" } },
  { key: "creditor.update", label: { bn: "পাওনাদার আপডেট", en: "Update creditor" } },
  { key: "profit.view", label: { bn: "লাভ/প্রফিট দেখা", en: "View profit" } },
  { key: "ledger.edit", label: { bn: "খাতা সম্পাদনা", en: "Edit ledger" } },
  { key: "ledger.delete", label: { bn: "খাতা মুছে ফেলা", en: "Delete ledger entry" } },
  { key: "employee.view", label: { bn: "কর্মচারী দেখা", en: "View employees" } },
  { key: "employee.create", label: { bn: "কর্মচারী যোগ করা", en: "Add employee" } },
  { key: "employee.approve", label: { bn: "কর্মচারী অনুমোদন", en: "Approve employee" } },
  { key: "employee.reject", label: { bn: "কর্মচারী প্রত্যাখ্যান", en: "Reject employee" } },
  {
    key: "employee.permissions",
    label: { bn: "কর্মচারীর পারমিশন ঠিক করা", en: "Set employee permissions" },
  },
  { key: "employee.attendance", label: { bn: "হাজিরা দেখা", en: "View attendance" } },
  { key: "employee.salary", label: { bn: "বেতন দেখা", en: "View salary" } },
  { key: "user.view", label: { bn: "ব্যবহারকারী দেখা", en: "View users" } },
  { key: "user.create", label: { bn: "ব্যবহারকারী তৈরি", en: "Create user" } },
  { key: "user.update", label: { bn: "ব্যবহারকারী আপডেট", en: "Update user" } },
  { key: "user.ban", label: { bn: "ব্যবহারকারী ব্যান", en: "Ban user" } },
  { key: "user.delete", label: { bn: "ব্যবহারকারী মুছে ফেলা", en: "Delete user" } },
  { key: "user.restore", label: { bn: "ব্যবহারকারী রিস্টোর", en: "Restore user" } },
  { key: "user.reject", label: { bn: "ব্যবহারকারী প্রত্যাখ্যান", en: "Reject user" } },
  { key: "role.view", label: { bn: "রোল দেখা", en: "View roles" } },
  { key: "role.create", label: { bn: "রোল তৈরি", en: "Create role" } },
  { key: "role.update", label: { bn: "রোল আপডেট", en: "Update role" } },
  { key: "role.delete", label: { bn: "রোল মুছে ফেলা", en: "Delete role" } },
  { key: "role.assign", label: { bn: "রোল দেওয়া (assign)", en: "Assign role" } },
  { key: "permission.create", label: { bn: "পারমিশন তৈরি", en: "Create permission" } },
  { key: "permission.update", label: { bn: "পারমিশন আপডেট", en: "Update permission" } },
  { key: "permission.delete", label: { bn: "পারমিশন মুছে ফেলা", en: "Delete permission" } },
  { key: "permission.assign", label: { bn: "পারমিশন দেওয়া (assign)", en: "Assign permissions" } },
  { key: "sidebar.create", label: { bn: "সাইডবার মেনু তৈরি", en: "Create sidebar menu" } },
  { key: "sidebar.update", label: { bn: "সাইডবার মেনু আপডেট", en: "Update sidebar menu" } },
  { key: "sidebar.delete", label: { bn: "সাইডবার মেনু মুছে ফেলা", en: "Delete sidebar menu" } },
  {
    key: "sidebar.assign",
    label: { bn: "সাইডবার মেনু দেওয়া (assign)", en: "Assign sidebar menus" },
  },
  { key: "category.view", label: { bn: "ক্যাটাগরি দেখা", en: "View categories" } },
  { key: "category.create", label: { bn: "ক্যাটাগরি তৈরি", en: "Create category" } },
  { key: "category.update", label: { bn: "ক্যাটাগরি আপডেট", en: "Update category" } },
  { key: "category.delete", label: { bn: "ক্যাটাগরি মুছে ফেলা", en: "Delete category" } },
  { key: "settings.view", label: { bn: "সেটিংস দেখা", en: "View settings" } },
  { key: "settings.update", label: { bn: "সেটিংস বদলানো", en: "Update settings" } },
  {
    key: "cms.update",
    label: { bn: "ওয়েবসাইটের লেখা/ছবি বদলানো (CMS)", en: "Update website content (CMS)" },
  },
  { key: "complaint.view", label: { bn: "অভিযোগ দেখা", en: "View complaints" } },
  { key: "complaint.resolve", label: { bn: "অভিযোগ মীমাংসা", en: "Resolve complaints" } },
  { key: "account.view", label: { bn: "নিজের হিসাব দেখা", en: "View own account" } },
];

export function permissionLabel(key: string, language: "bn" | "en"): string {
  return permissionCatalog.find((permission) => permission.key === key)?.label[language] ?? key;
}

/**
 * Role defaults (admin can override per role/user): ব্যবসায়ী owner
 * gets own-business/product/market-request/order/hisab actions
 * incl. profit.view; কর্মচারী only an owner-granted subset — NO
 * profit, NO creditors, NO ledger edit/delete; ক্রেতা own
 * order/হিসাব only; admin everything.
 */
export const defaultPermissionsByRole: Record<Role, string[]> = {
  [ROLES.CUSTOMER]: [
    "business.view",
    "product.view",
    "market.view",
    "order.view",
    "baki.view",
    "account.view",
    "settings.view",
    "settings.update",
  ],
  [ROLES.SHOPKEEPER]: [
    "seller.access",
    "business.view",
    "business.create",
    "business.update",
    "product.view",
    "product.create",
    "product.update",
    "product.delete",
    "product.restore",
    "product.price",
    "market.view",
    "market.request",
    "order.view",
    "order.confirm",
    "order.pack",
    "order.delivery",
    "order.cancel",
    "sale.create",
    "sale.view",
    "stock.view",
    "stock.in",
    "stock.out",
    "expense.create",
    "expense.view",
    "baki.view",
    "baki.create",
    "baki.collect",
    "creditor.view",
    "creditor.create",
    "creditor.update",
    "profit.view",
    "employee.view",
    "employee.create",
    "employee.approve",
    "employee.reject",
    "employee.permissions",
    "employee.attendance",
    "employee.salary",
    "category.view",
    "account.view",
    "settings.view",
    "settings.update",
  ],
  [ROLES.EMPLOYEE]: [
    "product.view",
    "order.view",
    "order.confirm",
    "order.pack",
    "order.delivery",
    "sale.create",
    "sale.view",
    "stock.view",
    "stock.in",
    "stock.out",
    "expense.create",
    "baki.view",
    "baki.create",
    "baki.collect",
    "account.view",
    "settings.view",
    "settings.update",
  ],
  [ROLES.ADMIN]: permissionCatalog.map((permission) => permission.key),
};

/** Every sidebar menu key across roles (tick list source). */
export const allMenuKeys: string[] = Array.from(
  new Set(
    Object.values(dashboardConfigByRole).flatMap((config) => config.menus.map((menu) => menu.key)),
  ),
);

/** Default sidebar menus for a built-in role (its own dashboard). */
export function defaultMenusForRole(role: string): string[] {
  const config = dashboardConfigByRole[role as Role];
  return config ? config.menus.map((menu) => menu.key) : ["dashboard", "settings"];
}

/** Default permissions for a role key (dynamic roles: from API). */
export function defaultPermissionsForRole(role: string): string[] {
  return defaultPermissionsByRole[role as Role] ?? ["account.view", "settings.update"];
}

/**
 * Does this user hold a permission? Per-user tick override
 * (session.permissions) wins; absent = role defaults. Admin holds
 * everything. UX gate only — server enforces for real.
 */
export function hasPermission(
  user: { role: string; permissions?: string[] } | null | undefined,
  permission: string,
): boolean {
  if (!user) return false;
  if (user.role === ROLES.ADMIN) return true;
  const held = user.permissions?.length ? user.permissions : defaultPermissionsForRole(user.role);
  return held.includes(permission);
}
