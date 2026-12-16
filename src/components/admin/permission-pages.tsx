"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import {
  AdminBadge,
  AdminHeaderPanel,
  AdminIconSquare,
  StatusBadge,
  adminGreenButtonClass,
  useAdminConfirm,
} from "@/components/admin/admin-shared";
import { useAdminRoles, useRoleLabel } from "@/components/admin/admin-management-roles";
import { PermissionMenuTicks } from "@/components/admin/permission-menu-ticks";
import { FormField } from "@/components/auth/form-field";
import { MenuIcon } from "@/components/dashboard/menu-icon";
import { Select } from "@/components/ui/select";
import { CentreModal } from "@/components/ui/centre-modal";
import { useAuth } from "@/lib/auth/auth-context";
import { adminService, isBackendNotReady } from "@/lib/api/project-api";
import { defaultMenusForRole, defaultPermissionsForRole } from "@/lib/config/permissions";
import { routes } from "@/lib/constants/routes";
import { ROLES } from "@/lib/constants/roles";
import { useLanguage } from "@/lib/i18n/language-context";
import type { AdminRole, AdminUser } from "@/types/admin";

/**
 * Dedicated permission-assignment PAGES (user rule, 2026-12-14:
 * "পারমিশনটা মডেল এ ওপেন হবে না, আলাদা একটা পেজ রাউট থাকবে"):
 * - /dashboard/users/:id/permissions — which permissions + sidebar
 *   menus ONE user gets (role defaults prefilled, per-user
 *   override wins, reset back to role default clears the override).
 * - /dashboard/roles/:key/permissions — the same ticks as the
 *   DEFAULT for a whole role.
 * Both reuse the shared PermissionMenuTicks picker; no permission
 * tick UI lives in any modal. Admin/permission-guarded in the UI
 * and enforced server-side; success/error are centre modals.
 */

function usePermissionPageGuard() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const router = useRouter();
  const allowed =
    !user ||
    user.role === ROLES.ADMIN ||
    Boolean(
      user.permissions?.includes("permission.assign") || user.permissions?.includes("role.assign"),
    );
  const guardModal =
    user && !allowed ? (
      <CentreModal
        open
        kind="error"
        title={t.createForms.modalErrorTitle}
        message={t.adminManage.noAccessMessage}
        onClose={() => router.replace(routes.dashboard)}
        actions={[
          {
            label: t.createForms.modalOk,
            primary: true,
            onClick: () => router.replace(routes.dashboard),
          },
        ]}
      />
    ) : null;
  return { user, allowed, guardModal };
}

function useExtraPermissions() {
  const query = useQuery({
    queryKey: ["admin-permissions"],
    queryFn: adminService.listPermissions,
    retry: false,
    staleTime: 30_000,
  });
  return (query.data?.items ?? []).map((permission) => ({
    key: permission.key,
    label: { bn: permission.nameBn, en: permission.nameEn },
  }));
}

function BackLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-900/15 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-900 shadow-sm transition hover:bg-emerald-50 sm:text-sm"
    >
      <span aria-hidden="true">←</span> {label}
    </Link>
  );
}

function NotFoundState({ message, href, label }: { message: string; href: string; label: string }) {
  return (
    <div className="space-y-3">
      <BackLink href={href} label={label} />
      <p className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-center text-sm leading-relaxed text-amber-900">
        {message}
      </p>
    </div>
  );
}

/** Role defaults from the API role row, else the seed catalogue. */
function roleDefaults(roleKey: string, roles: AdminRole[]) {
  const definition = roles.find((role) => role.key === roleKey);
  return {
    permissions: definition?.permissions.length
      ? definition.permissions
      : defaultPermissionsForRole(roleKey),
    menus: definition?.menus.length ? definition.menus : defaultMenusForRole(roleKey),
  };
}

export function UserPermissionsPage({
  userId,
  created = false,
}: {
  userId: string;
  created?: boolean;
}) {
  const { t } = useLanguage();
  const a = t.adminManage;
  const { allowed, guardModal } = usePermissionPageGuard();
  const query = useQuery({
    queryKey: ["admin-user", userId],
    queryFn: () => adminService.getUser(userId),
    retry: false,
    enabled: allowed,
  });

  if (!allowed) return guardModal;
  if (query.isLoading)
    return <p className="py-12 text-center font-medium text-stone-600">{t.common.loading}</p>;
  if (query.isError || !query.data || query.data.status === "deleted") {
    return (
      <NotFoundState
        message={
          query.isError && isBackendNotReady(query.error) ? a.backendNotReady : a.userNotFound
        }
        href={routes.dashboardSection("users")}
        label={a.backToUsers}
      />
    );
  }
  return <UserPermissionsForm key={query.data.id} target={query.data} created={created} />;
}

