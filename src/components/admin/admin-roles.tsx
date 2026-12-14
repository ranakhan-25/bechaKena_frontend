"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";

import {
  ActionMenu,
  AdminBadge,
  AdminHeaderPanel,
  AdminIconSquare,
  AdminListState,
  AdminPagination,
  AdminRow,
  AdminTable,
  adminBlueButtonClass,
  adminGreenButtonClass,
  adminMenuDangerItemClass,
  adminMenuItemClass,
  formatAdminTime,
  useAdminConfirm,
  useAdminPagination,
} from "@/components/admin/admin-shared";
import { useAdminRoles, useRoleLabel } from "@/components/admin/admin-management-roles";
import { PermissionMenuTicks } from "@/components/admin/permission-menu-ticks";
import { SidebarMenusAdmin } from "@/components/admin/sidebar-menus-admin";
import { MenuIcon } from "@/components/dashboard/menu-icon";
import { FormField, fieldErrorProps } from "@/components/auth/form-field";
import { CentreModal } from "@/components/ui/centre-modal";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { adminService } from "@/lib/api/project-api";
import {
  defaultMenusForRole,
  defaultPermissionsForRole,
  permissionCatalog,
} from "@/lib/config/permissions";
import { ROLES } from "@/lib/constants/roles";
import { useLanguage } from "@/lib/i18n/language-context";
import { cn } from "@/lib/utils/cn";
import type { AdminPermission, AdminRole } from "@/types/admin";

/**
 * Admin রোল ও পারমিশন page (user example screenshots + rules,
 * 2026-12-14): Role Management header panel + Add Role,
 * Configured Roles table (ROLE|DESCRIPTION|PERMISSIONS|CREATED|
 * ACTIONS), Permission Management with Custom / System Built-in
 * tabs, search + action/context filters and its table, then the
 * menu manager and user assign section. Desktop rows / mobile
 * compact cards, static pagination, ALL row actions in the
 * three-dot menu. Built-in roles/permissions are protected from
 * deletion; a role with assigned users cannot be deleted until
 * reassigned. Real API data only — counts from the actual rows,
 * honest empty states, no demo data. Admin-only server-side.
 */

const textareaClass =
  "w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100";

