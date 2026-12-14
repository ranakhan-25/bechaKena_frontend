"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";

import {
  AdminListState,
  adminActionClass,
  adminCardClass,
  adminDangerActionClass,
  adminPrimaryActionClass,
  useAdminConfirm,
} from "@/components/admin/admin-shared";
import { useAdminRoles, useRoleLabel } from "@/components/admin/admin-management-roles";
import { PermissionMenuTicks } from "@/components/admin/permission-menu-ticks";
import { SidebarMenusAdmin } from "@/components/admin/sidebar-menus-admin";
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
import type { AdminPermission, AdminRole } from "@/types/admin";

/**
 * Admin রোল ও পারমিশন page (user screenshot + instruction,
 * 2026-12-14): add a new role / new permission from the top,
 * every role as cards with user/permission/menu counts and a
 * details view, assign role + per-user permission/menu ticks to
 * users from this page, update/delete roles and permissions.
 * Built-in roles (especially admin) are protected from deletion;
 * a role with assigned users cannot be deleted until they are
 * reassigned — warned in the centre modal, never orphaned.
 * Same shared tick component + contract as the ব্যবহারকারী
 * create/edit form. Admin-only server-side (src/types/admin.ts);
 * permissions enforced server-side, menu hiding is not security.
 */

const textareaClass =
  "w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100";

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

  const apiRoles = rolesQuery.data?.items ?? [];
  const builtIns: AdminRole[] = [ROLES.CUSTOMER, ROLES.SHOPKEEPER, ROLES.EMPLOYEE, ROLES.ADMIN].map(
    (key) => {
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
      };
    },
  );
  const dynamicRoles = apiRoles.filter((role) => !role.isBuiltIn);
  const allRoles = [...builtIns, ...dynamicRoles];
  const users = usersQuery.data?.items ?? [];
  const userCountFor = (role: AdminRole) =>
    role.userCount ?? users.filter((user) => user.role === role.key).length;

  const apiPermissions = permissionsQuery.data?.items ?? [];
  const extraPermissions = apiPermissions.map((permission) => ({
    key: permission.key,
    label: { bn: permission.nameBn, en: permission.nameEn },
  }));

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
      // Warn + block: never silently orphan assigned users.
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
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-stone-900 sm:text-lg">{a.rolesTitle}</h2>
          <p className="mt-0.5 text-xs leading-relaxed text-stone-600 sm:text-sm">
            {a.rolesDescription}
          </p>
          {rolesQuery.isError ? (
            <p className="mt-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-900 sm:text-sm">
              {a.dynamicRolesUnavailable}
            </p>
          ) : null}
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className={adminPrimaryActionClass}
            onClick={() => setShowRoleForm((value) => !value)}
          >
            + {a.addRole}
          </button>
          <button
            type="button"
            className={adminPrimaryActionClass}
            onClick={() => setShowPermissionForm((value) => !value)}
          >
            + {a.addPermission}
          </button>
        </div>
      </div>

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

      <div className="grid gap-3 lg:grid-cols-2">
        {allRoles.map((role) => (
          <article key={role.key} className={adminCardClass}>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <h3 className="truncate text-sm font-bold text-stone-900 sm:text-base">
                  {roleLabel(role.key)}
                </h3>
                <p className="mt-0.5 text-xs text-stone-500">{role.key}</p>
                {role.description ? (
                  <p className="mt-1 text-xs leading-relaxed text-stone-600 sm:text-sm">
                    {role.description}
                  </p>
                ) : null}
                <p className="mt-1 text-xs text-stone-600 sm:text-sm">
                  {a.userCount(formatNumber(userCountFor(role)))} ·{" "}
                  {a.permissionCount(formatNumber(role.permissions.length))} ·{" "}
                  {a.menuCount(formatNumber(role.menus.length))}
                </p>
              </div>
              <span className="rounded-full bg-teal-100 px-2.5 py-1 text-xs font-semibold text-teal-900">
                {role.isBuiltIn ? a.builtInRole : a.dynamicRole}
              </span>
            </div>
            {detailKey === role.key ? (
              <div className="mt-2 space-y-1 text-xs text-stone-600 sm:text-sm">
                <p>
                  <span className="font-medium text-stone-800">{a.permissions}: </span>
                  {role.permissions.length ? role.permissions.join(", ") : a.noPermissions}
                </p>
                <p>
                  <span className="font-medium text-stone-800">{a.menus}: </span>
                  {role.menus.length ? role.menus.join(", ") : a.noPermissions}
                </p>
                <p>
                  <span className="font-medium text-stone-800">{a.assignedUsers}: </span>
                  {users.filter((user) => user.role === role.key).length
                    ? users
                        .filter((user) => user.role === role.key)
                        .map((user) => user.name)
                        .join(", ")
                    : a.emptyList}
                </p>
              </div>
            ) : null}
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                className={adminActionClass}
                onClick={() => setDetailKey(detailKey === role.key ? null : role.key)}
              >
                {detailKey === role.key ? a.hide : a.details}
              </button>
              <button
                type="button"
                className={adminActionClass}
                onClick={() => setEditingRole(role)}
              >
                {a.update}
              </button>
              {!role.isBuiltIn ? (
                <button
                  type="button"
                  className={adminDangerActionClass}
                  onClick={() => deleteRole(role)}
                >
                  {a.delete}
                </button>
              ) : null}
            </div>
          </article>
        ))}
      </div>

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

      <section>
        <h2 className="text-base font-bold text-stone-900 sm:text-lg">{a.allPermissionsTitle}</h2>
        <div className="mt-3">
          <AdminListState
            isLoading={permissionsQuery.isLoading}
            isError={permissionsQuery.isError}
            error={permissionsQuery.error}
            isEmpty={apiPermissions.length === 0}
            emptyLabel={a.emptyList}
          >
            <div className="grid gap-3 lg:grid-cols-2">
              {apiPermissions.map((permission) => (
                <article key={permission.key} className={adminCardClass}>
                  <h3 className="text-sm font-bold text-stone-900 sm:text-base">
                    {language === "bn" ? permission.nameBn : permission.nameEn}
                  </h3>
                  <p className="mt-0.5 text-xs text-stone-500">
                    {permission.key} · {permission.module}
                  </p>
                  {permission.description ? (
                    <p className="mt-1 text-xs leading-relaxed text-stone-600 sm:text-sm">
                      {permission.description}
                    </p>
                  ) : null}
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      className={adminActionClass}
                      onClick={() => setEditingPermission(permission)}
                    >
                      {a.update}
                    </button>
                    <button
                      type="button"
                      className={adminDangerActionClass}
                      onClick={() =>
                        ask({
                          message: a.confirmDeletePermission(
                            language === "bn" ? permission.nameBn : permission.nameEn,
                          ),
                          action: () => adminService.deletePermission(permission.key),
                          successMessage: a.permissionDeleted,
                          onDone: refresh,
                        })
                      }
                    >
                      {a.delete}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </AdminListState>
        </div>
      </section>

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
