import { routes } from "@/lib/constants/routes";
import type { Role, StaffPermission } from "@/lib/constants/roles";
import type { BusinessInfo, EmployeeLinkInput } from "@/types/auth";
import type { EmployeeApprovalStatus } from "@/types/employee-join";

/** Shape of the logged-in user returned by the backend (GET /auth/me). */
export interface SessionUser {
  id: string;
  name: string;
  phone: string;
  /** Account email when the backend/session provides it. */
  email?: string;
  role: Role;
  /** Profile photo URL if the user gave one at registration, else null/absent. */
  imageUrl?: string | null;
  /** Set for business owners and their staff. */
  shopId?: string;
  /** Business info given at registration; ব্যবসায়ী accounts only. */
  business?: BusinessInfo;
  /**
   * Business link given at registration; কর্মচারী accounts only.
   * approvalStatus is the owner-approval gate (user rule,
   * 2026-12-13): only "approved" employees may use the dashboard.
   */
  employee?: EmployeeLinkInput & {
    approvalStatus?: EmployeeApprovalStatus;
    joinRequestId?: string;
    /** Seller/business UUID the employee is linked to, once resolved. */
    sellerId?: string | null;
  };
  /** Only for staff accounts; owners have full access to their business. */
  staffPermissions?: StaffPermission[];
  /**
   * Per-user permission + sidebar-menu tick selections set by admin
   * (user rules, 2026-12-14). GET /auth/me returns them; the
   * dashboard sidebar renders from this dynamic menu data (role
   * menus + per-user override), never a hardcoded list. Absent =
   * role defaults from the seed config.
   */
  permissions?: string[];
  menus?: string[];
}

/**
 * Where a logged-in user lands: the page named Dashboard
 * (/dashboard), which renders that role's OWN separate dashboard
 * (user rule, 2026-12-13). Role is kept in the signature so callers
 * stay explicit about whose dashboard they are sending to.
 */
export function homeRouteForRole(role: Role): string {
  void role; // every role lands on /dashboard; it renders that role's own dashboard
  return routes.dashboard;
}

/**
 * Where logout sends the user (user rule, 2026-12-13): the login page —
 * /login for ক্রেতা/ব্যবসায়ী/কর্মচারী, /admin/login for admin (separate
 * admin auth pages). One shared helper so every logout button agrees.
 */
/**
 * Settings route per role (user rule, 2026-12-14): admin settings
 * live at /dashboard/adminSettings; every other role keeps the
 * account /settings page. One shared helper so sidebar, profile
 * menu and header links never drift apart.
 */
/** Settings is strictly admin-only (user rule, 2026-12-16). */
export function settingsRouteForRole(_role?: Role): string {
  return routes.personalSettings;
}

export function loginRouteForRole(role: Role | undefined): string {
  return role === "ADMIN" ? routes.adminAuth.login : routes.auth.login;
}