const ROLES_GRID = "md:grid-cols-[minmax(0,1.6fr)_minmax(0,2fr)_auto_minmax(0,1fr)_auto]";
const PERMISSIONS_GRID =
  "md:grid-cols-[minmax(0,1.8fr)_minmax(0,1.4fr)_minmax(0,0.9fr)_minmax(0,0.9fr)_minmax(0,1.1fr)_auto_auto_auto]";

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function AdminRolesPage() {
  const { t, language, formatNumber } = useLanguage();
  const a = t.adminManage;
  const roleLabel = useRoleLabel();
  const queryClient = useQueryClient();
  const { ask, showSuccess, showError, modals } = useAdminConfirm();
  const [showRoleForm, setShowRoleForm] = useState(false);
  const [showPermissionForm, setShowPermissionForm] = useState(false);
  const [detailKey, setDetailKey] = useState<string | null>(null);
  const [editingRole, setEditingRole] = useState<AdminRole | null>(null);
  const [editingPermission, setEditingPermission] = useState<AdminPermission | null>(null);
  const [roleSearch, setRoleSearch] = useState("");
  const [permissionTab, setPermissionTab] = useState<"custom" | "builtIn">("custom");
  const [permissionSearch, setPermissionSearch] = useState("");
  const [actionFilter, setActionFilter] = useState("");
  const [contextFilter, setContextFilter] = useState("");

  const rolesQuery = useAdminRoles();
  const permissionsQuery = useQuery({
    queryKey: ["admin-permissions"],
    queryFn: adminService.listPermissions,
    retry: false,
    staleTime: 30_000,
  });
  const usersQuery = useQuery({
    queryKey: ["admin-users", "", "", ""],
    queryFn: () => adminService.listUsers({}),
    retry: false,
    staleTime: 30_000,
  });

  const apiRoles = useMemo(() => rolesQuery.data?.items ?? [], [rolesQuery.data]);
  const builtIns: AdminRole[] = useMemo(
    () =>
      [ROLES.CUSTOMER, ROLES.SHOPKEEPER, ROLES.EMPLOYEE, ROLES.ADMIN].map((key) => {
        const fromApi = apiRoles.find((role) => role.key === key);
        return {
          key,
          name: roleLabel(key),
          nameBn: fromApi?.nameBn,
          nameEn: fromApi?.nameEn,
          description: fromApi?.description,
          isBuiltIn: true,
          permissions: fromApi?.permissions.length
            ? fromApi.permissions
            : defaultPermissionsForRole(key),
          menus: fromApi?.menus.length ? fromApi.menus : defaultMenusForRole(key),
          userCount: fromApi?.userCount,
          createdAt: fromApi?.createdAt,
        };
      }),
    // roleLabel reads dictionary + roles query; apiRoles covers changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [apiRoles, language],
  );
  const allRoles = useMemo(
    () => [...builtIns, ...apiRoles.filter((role) => !role.isBuiltIn)],
    [builtIns, apiRoles],
  );
  const filteredRoles = useMemo(() => {
    const needle = roleSearch.trim().toLowerCase();
    if (!needle) return allRoles;
    return allRoles.filter((role) =>
      [roleLabel(role.key), role.key, role.description]
        .filter(Boolean)
        .some((value) => (value as string).toLowerCase().includes(needle)),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allRoles, roleSearch, language]);
  const rolesPagination = useAdminPagination(filteredRoles, [roleSearch]);

  const users = usersQuery.data?.items ?? [];
  const userCountFor = (role: AdminRole) =>
    role.userCount ?? users.filter((user) => user.role === role.key).length;

  const apiPermissions = useMemo(() => permissionsQuery.data?.items ?? [], [permissionsQuery.data]);
  const extraPermissions = apiPermissions.map((permission) => ({
    key: permission.key,
    label: { bn: permission.nameBn, en: permission.nameEn },
  }));
  const permissionAction = (permission: AdminPermission) =>
    permission.key.includes(".") ? permission.key.split(".").slice(1).join(".") : permission.key;
  const permissionResource = (permission: AdminPermission) =>
    permission.key.includes(".") ? permission.key.split(".")[0] : permission.key;
  const actionOptions = useMemo(
    () => Array.from(new Set(apiPermissions.map(permissionAction))).sort(),
    [apiPermissions],
  );
  const contextOptions = useMemo(
    () => Array.from(new Set(apiPermissions.map((permission) => permission.module))).sort(),
    [apiPermissions],
  );
  const filteredPermissions = useMemo(() => {
    const needle = permissionSearch.trim().toLowerCase();
    return apiPermissions.filter((permission) => {
      if (permissionTab === "builtIn" ? !permission.isBuiltIn : permission.isBuiltIn) return false;
      if (actionFilter && permissionAction(permission) !== actionFilter) return false;
      if (contextFilter && permission.module !== contextFilter) return false;
      if (!needle) return true;
      return [
        permission.nameBn,
        permission.nameEn,
        permission.key,
        permission.module,
        permission.description,
      ]
        .filter(Boolean)
        .some((value) => (value as string).toLowerCase().includes(needle));
    });
  }, [apiPermissions, permissionTab, permissionSearch, actionFilter, contextFilter]);
  const permissionsPagination = useAdminPagination(filteredPermissions, [
    permissionTab,
    permissionSearch,
    actionFilter,
    contextFilter,
  ]);

  const refresh = async () => {
    await queryClient.invalidateQueries({ queryKey: ["admin-roles"] });
    await queryClient.invalidateQueries({ queryKey: ["admin-permissions"] });
    await queryClient.invalidateQueries({ queryKey: ["admin-users"] });
  };

  const deleteRole = (role: AdminRole) => {
    if (role.isBuiltIn) {
      showError(new Error(a.builtInProtected));
      return;
    }
    const count = userCountFor(role);
    if (count > 0) {
      ask({
        message: a.roleHasUsers(roleLabel(role.key), formatNumber(count)),
        action: async () => {
          throw new Error(a.roleHasUsers(roleLabel(role.key), formatNumber(count)));
        },
        successMessage: a.roleDeleted,
      });
      return;
    }
    ask({
      message: a.confirmDeleteRole(roleLabel(role.key)),
      action: () => adminService.deleteRole(role.key),
      successMessage: a.roleDeleted,
      onDone: refresh,
    });
  };

  return (
    <div className="space-y-5">
      <section className="space-y-3">
        <AdminHeaderPanel
          icon={
            <AdminIconSquare tone="blue">
              <MenuIcon name="roles" />
            </AdminIconSquare>
          }
          title={t.adminList.roleManagementTitle}
          subtitle={t.adminList.roleManagementSubtitle}
          action={
            <button
              type="button"
              className={adminBlueButtonClass}
              onClick={() => setShowRoleForm((value) => !value)}
            >
              + {a.addRole}
            </button>
          }
        />
        {rolesQuery.isError ? (
          <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-900 sm:text-sm">
            {a.dynamicRolesUnavailable}
          </p>
        ) : null}
        {showRoleForm ? (
          <RoleForm
            extraPermissions={extraPermissions}
            onDone={async () => {
              setShowRoleForm(false);
              showSuccess(a.roleCreated);
              await refresh();
            }}
            onError={showError}
          />
        ) : null}

        <div className="rounded-lg border border-emerald-900/10 bg-white p-3 shadow-sm sm:p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-stone-900 sm:text-base">
                {t.adminList.configuredRoles}
              </h3>
              <p className="text-xs text-stone-500">
                {t.adminList.rolesAvailable(formatNumber(filteredRoles.length))}
              </p>
            </div>
            <div className="w-full sm:w-64">
              <Input
                type="search"
                value={roleSearch}
                onChange={(event) => setRoleSearch(event.target.value)}
                placeholder={t.adminList.searchRoles}
                aria-label={t.adminList.searchRoles}
                className="py-2"
              />
            </div>
          </div>
          <div className="mt-3">
            <AdminListState
              isLoading={rolesQuery.isLoading}
              isError={false}
              error={null}
              isEmpty={filteredRoles.length === 0}
              emptyLabel={a.emptyList}
            >
              <AdminTable
                gridClass={ROLES_GRID}
                columns={[
                  t.adminList.columnRole,
                  t.adminList.columnDescription,
                  t.adminList.columnPermissions,
                  t.adminList.columnCreated,
                  t.adminList.actions,
                ]}
              >
                {rolesPagination.pageItems.map((role) => (
                  <div key={role.key}>
                    <AdminRow gridClass={ROLES_GRID}>
                      <div className="flex min-w-0 flex-1 items-start gap-2.5 md:items-center">
                        <AdminIconSquare tone={role.isBuiltIn ? "blue" : "amber"}>
                          <MenuIcon name="roles" />
                        </AdminIconSquare>
                        <div className="min-w-0">
                          <h4 className="truncate text-sm font-bold text-stone-900">
                            {roleLabel(role.key)}
                          </h4>
                          <p className="truncate text-xs text-stone-500">{role.key}</p>
                          <p className="mt-1 flex flex-wrap items-center gap-1.5 md:hidden">
                            <AdminBadge tone="blue">
                              {a.permissionCount(formatNumber(role.permissions.length))}
                            </AdminBadge>
                            <AdminBadge tone={role.isBuiltIn ? "teal" : "amber"}>
                              {role.isBuiltIn ? a.builtInRole : a.dynamicRole}
                            </AdminBadge>
                          </p>
                        </div>
                      </div>
                      <p className="hidden truncate text-sm text-stone-600 md:block">
                        {role.description || t.adminList.noDescription}
                      </p>
                      <span className="hidden md:block">
                        <AdminBadge tone="blue">
                          {a.permissionCount(formatNumber(role.permissions.length))}
                        </AdminBadge>
                      </span>
                      <p className="hidden text-sm text-stone-600 md:block">
                        {role.createdAt ? formatAdminTime(role.createdAt, language) : "—"}
                      </p>
                      <ActionMenu label={`${t.adminList.actionMenu}: ${roleLabel(role.key)}`}>
                        <button
                          type="button"
                          role="menuitem"
                          className={adminMenuItemClass}
                          onClick={() => setDetailKey(detailKey === role.key ? null : role.key)}
                        >
                          {detailKey === role.key ? a.hide : a.details}
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          className={adminMenuItemClass}
                          onClick={() => setEditingRole(role)}
                        >
                          {a.update}
                        </button>
                        {!role.isBuiltIn ? (
                          <button
                            type="button"
                            role="menuitem"
                            className={adminMenuDangerItemClass}
                            onClick={() => deleteRole(role)}
                          >
                            {a.delete}
                          </button>
                        ) : null}
                      </ActionMenu>
                    </AdminRow>
                    {detailKey === role.key ? (
                      <div className="mx-2 mb-2 space-y-1 rounded-lg border border-blue-100 bg-blue-50/60 p-3 text-xs text-stone-700 sm:text-sm md:mx-4">
                        <p>
                          <span className="font-medium text-stone-900">{a.permissions}: </span>
                          {role.permissions.length ? role.permissions.join(", ") : a.noPermissions}
                        </p>
                        <p>
                          <span className="font-medium text-stone-900">{a.menus}: </span>
                          {role.menus.length ? role.menus.join(", ") : a.noPermissions}
                        </p>
                        <p>
                          <span className="font-medium text-stone-900">{a.assignedUsers}: </span>
                          {users.filter((user) => user.role === role.key).length
                            ? users
                                .filter((user) => user.role === role.key)
                                .map((user) => user.name)
                                .join(", ")
                            : a.emptyList}
                        </p>
                        <p>
                          {a.userCount(formatNumber(userCountFor(role)))} ·{" "}
                          {a.menuCount(formatNumber(role.menus.length))}
                        </p>
                      </div>
                    ) : null}
                  </div>
                ))}
              </AdminTable>
            </AdminListState>
          </div>
          <div className="mt-3">
            <AdminPagination pagination={rolesPagination} />
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <div>
          <h2 className="text-base font-bold text-stone-900 sm:text-xl">
            {t.adminList.permissionManagementTitle}
          </h2>
          <p className="mt-0.5 text-xs leading-relaxed text-stone-600 sm:text-sm">
            {t.adminList.permissionManagementSubtitle}
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div
            role="tablist"
            aria-label={t.adminList.permissionManagementTitle}
            className="flex flex-wrap gap-1.5"
          >
            {(
              [
                { value: "custom", label: t.adminList.customPermissionsTab },
                { value: "builtIn", label: t.adminList.builtInPermissionsTab },
              ] as const
            ).map((tab) => (
              <button
                key={tab.value}
                type="button"
                role="tab"
                aria-selected={permissionTab === tab.value}
                onClick={() => setPermissionTab(tab.value)}
                className={cn(
                  "rounded-full px-3.5 py-2 text-xs font-semibold transition sm:text-sm",
                  permissionTab === tab.value
                    ? "bg-gradient-to-r from-emerald-800 via-teal-700 to-emerald-600 text-white shadow-sm"
                    : "border border-emerald-900/10 bg-white text-stone-700 hover:bg-emerald-50",
                )}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            className={adminGreenButtonClass}
            onClick={() => setShowPermissionForm((value) => !value)}
          >
            + {a.addPermission}
          </button>
        </div>

        {showPermissionForm ? (
          <PermissionForm
            onDone={async () => {
              setShowPermissionForm(false);
              showSuccess(a.permissionCreated);
              await refresh();
            }}
            onError={showError}
          />
        ) : null}

        <div className="flex flex-wrap items-center gap-2">
          <div className="min-w-0 flex-1">
            <Input
              type="search"
              value={permissionSearch}
              onChange={(event) => setPermissionSearch(event.target.value)}
              placeholder={t.adminList.searchPermissions}
              aria-label={t.adminList.searchPermissions}
              className="py-2"
            />
          </div>
          <Select
            value={actionFilter}
            onChange={(event) => setActionFilter(event.target.value)}
            aria-label={t.adminList.allActions}
            className="w-40 py-2"
          >
            <option value="">{t.adminList.allActions}</option>
            {actionOptions.map((action) => (
              <option key={action} value={action}>
                {action}
              </option>
            ))}
          </Select>
          <Select
            value={contextFilter}
            onChange={(event) => setContextFilter(event.target.value)}
            aria-label={t.adminList.allContexts}
            className="w-44 py-2"
          >
            <option value="">{t.adminList.allContexts}</option>
            {contextOptions.map((context) => (
              <option key={context} value={context}>
                {context}
              </option>
            ))}
          </Select>
        </div>

        <AdminListState
          isLoading={permissionsQuery.isLoading}
          isError={permissionsQuery.isError}
          error={permissionsQuery.error}
          isEmpty={filteredPermissions.length === 0}
          emptyLabel={a.emptyList}
        >
          <AdminTable
            gridClass={PERMISSIONS_GRID}
            columns={[
              t.adminList.columnPermission,
              t.adminList.columnKey,
              t.adminList.columnModule,
              t.adminList.columnFeature,
              t.adminList.columnResource,
              t.adminList.columnAction,
              t.adminList.columnContext,
              t.adminList.actions,
            ]}
          >
            {permissionsPagination.pageItems.map((permission) => {
              const name = language === "bn" ? permission.nameBn : permission.nameEn;
              return (
                <AdminRow key={permission.key} gridClass={PERMISSIONS_GRID}>
                  <div className="flex min-w-0 flex-1 items-start gap-2.5 md:items-center">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-100/80 ring-1 ring-emerald-200/70">
                      <MenuIcon name="roles" className="h-4.5 w-4.5" />
                    </span>
                    <div className="min-w-0">
                      <h4 className="truncate text-sm font-bold text-stone-900">{name}</h4>
                      <p className="truncate text-xs text-stone-500">
                        {permission.description || t.adminList.noDescription}
                      </p>
                      <p className="mt-1 flex flex-wrap items-center gap-1.5 md:hidden">
                        <code className="rounded-md bg-stone-100 px-1.5 py-0.5 text-[11px] text-stone-700">
                          {permission.key}
                        </code>
                        <AdminBadge tone="emerald">{permissionAction(permission)}</AdminBadge>
                      </p>
                    </div>
                  </div>
                  <span className="hidden md:block">
                    <code className="break-all rounded-md bg-stone-100 px-1.5 py-0.5 text-xs text-stone-700">
                      {permission.key}
                    </code>
                  </span>
                  <p className="hidden truncate text-sm text-stone-700 md:block">
                    {permission.module}
                  </p>
                  <p className="hidden truncate text-sm text-stone-700 md:block">
                    {permission.module}
                  </p>
                  <p className="hidden truncate text-sm text-stone-700 md:block">
                    {permissionResource(permission)}
                  </p>
                  <span className="hidden md:block">
                    <AdminBadge tone="emerald">{permissionAction(permission)}</AdminBadge>
                  </span>
                  <span className="hidden md:block">
                    <AdminBadge tone="blue">{t.adminList.contextAny}</AdminBadge>
                  </span>
                  <ActionMenu label={`${t.adminList.actionMenu}: ${name}`}>
                    <button
                      type="button"
                      role="menuitem"
                      className={adminMenuItemClass}
                      onClick={() => setEditingPermission(permission)}
                    >
                      {a.update}
                    </button>
                    {!permission.isBuiltIn ? (
                      <button
                        type="button"
                        role="menuitem"
                        className={adminMenuDangerItemClass}
                        onClick={() =>
                          ask({
                            message: a.confirmDeletePermission(name),
                            action: () => adminService.deletePermission(permission.key),
                            successMessage: a.permissionDeleted,
                            onDone: refresh,
                          })
                        }
                      >
                        {a.delete}
                      </button>
                    ) : null}
                  </ActionMenu>
                </AdminRow>
              );
            })}
          </AdminTable>
        </AdminListState>
        <AdminPagination pagination={permissionsPagination} />
      </section>

      <SidebarMenusAdmin />

      <AssignRoleSection
        roles={allRoles}
        extraPermissions={extraPermissions}
        onDone={async () => {
          showSuccess(a.assignedSaved);
          await refresh();
        }}
        onError={showError}
      />

      {editingRole ? (
        <CentreModal
          open
          kind="info"
          title={`${a.update}: ${roleLabel(editingRole.key)}`}
          message={a.rolesDescription}
          onClose={() => setEditingRole(null)}
          actions={[]}
        >
          <div className="mt-4 text-left">
            <RoleForm
              initial={editingRole}
              extraPermissions={extraPermissions}
              onDone={async () => {
                setEditingRole(null);
                showSuccess(a.roleUpdated);
                await refresh();
              }}
              onError={(error) => {
                setEditingRole(null);
                showError(error);
              }}
            />
          </div>
        </CentreModal>
      ) : null}
      {editingPermission ? (
        <CentreModal
          open
          kind="info"
          title={`${a.update}: ${language === "bn" ? editingPermission.nameBn : editingPermission.nameEn}`}
          message={a.rolesDescription}
          onClose={() => setEditingPermission(null)}
          actions={[]}
        >
          <div className="mt-4 text-left">
            <PermissionForm
              initial={editingPermission}
              onDone={async () => {
                setEditingPermission(null);
                showSuccess(a.permissionUpdated);
                await refresh();
              }}
              onError={(error) => {
                setEditingPermission(null);
                showError(error);
              }}
            />
          </div>
        </CentreModal>
      ) : null}
      {modals}
    </div>
  );
}

function RoleForm({
  initial,
  extraPermissions,
  onDone,
  onError,
}: {
  initial?: AdminRole;
  extraPermissions: { key: string; label: { bn: string; en: string } }[];
  onDone: () => void | Promise<void>;
  onError: (error: unknown) => void;
}) {
  const { t } = useLanguage();
  const a = t.adminManage;
  const [nameBn, setNameBn] = useState(initial?.nameBn ?? "");
  const [nameEn, setNameEn] = useState(initial?.nameEn ?? initial?.name ?? "");
  const [key, setKey] = useState(initial?.key ?? "");
  const [keyTouched, setKeyTouched] = useState(Boolean(initial));
  const [description, setDescription] = useState(initial?.description ?? "");
  const [permissions, setPermissions] = useState<string[]>(initial?.permissions ?? []);
  const [menus, setMenus] = useState<string[]>(initial?.menus ?? ["dashboard", "settings"]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    const nextErrors: Record<string, string> = {};
    if (!nameBn.trim() && !nameEn.trim()) nextErrors.name = a.validationRoleName;
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(key)) nextErrors.key = a.validationRoleKey;
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    setSaving(true);
    try {
      const input = {
        key,
        nameBn: nameBn.trim() || nameEn.trim(),
        nameEn: nameEn.trim() || nameBn.trim(),
        description: description.trim() || undefined,
        permissions,
        menus,
      };
      if (initial) await adminService.updateRole(initial.key, input);
      else await adminService.createRole(input);
      await onDone();
    } catch (error) {
      onError(error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="rounded-lg border border-emerald-100 bg-emerald-50/60 p-3 sm:p-4">
      <h3 className="text-sm font-bold text-stone-900 sm:text-base">
        {initial ? `${a.update}: ${initial.key}` : a.addRole}
      </h3>
      <div className="mt-3 space-y-3.5">
        <div className="grid gap-3 sm:grid-cols-2">
          <FormField id="role-name-bn" label={a.roleNameBn} error={errors.name}>
            <Input
              id="role-name-bn"
              value={nameBn}
              onChange={(e) => setNameBn(e.target.value)}
              className="py-2"
              {...fieldErrorProps("role-name-bn", errors.name)}
            />
          </FormField>
          <FormField id="role-name-en" label={a.roleNameEn}>
            <Input
              id="role-name-en"
              value={nameEn}
              onChange={(e) => {
                setNameEn(e.target.value);
                if (!keyTouched) setKey(slugify(e.target.value));
              }}
              className="py-2"
            />
          </FormField>
          <FormField id="role-key" label={a.roleKey} error={errors.key} hint={a.roleKeyHint}>
            <Input
              id="role-key"
              value={key}
              disabled={Boolean(initial)}
              onChange={(e) => {
                setKey(e.target.value);
                setKeyTouched(true);
              }}
              placeholder="market-manager"
              className="py-2"
              {...fieldErrorProps("role-key", errors.key)}
            />
          </FormField>
          <FormField id="role-description" label={a.description}>
            <textarea
              id="role-description"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className={textareaClass}
            />
          </FormField>
        </div>
        <PermissionMenuTicks
          permissions={permissions}
          menus={menus}
          onPermissionsChange={setPermissions}
          onMenusChange={setMenus}
          extraPermissions={extraPermissions}
        />
        <button
          type="button"
          disabled={saving}
          onClick={() => void submit()}
          className="inline-flex w-full items-center justify-center rounded-lg bg-gradient-to-r from-emerald-700 via-teal-600 to-amber-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md transition hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto sm:text-base"
        >
          {saving ? t.common.loading : initial ? a.save : a.addRole}
        </button>
      </div>
    </section>
  );
}

function PermissionForm({
  initial,
  onDone,
  onError,
}: {
  initial?: AdminPermission;
  onDone: () => void | Promise<void>;
  onError: (error: unknown) => void;
}) {
  const { t } = useLanguage();
  const a = t.adminManage;
  const modules = useMemo(
    () => Array.from(new Set(permissionCatalog.map((permission) => permission.key.split(".")[0]))),
    [],
  );
  const [nameBn, setNameBn] = useState(initial?.nameBn ?? "");
  const [nameEn, setNameEn] = useState(initial?.nameEn ?? "");
  const [key, setKey] = useState(initial?.key ?? "");
  const [moduleName, setModuleName] = useState(initial?.module ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    const nextErrors: Record<string, string> = {};
    if (!nameBn.trim() && !nameEn.trim()) nextErrors.name = a.validationPermissionName;
    if (!/^[a-z][a-z0-9-]*\.[a-z][a-z0-9-]*$/.test(key)) {
      nextErrors.key = a.validationPermissionKey;
    }
    if (!moduleName) nextErrors.module = a.validationModule;
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    setSaving(true);
    try {
      const input = {
        key,
        nameBn: nameBn.trim() || nameEn.trim(),
        nameEn: nameEn.trim() || nameBn.trim(),
        module: moduleName,
        description: description.trim() || undefined,
      };
      if (initial) await adminService.updatePermission(initial.key, input);
      else await adminService.createPermission(input);
      await onDone();
    } catch (error) {
      onError(error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="rounded-lg border border-emerald-100 bg-emerald-50/60 p-3 sm:p-4">
      <h3 className="text-sm font-bold text-stone-900 sm:text-base">
        {initial ? `${a.update}: ${initial.key}` : a.addPermission}
      </h3>
      <div className="mt-3 space-y-3.5">
        <div className="grid gap-3 sm:grid-cols-2">
          <FormField id="permission-name-bn" label={a.permissionNameBn} error={errors.name}>
            <Input
              id="permission-name-bn"
              value={nameBn}
              onChange={(e) => setNameBn(e.target.value)}
              className="py-2"
              {...fieldErrorProps("permission-name-bn", errors.name)}
            />
          </FormField>
          <FormField id="permission-name-en" label={a.permissionNameEn}>
            <Input
              id="permission-name-en"
              value={nameEn}
              onChange={(e) => setNameEn(e.target.value)}
              className="py-2"
            />
          </FormField>
          <FormField
            id="permission-key"
            label={a.permissionKey}
            error={errors.key}
            hint={a.permissionKeyHint}
          >
            <Input
              id="permission-key"
              value={key}
              disabled={Boolean(initial)}
              onChange={(e) => setKey(e.target.value)}
              placeholder="products.create"
              className="py-2"
              {...fieldErrorProps("permission-key", errors.key)}
            />
          </FormField>
          <FormField id="permission-module" label={a.permissionModule} error={errors.module}>
            <Select
              id="permission-module"
              value={moduleName}
              onChange={(e) => setModuleName(e.target.value)}
              className="py-2"
              {...fieldErrorProps("permission-module", errors.module)}
            >
              <option value="" disabled>
                {a.permissionModule}
              </option>
              {modules.map((moduleOption) => (
                <option key={moduleOption} value={moduleOption}>
                  {moduleOption}
                </option>
              ))}
            </Select>
          </FormField>
          <div className="sm:col-span-2">
            <FormField id="permission-description" label={a.description}>
              <textarea
                id="permission-description"
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className={textareaClass}
              />
            </FormField>
          </div>
        </div>
        <button
          type="button"
          disabled={saving}
          onClick={() => void submit()}
          className="inline-flex w-full items-center justify-center rounded-lg bg-gradient-to-r from-emerald-700 via-teal-600 to-amber-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md transition hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto sm:text-base"
        >
          {saving ? t.common.loading : initial ? a.save : a.addPermission}
        </button>
      </div>
    </section>
  );
}

/** Assign role + per-user permission/menu ticks from this page. */
function AssignRoleSection({
  roles,
  extraPermissions,
  onDone,
  onError,
}: {
  roles: AdminRole[];
  extraPermissions: { key: string; label: { bn: string; en: string } }[];
  onDone: () => void | Promise<void>;
  onError: (error: unknown) => void;
}) {
  const { t } = useLanguage();
  const a = t.adminManage;
  const roleLabel = useRoleLabel();
  const [search, setSearch] = useState("");
  const [userId, setUserId] = useState("");
  const [role, setRole] = useState("");
  const [permissions, setPermissions] = useState<string[]>([]);
  const [menus, setMenus] = useState<string[]>([]);
  const [error, setError] = useState<string>();
  const [saving, setSaving] = useState(false);

  const usersQuery = useQuery({
    queryKey: ["admin-users", "", "", search],
    queryFn: () => adminService.listUsers({ search: search.trim() || undefined }),
    retry: false,
    staleTime: 15_000,
  });
  const users = usersQuery.data?.items ?? [];

  const pickUser = (id: string) => {
    setUserId(id);
    const user = users.find((item) => item.id === id);
    if (user) {
      setRole(user.role);
      setPermissions(
        user.permissions?.length ? user.permissions : defaultPermissionsForRole(user.role),
      );
      setMenus(user.menus?.length ? user.menus : defaultMenusForRole(user.role));
    }
  };

  const pickRole = (roleKey: string) => {
    setRole(roleKey);
    const definition = roles.find((item) => item.key === roleKey);
    setPermissions(
      definition?.permissions.length ? definition.permissions : defaultPermissionsForRole(roleKey),
    );
    setMenus(definition?.menus.length ? definition.menus : defaultMenusForRole(roleKey));
  };

  const submit = async () => {
    if (!userId || !role) {
      setError(a.validationUser);
      return;
    }
    setError(undefined);
    setSaving(true);
    try {
      await adminService.assignUserRole(userId, { role, permissions, menus });
      await onDone();
    } catch (submitError) {
      onError(submitError);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="rounded-lg border border-emerald-100 bg-white p-3 shadow-sm sm:p-4">
      <h2 className="text-base font-bold text-stone-900 sm:text-lg">{a.assignTitle}</h2>
      <p className="mt-0.5 text-xs leading-relaxed text-stone-600 sm:text-sm">{a.assignHint}</p>
      <div className="mt-3 space-y-3.5">
        <div className="grid gap-3 sm:grid-cols-2">
          <FormField id="assign-search" label={a.searchPlaceholder}>
            <Input
              id="assign-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={a.searchPlaceholder}
              className="py-2"
            />
          </FormField>
          <FormField id="assign-user" label={a.selectUser} error={error}>
            <Select
              id="assign-user"
              value={userId}
              onChange={(e) => pickUser(e.target.value)}
              className="py-2"
              {...fieldErrorProps("assign-user", error)}
            >
              <option value="" disabled>
                {a.selectUser}
              </option>
              {users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name} ({user.email}) — {roleLabel(user.role)}
                </option>
              ))}
            </Select>
          </FormField>
          <FormField id="assign-role" label={a.role}>
            <Select
              id="assign-role"
              value={role}
              onChange={(e) => pickRole(e.target.value)}
              className="py-2"
            >
              <option value="" disabled>
                {a.selectRole}
              </option>
              {roles.map((roleOption) => (
                <option key={roleOption.key} value={roleOption.key}>
                  {roleLabel(roleOption.key)}
                </option>
              ))}
            </Select>
          </FormField>
        </div>
        {role ? (
          <PermissionMenuTicks
            permissions={permissions}
            menus={menus}
            onPermissionsChange={setPermissions}
            onMenusChange={setMenus}
            extraPermissions={extraPermissions}
            onResetToRoleDefault={() => pickRole(role)}
          />
        ) : null}
        <button
          type="button"
          disabled={saving}
          onClick={() => void submit()}
          className="inline-flex w-full items-center justify-center rounded-lg bg-gradient-to-r from-emerald-700 via-teal-600 to-amber-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md transition hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto sm:text-base"
        >
          {saving ? t.common.loading : a.assignSave}
        </button>
      </div>
    </section>
  );
}
