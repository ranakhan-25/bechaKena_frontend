import type { BusinessInfoInput } from "@/types/auth";

/**
 * Admin full-control API contracts (user rules, 2026-12-14): from
 * the admin dashboard, admin sees every role and every user, can
 * ban / delete / update any user, CREATE a new user under any role
 * (including admin-created dynamic roles), and update / delete /
 * set pending|suspended any product, business or market.
 *
 * Backend phase must implement exactly this (all under
 * NEXT_PUBLIC_API_URL, i.e. /api/v1; session = httpOnly cookie).
 * EVERY endpoint below is ADMIN-ONLY, enforced server-side by an
 * admin role guard on the session — the frontend hiding these
 * screens from other roles is UX only, never authorization.
 * Non-admin roles must never receive this data. Every mutation
 * writes an audit-log entry (actor admin id, action, target id,
 * before/after status, timestamp) and stamps decidedBy/decidedAt
 * (or updatedBy/updatedAt) server-side; the client never sends
 * those fields. Deletes are SOFT deletes (status "deleted",
 * deletedAt set) — rows are never hard-deleted, so হিসাব/ledger
 * history stays intact.
 *
 *   GET    /admin/users?role=<roleKey>&search=<text>
 *          -> { items: AdminUser[] }  (all roles incl. dynamic,
 *             newest first; search matches name/email/phone)
 *   GET    /admin/users/:id            -> AdminUser (detail)
 *   POST   /admin/users                multipart -> AdminUser
 *          text: name, email, phone, password (initial password —
 *            hashed server-side, never returned, never logged),
 *            role (built-in key CUSTOMER/SHOPKEEPER/EMPLOYEE/ADMIN
 *            or a dynamic role key/id), status "active"
 *          file: `image` optional profile photo (JPG/PNG/WebP ≤5MB)
 *          role=SHOPKEEPER also sends the ব্যবসার তথ্য fields
 *            (businessName, businessCategory, ownerName,
 *            businessPhone, businessLocation + REQUIRED
 *            `businessImage`, optional `businessVideo`) — same
 *            contract as registration, creates the business too.
 *          role=EMPLOYEE also sends businessEmail OR businessPhone
 *            (either one) identifying the seller/business UUID the
 *            employee is scoped to; an admin-created employee is
 *            approved by that admin action (join status approved,
 *            decidedBy = admin) so they can log in, audit-logged.
 *          Per-role uniqueness still applies: email+role and
 *            phone+role unique; the same email/phone under another
 *            role is allowed; a same-role duplicate is a clear
 *            Bangla error. Creating an ADMIN user needs the admin
 *            guard + audit log and must not weaken the protected
 *            /admin/register flow (ALLOW_ADMIN_REGISTER etc.).
 *          createdBy (admin id) + createdAt stamped server-side.
 *   PATCH  /admin/users/:id  { name?, email?, phone?, role?, status? }
 *          -> AdminUser. Never accepts/returns a password.
 *            Per-role uniqueness re-checked on email/phone/role.
 *   POST   /admin/users/:id/ban        -> AdminUser (status banned;
 *          a banned user CANNOT log in — login answers 403 with
 *          code ACCOUNT_BANNED so the frontend shows the big centre
 *          modal ban message; existing sessions are revoked)
 *   POST   /admin/users/:id/unban      -> AdminUser (status active)
 *   DELETE /admin/users/:id            -> AdminUser (soft delete)
 *
 *   GET    /admin/roles -> { items: AdminRole[] }
 *          Built-in roles + every admin-created dynamic role, each
 *          with its permissions and sidebar menus (dynamic-roles
 *          rule, 2026-12-13). The create-user role select is fed
 *          from this list — never hardcoded beyond built-ins.
 *
 *   GET    /admin/products   -> { items: AdminManagedItem[] }
 *   GET    /admin/businesses -> { items: AdminManagedItem[] }
 *   GET    /admin/markets    -> { items: AdminManagedItem[] }
 *          ALL statuses (active/pending/suspended/deleted) with
 *          owner/business name — admin-only view. Public
 *          GET /products|/businesses|/markets must return ONLY
 *          active items and ONLY public fields (name, image,
 *          price, category, লোকেশন) — never হিসাব/বাকি/পাওনাদার,
 *          profit, wholesale/internal or private contact data,
 *          and never pending/rejected market requests.
 *   PATCH  /admin/products/:id   { name?, retailPrice?, status? }
 *   PATCH  /admin/businesses/:id { name?, location?, status? }
 *   PATCH  /admin/markets/:id    { name?, location?, status? }
 *          -> AdminManagedItem
 *   POST   /admin/products/:id/status   { status }
 *   POST   /admin/businesses/:id/status { status }
 *   POST   /admin/markets/:id/status    { status }
 *          status: "active" | "pending" | "suspended" — pending or
 *          suspended disappears from public pages until restored;
 *          the owner's own dashboard reflects the status honestly.
 *   DELETE /admin/products/:id | /admin/businesses/:id |
 *          /admin/markets/:id  -> AdminManagedItem (soft delete)
 *
 * Privacy (user rule, 2026-12-14): admin full control is the one
 * platform-wide exception. Regular users still see ONLY their own
 * data — every non-admin read/update/delete is ownership-checked
 * server-side against the session-derived user/seller UUID
 * (employee: own shop scope + owner-granted permissions, no owner
 * profit/creditors; customer: own orders + নিজের আমার হিসাব).
 *
 * Until these endpoints exist the admin screens call them for real
 * and show the honest backend-not-ready centre modal / empty state
 * — never fake success, never demo data (user rule, 2026-12-13).
 */