function UserPermissionsForm({ target, created }: { target: AdminUser; created?: boolean }) {
  const { t } = useLanguage();
  const a = t.adminManage;
  const roleLabel = useRoleLabel();
  const queryClient = useQueryClient();
  const { showSuccess, showError, modals } = useAdminConfirm();
  const rolesQuery = useAdminRoles();
  const roles = rolesQuery.data?.items ?? [];
  const extraPermissions = useExtraPermissions();
  const [role, setRole] = useState(target.role);
  const [permissions, setPermissions] = useState<string[]>(
    target.permissions?.length ? target.permissions : roleDefaults(target.role, roles).permissions,
  );
  const [menus, setMenus] = useState<string[]>(
    target.menus?.length ? target.menus : roleDefaults(target.role, roles).menus,
  );
  const [resetToDefault, setResetToDefault] = useState(false);
  const [saving, setSaving] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const [showCreated, setShowCreated] = useState(Boolean(created));
  const defaults = roleDefaults(role, roles);

  const pickRole = (roleKey: string) => {
    setRole(roleKey);
    const next = roleDefaults(roleKey, roles);
    setPermissions(next.permissions);
    setMenus(next.menus);
    setResetToDefault(false);
  };

  const save = async () => {
    setSaving(true);
    try {
      await adminService.assignUserRole(target.id, {
        role,
        // Reset = clear the per-user override (null) so the role
        // default applies again, now and after future role edits.
        permissions: resetToDefault ? null : permissions,
        menus: resetToDefault ? null : menus,
      });
      await queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      await queryClient.invalidateQueries({ queryKey: ["admin-user", target.id] });
      await queryClient.invalidateQueries({ queryKey: ["sidebar-menus"] });
      showSuccess(a.permissionsSaved);
    } catch (error) {
      showError(error);
    } finally {
      setSaving(false);
    }
  };

  const statusLabel =
    target.status === "active"
      ? a.statusActive
      : target.status === "pending"
        ? a.statusPending
        : target.status === "banned"
          ? a.statusBanned
          : target.status === "rejected"
            ? a.statusRejected
            : a.statusDeleted;

  return (
    <div className="space-y-3">
      <BackLink href={routes.dashboardSection("users")} label={a.backToUsers} />
      <AdminHeaderPanel
        icon={
          target.image && !imageFailed ? (
            <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full ring-2 ring-emerald-200">
              <Image
                src={target.image}
                alt={target.name}
                fill
                sizes="44px"
                className="object-cover"
                onError={() => setImageFailed(true)}
              />
            </span>
          ) : (
            <AdminIconSquare>
              <span className="text-base font-bold text-emerald-800">
                {target.name.trim().charAt(0).toUpperCase() || "?"}
              </span>
            </AdminIconSquare>
          )
        }
        title={a.userPermissionsTitle(target.name)}
        subtitle={`${target.email} · ${target.phone}`}
        action={
          <span className="flex flex-wrap items-center gap-1.5">
            <AdminBadge tone="blue">{roleLabel(target.role)}</AdminBadge>
            <StatusBadge status={target.status} label={statusLabel} />
          </span>
        }
      />
      <p className="text-xs leading-relaxed text-stone-600 sm:text-sm">{a.userPermissionsHint}</p>
      <div className="max-w-sm">
        <FormField id="permission-user-role" label={a.role}>
          <Select
            id="permission-user-role"
            value={role}
            onChange={(event) => pickRole(event.target.value)}
            className="py-2"
          >
            {[ROLES.CUSTOMER, ROLES.SHOPKEEPER, ROLES.EMPLOYEE, ROLES.ADMIN].map((key) => (
              <option key={key} value={key}>
                {roleLabel(key)}
              </option>
            ))}
            {roles
              .filter((item) => !item.isBuiltIn)
              .map((item) => (
                <option key={item.key} value={item.key}>
                  {item.name}
                </option>
              ))}
            {[ROLES.CUSTOMER, ROLES.SHOPKEEPER, ROLES.EMPLOYEE, ROLES.ADMIN].includes(
              role as never,
            ) || roles.some((item) => item.key === role) ? null : (
              <option value={role}>{roleLabel(role)}</option>
            )}
          </Select>
        </FormField>
      </div>
      <PermissionMenuTicks
        targetRole={role}
        permissions={permissions}
        menus={menus}
        onPermissionsChange={(next) => {
          setPermissions(next);
          setResetToDefault(false);
        }}
        onMenusChange={(next) => {
          setMenus(next);
          setResetToDefault(false);
        }}
        extraPermissions={extraPermissions}
        roleDefaultPermissions={defaults.permissions}
        roleDefaultMenus={defaults.menus}
        onResetToRoleDefault={() => {
          setPermissions(defaults.permissions);
          setMenus(defaults.menus);
          setResetToDefault(true);
        }}
      />
      <button
        type="button"
        disabled={saving}
        onClick={() => void save()}
        className={`${adminGreenButtonClass} w-full sm:w-auto`}
      >
        {saving ? t.common.loading : a.save}
      </button>
      {showCreated ? (
        <CentreModal
          open
          kind="success"
          title={t.createForms.modalSuccessTitle}
          message={a.userCreated}
          onClose={() => setShowCreated(false)}
          actions={[
            {
              label: t.createForms.modalOk,
              primary: true,
              onClick: () => setShowCreated(false),
            },
          ]}
        />
      ) : null}
      {modals}
    </div>
  );
}

