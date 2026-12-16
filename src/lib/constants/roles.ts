/**
 * Roles shared with the backend. Keep in sync with
 * bechaKena_backend/src/common/constants/roles.ts — the backend is the
 * authority; the frontend only uses these to show/hide UI.
 */
export const ROLES = {
  CUSTOMER: "CUSTOMER",
  SHOPKEEPER: "SHOPKEEPER",
  EMPLOYEE: "EMPLOYEE",
  ADMIN: "ADMIN",
} as const;

/**
 * Roles offered in the public login/registration select (user rule,
 * 2026-12-13): ক্রেতা / ব্যবসায়ী / কর্মচারী. ADMIN is never offered
 * there — admin uses the separate /admin/login + /admin/register.
 * This is the ONE shared list; selects, validation and OTP role
 * parsing all read from here so they can never drift apart.
 */
export const PUBLIC_ROLES = [ROLES.CUSTOMER, ROLES.SHOPKEEPER, ROLES.EMPLOYEE] as const;

export type PublicRole = (typeof PUBLIC_ROLES)[number];

export type Role = (typeof ROLES)[keyof typeof ROLES];

/** Limited permissions a business owner can give to staff accounts. */
export const STAFF_PERMISSIONS = {
  SALE_ENTRY: "SALE_ENTRY",
  PRODUCT_STOCK: "PRODUCT_STOCK",
  LEDGER_REPORTS: "LEDGER_REPORTS",
} as const;

export type StaffPermission =
  (typeof STAFF_PERMISSIONS)[keyof typeof STAFF_PERMISSIONS];