/**
 * User status model (user rule, 2026-12-14):
 * pending / active / rejected / banned / deleted. Rejected and
 * banned users CANNOT log in — login answers 403 with code
 * ACCOUNT_REJECTED / ACCOUNT_BANNED so the frontend shows the big
 * centre modal message; existing sessions are revoked. Restore
 * brings a deleted/rejected/banned user back to active.
 */
export type AdminUserStatus = "pending" | "active" | "rejected" | "banned" | "deleted";

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  /** Built-in role key or admin-created dynamic role key. */
  role: string;
  status: AdminUserStatus;
  image?: string | null;
  /** Business name for ব্যবসায়ী / কর্মচারী users, when known. */
  businessName?: string | null;
  /** Per-user permission keys (tick selection, admin-set). */
  permissions?: string[];
  /** Per-user dashboard sidebar menu keys (tick selection). */
  menus?: string[];
  createdAt: string;
  updatedAt?: string | null;
}

export interface AdminUserList {
  items: AdminUser[];
}

export interface AdminCreateUserInput {
  name: string;
  email: string;
  phone: string;
  /** Initial password — sent once to the API, hashed server-side. */
  password: string;
  /** Built-in role key or dynamic role key/id from GET /admin/roles. */
  role: string;
  image?: File;
  /** ব্যবসার তথ্য — only when role is SHOPKEEPER. */
  business?: BusinessInfoInput;
  businessImages?: File[];
  businessVideo?: File;
  /** Business link — only when role is EMPLOYEE (either one). */
  employee?: { businessEmail?: string; businessPhone?: string };
  /**
   * Optional initial permission/menu ticks. The create form no
   * longer collects them (user rule, 2026-12-14 — permission
   * ticks live on the user's own permission page); omitted =
   * role defaults apply until admin ticks on that page.
   */
  permissions?: string[];
  /** Sidebar menu tick selection (menu keys) for this user's dashboard. */
  menus?: string[];
}

export interface AdminUpdateUserInput {
  name?: string;
  email?: string;
  phone?: string;
  role?: string;
  status?: AdminUserStatus;
  /** Permission tick selection (editable from user update too). */
  permissions?: string[];
  /** Sidebar menu tick selection (editable from user update too). */
  menus?: string[];
}