export function RolePermissionsPage({ roleKey }: { roleKey: string }) {
  const { t } = useLanguage();
  const a = t.adminManage;
  const { allowed, guardModal } = usePermissionPageGuard();
  const rolesQuery = useAdminRoles();

  if (!allowed) return guardModal;
  if (rolesQuery.isLoading)
    return <p className="py-12 text-center font-medium text-stone-600">{t.common.loading}</p>;
  const roles = rolesQuery.data?.items ?? [];
  const found = roles.find((role) => role.key === roleKey);
  const builtIn = [ROLES.CUSTOMER, ROLES.SHOPKEEPER, ROLES.EMPLOYEE, ROLES.ADMIN].includes(
    roleKey as never,
  );
  if (!found && !builtIn) {
    return (
      <NotFoundState
        message={rolesQuery.isError ? a.backendNotReady : a.roleNotFound}
        href={routes.dashboardSection("rolesPermissions")}
        label={a.backToRoles}
      />
    );
  }
  const role: AdminRole = found ?? {
    key: roleKey,
    name: roleKey,
    isBuiltIn: true,
    permissions: defaultPermissionsForRole(roleKey),
    menus: defaultMenusForRole(roleKey),
  };
  return <RolePermissionsForm key={role.key} role={role} />;
}

function RolePermissionsForm({ role }: { role: AdminRole }) {
  const { t } = useLanguage();
  const a = t.adminManage;
  const roleLabel = useRoleLabel();
  const queryClient = useQueryClient();
  const { showSuccess, showError, modals } = useAdminConfirm();
  const extraPermissions = useExtraPermissions();
  const [permissions, setPermissions] = useState<string[]>(
    role.permissions.length ? role.permissions : defaultPermissionsForRole(role.key),
  );
  const [menus, setMenus] = useState<string[]>(
    role.menus.length ? role.menus : defaultMenusForRole(role.key),
  );
  const [saving, setSaving] = useState(false);
  const name = roleLabel(role.key);

  const save = async () => {
    setSaving(true);
    try {
      await adminService.updateRole(role.key, { permissions, menus });
      await queryClient.invalidateQueries({ queryKey: ["admin-roles"] });
      await queryClient.invalidateQueries({ queryKey: ["sidebar-menus"] });
      showSuccess(a.permissionsSaved);
    } catch (error) {
      showError(error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-3">
      <BackLink href={routes.dashboardSection("rolesPermissions")} label={a.backToRoles} />
      <AdminHeaderPanel
        icon={
          <AdminIconSquare tone="blue">
            <MenuIcon name="roles" />
          </AdminIconSquare>
        }
        title={a.rolePermissionsTitle(name)}
        subtitle={role.description ?? role.key}
        action={role.isBuiltIn ? <AdminBadge tone="amber">{a.roleDefaultBadge}</AdminBadge> : null}
      />
      <p className="text-xs leading-relaxed text-stone-600 sm:text-sm">{a.rolePermissionsHint}</p>
      <PermissionMenuTicks
        targetRole={role.key}
        permissions={permissions}
        menus={menus}
        onPermissionsChange={setPermissions}
        onMenusChange={setMenus}
        extraPermissions={extraPermissions}
      />
      <button
        type="button"
        disabled={saving}
        onClick={() => void save()}
        className={`${adminGreenButtonClass} w-full sm:w-auto`}
      >
        {saving ? t.common.loading : a.save}
      </button>
      {modals}
    </div>
  );
}
