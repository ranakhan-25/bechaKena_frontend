import { routes } from "@/lib/constants/routes";
import { ROLES, type Role, type StaffPermission } from "@/lib/constants/roles";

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
  /** Only for staff accounts; owners have full access to their business. */
  staffPermissions?: StaffPermission[];
}

export function homeRouteForRole(role: Role): string {
  switch (role) {
    case ROLES.ADMIN:
      return routes.admin.home;
    case ROLES.SHOPKEEPER:
      return routes.shopkeeper.home;
    case ROLES.CUSTOMER:
      return routes.customer.home;
  }
}