/**
 * User action endpoints (admin-only, audit-logged, decidedBy/
 * decidedAt stamped server-side):
 *   POST /admin/users/:id/approve  -> status active
 *   POST /admin/users/:id/reject   -> status rejected (cannot log in)
 *   POST /admin/users/:id/ban      -> status banned (cannot log in)
 *   POST /admin/users/:id/unban    -> status active
 *   DELETE /admin/users/:id        -> soft delete (status deleted)
 *   POST /admin/users/:id/restore  -> back to active
 * Create/update carry `permissions` + `menus` tick selections;
 * GET /admin/users?role=&status=&search= filters the list.
 */

export interface AdminRole {
  /** Stable role key (built-in) or dynamic role id/key. */
  key: string;
  /** Display name (admin-chosen for dynamic roles). */
  name: string;
  nameBn?: string;
  nameEn?: string;
  description?: string | null;
  isBuiltIn: boolean;
  permissions: string[];
  menus: string[];
  /** How many users currently hold this role. */
  userCount?: number;
  createdAt?: string | null;
}

/**
 * Roles & permissions management (user rule, 2026-12-14), all
 * admin-only + audit-logged server-side:
 *   POST   /admin/roles { key, nameBn, nameEn, description?,
 *            permissions[], menus[] } -> AdminRole
 *            (key unique slug; duplicate = clear Bangla error)
 *   PATCH  /admin/roles/:key { nameBn?, nameEn?, description?,
 *            permissions?, menus? } -> AdminRole
 *   DELETE /admin/roles/:key -> soft delete. Built-in roles and
 *            especially ADMIN can never be deleted (403). If users
 *            are assigned, deletion is BLOCKED with the user count
 *            until they are reassigned — never orphan users.
 *   GET    /admin/permissions -> { items: AdminPermission[] }
 *   POST   /admin/permissions { key, nameBn, nameEn, module,
 *            description? } -> AdminPermission (key unique,
 *            module.action pattern)
 *   PATCH  /admin/permissions/:key { nameBn?, nameEn?, module?,
 *            description? } -> AdminPermission
 *   DELETE /admin/permissions/:key -> soft delete; the permission
 *            is removed from every role/user tick list.
 *   POST   /admin/users/:id/assign { role, permissions[], menus[] }
 *            -> AdminUser (assign role + per-user permission/menu
 *            tick override from the রোল ও পারমিশন page; same
 *            contract as user create/edit ticks). Permissions are
 *            enforced server-side on every action.
 */
export interface AdminRoleInput {
  key: string;
  nameBn: string;
  nameEn: string;
  description?: string;
  permissions: string[];
  menus: string[];
}

export interface AdminPermission {
  key: string;
  nameBn: string;
  nameEn: string;
  module: string;
  description?: string | null;
  /** System built-in (protected, no delete) vs admin-created custom. */
  isBuiltIn?: boolean;
  createdAt?: string | null;
}

export interface AdminPermissionList {
  items: AdminPermission[];
}

export interface AdminPermissionInput {
  key: string;
  nameBn: string;
  nameEn: string;
  module: string;
  description?: string;
}

export interface AdminAssignInput {
  role: string;
  /** Null clears the per-user override — role defaults apply. */
  permissions: string[] | null;
  menus: string[] | null;
}

export interface AdminRoleList {
  items: AdminRole[];
}

/**
 * Product/market: active|pending|suspended|deleted.
 * Business: pending|approved|suspended|deleted (user rule,
 * 2026-12-14) — only APPROVED businesses show on public
 * /businesses; pending/suspended/deleted stay hidden publicly and
 * the owner sees the status honestly in his own dashboard.
 */
export type ManagedItemStatus = "active" | "approved" | "pending" | "suspended" | "rejected" | "deleted";

export type ManagedKind = "products" | "businesses" | "markets";

