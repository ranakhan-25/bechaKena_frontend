"use client";

import { useQuery } from "@tanstack/react-query";

import { adminService } from "@/lib/api/project-api";
import { ROLES } from "@/lib/constants/roles";
import { useLanguage } from "@/lib/i18n/language-context";

/**
 * Admin role list (built-in + dynamic) shared by the users screen,
 * roles screen and create-user form — one query, one label helper,
 * so they can never drift apart.
 */
export function useAdminRoles() {
  return useQuery({
    queryKey: ["admin-roles"],
    queryFn: adminService.listRoles,
    retry: false,
    staleTime: 30_000,
  });
}

/** Display label for a role key: built-in copy, else dynamic name. */
export function useRoleLabel() {
  const { t } = useLanguage();
  const rolesQuery = useAdminRoles();
  return (roleKey: string): string => {
    switch (roleKey) {
      case ROLES.CUSTOMER:
        return t.adminManage.roleCustomer;
      case ROLES.SHOPKEEPER:
        return t.adminManage.roleBusiness;
      case ROLES.EMPLOYEE:
        return t.adminManage.roleEmployee;
      case ROLES.ADMIN:
        return t.adminManage.roleAdmin;
      default:
        return rolesQuery.data?.items.find((role) => role.key === roleKey)?.name ?? roleKey;
    }
  };
}
