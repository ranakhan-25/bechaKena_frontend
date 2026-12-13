/**
 * Roles shared with the backend. Keep in sync with
 * bechaKena_backend/src/common/constants/roles.ts — the backend is the
 * authority; the frontend only uses these to show/hide UI.
 */
export const ROLES = {
  CUSTOMER: "CUSTOMER",
  SHOPKEEPER: "SHOPKEEPER",
  ADMIN: "ADMIN",
} as const;

export type Role = (typeof ROLES)[keyof typeof ROLES];

/** Limited permissions a business owner can give to staff accounts. */
export const STAFF_PERMISSIONS = {
  SALE_ENTRY: "SALE_ENTRY",
  PRODUCT_STOCK: "PRODUCT_STOCK",
  LEDGER_REPORTS: "LEDGER_REPORTS",
} as const;

export type StaffPermission =
  (typeof STAFF_PERMISSIONS)[keyof typeof STAFF_PERMISSIONS];