/** One product/business/market row in the admin management list. */
export interface AdminManagedItem {
  id: string;
  name: string;
  status: ManagedItemStatus;
  image?: string | null;
  /** Owner user name and/or business name (admin-only view). */
  ownerName?: string | null;
  businessName?: string | null;
  /** লোকেশন for business/market rows. */
  location?: string | null;
  videoUrl?: string | null;
  /** মূল্য/price for product rows, taka. */
  retailPrice?: number | null;
  /** Category key for business/product rows. */
  category?: string | null;
  /** Owner contact for the admin details view (admin-only). */
  ownerEmail?: string | null;
  ownerPhone?: string | null;
  /** Owner seller/business UUID the item is scoped to. */
  ownerId?: string | null;
  description?: string | null;
  /** Markets: how many businesses are arranged under it. */
  businessCount?: number;
  /** Who created it (ব্যবসায়ী requester or admin) + their role. */
  creatorId?: string | null;
  creatorName?: string | null;
  creatorRole?: string | null;
  contactPhone?: string | null;
  createdAt: string;
  updatedAt?: string | null;
}

export interface AdminManagedList {
  items: AdminManagedItem[];
}

export interface AdminUpdateItemInput {
  name?: string;
  location?: string;
  retailPrice?: number;
  status?: ManagedItemStatus;
}

/**
 * Admin creates a business from the admin ব্যবসা section (user
 * rule, 2026-12-14):
 *   POST /admin/businesses  multipart -> AdminManagedItem
 *     ব্যবসার তথ্য fields (businessName, businessCategory,
 *     ownerName, businessPhone, businessLocation + REQUIRED
 *     `businessImage`, optional `businessVideo`) and optional
 *     `ownerId` (the ব্যবসায়ী account/seller UUID it belongs to,
 *     chosen from existing ব্যবসায়ী users; omitted = created from
 *     owner name/phone, backend links or creates the owner record
 *     and answers clearly). Status starts "approved" (admin
 *     created it) unless backend product decision says pending —
 *     either way decidedBy/decidedAt + audit log are stamped.
 *   GET    /admin/businesses/:id          -> AdminManagedItem (details)
 *   POST   /admin/businesses/:id/approve  -> status approved
 *   POST   /admin/businesses/:id/status   { status: pending|suspended|approved }
 *   DELETE /admin/businesses/:id          -> soft delete (status deleted)
 *   POST   /admin/businesses/:id/restore  -> deleted/suspended back
 *          to approved (deletedAt cleared), audit-logged.
 *   PATCH  /admin/businesses/:id          -> update (name/location/status)
 */
export interface AdminCreateBusinessInput {
  business: BusinessInfoInput;
  businessImages: File[];
  businessVideo?: File;
  /** ব্যবসায়ী account id the business belongs to, when selected. */
  ownerId?: string;
}

/**
 * Fully dynamic sidebar menus (user rule, 2026-12-14): which menus
 * appear in each role's dashboard sidebar is decided by admin.
 *   GET    /sidebar-menus -> { items: SidebarMenu[] }
 *          Session endpoint: menus for the logged-in user's role
 *          with per-user tick override applied, active only,
 *          ordered. GET /auth/me also carries the user's
 *          permissions[] + menus[] tick selections.
 *   GET    /admin/sidebar-menus -> { items: SidebarMenu[] } (all)
 *   POST   /admin/sidebar-menus { key, labelBn, labelEn, icon,
 *            route, order, isActive } -> SidebarMenu
 *   PATCH  /admin/sidebar-menus/:key { labelBn?, labelEn?, icon?,
 *            route?, order?, isActive? } -> SidebarMenu
 *            (reorder = order changes; up/down controls PATCH the
 *            swapped orders)
 *   DELETE /admin/sidebar-menus/:key -> soft delete; removed from
 *            role/user menu ticks.
 * Role-menu assignment travels in role create/update `menus[]`;
 * per-user override in user create/update/assign `menus[]`.
 * Menu visibility is NOT security: routes/data behind a menu are
 * permission-checked server-side. No separate Notifications menu
 * unless admin explicitly adds it (navbar bell covers it).
 * Current menus are only the default seed/config so nothing breaks
 * before admin changes anything.
 */
export interface SidebarMenu {
  key: string;
  labelBn: string;
  labelEn: string;
  /** Icon key from the existing gradient icon set. */
  icon: string;
  /**
   * Internal route path; null/empty = parent GROUP header
   * (collapsible in the sidebar, children nested under it).
   */
  route: string | null;
  order: number;
  isActive: boolean;
  /** Parent menu key for nesting; null/undefined = root level. */
  parentKey?: string | null;
  /** Which dashboard the menu belongs to (admin/business/customer/employee). */
  targetModule?: string;
  /** Role visibility: "all" or a role key. */
  visibility?: string;
  /** Nested children (GET /sidebar-menus returns a tree). */
  children?: SidebarMenu[];
}

/** Drag reorder/nest payload: full flattened tree order. */
export interface SidebarMenuReorderItem {
  key: string;
  parentKey: string | null;
  order: number;
}

export interface SidebarMenuList {
  items: SidebarMenu[];
}

export interface SidebarMenuInput {
  key: string;
  labelBn: string;
  labelEn: string;
  icon: string;
  /** Empty string = parent group header. */
  route: string;
  order: number;
  isActive: boolean;
  parentKey?: string | null;
  targetModule?: string;
  visibility?: string;
}

/**
 * Admin ক্যাটাগরি management (user rule, 2026-12-14): categories
 * are DYNAMIC and shared — business registration/create, product
 * create, landing category sections and filters read the same
 * source (GET /categories, active only); the central config list
 * is only the default seed. Inactive/deleted categories never
 * appear in public pages/forms.
 *   GET    /categories -> { items: AdminCategory[] } (public, active)
 *   GET    /admin/categories -> { items: AdminCategory[] } (all,
 *            with product/business usage counts)
 *   POST   /admin/categories multipart { key, nameBn, nameEn,
 *            description?, parentKey?, icon?, order, isActive,
 *            `image` optional file } -> AdminCategory
 *   PATCH  /admin/categories/:key (same fields) -> AdminCategory
 *   DELETE /admin/categories/:key -> soft delete; BLOCKED with
 *            usage count while products/businesses use it.
 *   POST   /admin/categories/:key/restore -> back to active.
 * Admin-only + audit-logged; category.* permissions enforced
 * server-side.
 */
export interface AdminCategory {
  key: string;
  nameBn: string;
  nameEn: string;
  description?: string | null;
  parentKey?: string | null;
  icon?: string | null;
  imageUrl?: string | null;
  order: number;
  isActive: boolean;
  status?: "active" | "inactive" | "deleted";
  productCount?: number;
  businessCount?: number;
}

export interface AdminCategoryList {
  items: AdminCategory[];
}

export interface AdminCategoryInput {
  key: string;
  nameBn: string;
  nameEn: string;
  description?: string;
  parentKey?: string;
  icon?: string;
  order: number;
  isActive: boolean;
  image?: File;
}

/**
 * Admin মার্কেট section (user rule, 2026-12-14):
 *   POST   /admin/markets multipart { name, location, description,
 *            contactPhone, `image` } -> AdminManagedItem
 *            Admin-created market is APPROVED immediately. The
 *            ব্যবসায়ী request path (POST /markets/requests) stays
 *            pending until admin approves — both in the same list,
 *            badged by status/source, creatorId/creatorName/
 *            creatorRole on every row.
 *   GET    /admin/markets/:id -> AdminMarketDetails (full info +
 *            businesses arranged under the market + creator)
 *   POST   /admin/markets/:id/businesses { businessIds[] }
 *            -> assign/remove businesses to/from the market
 *   PATCH/DELETE/status/restore as other managed items;
 *   POST   /admin/markets/:id/restore -> back to approved.
 */
export interface AdminMarketDetails extends AdminManagedItem {
  businesses: { id: string; name: string; location?: string | null }[];
}
