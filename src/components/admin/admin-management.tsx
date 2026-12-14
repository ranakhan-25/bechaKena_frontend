"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import Image from "next/image";
import { useMemo, useState } from "react";

import {
  AdminListState,
  StatusBadge,
  adminActionClass,
  adminCardClass,
  adminDangerActionClass,
  adminPrimaryActionClass,
  formatAdminTime,
  useAdminConfirm,
} from "@/components/admin/admin-shared";
import { AdminCreateUserForm } from "@/components/admin/admin-create-user-form";
import { PermissionMenuTicks } from "@/components/admin/permission-menu-ticks";
import { defaultMenusForRole, defaultPermissionsForRole } from "@/lib/config/permissions";
import { cn } from "@/lib/utils/cn";
import { useAdminRoles, useRoleLabel } from "@/components/admin/admin-management-roles";
import { MarketRequests } from "@/components/admin/market-requests";
import { ShareIconButton, ShareModal, type ShareTarget } from "@/components/share/share-modal";
import { FormField } from "@/components/auth/form-field";
import { CentreModal } from "@/components/ui/centre-modal";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { adminService } from "@/lib/api/project-api";
import { ROLES } from "@/lib/constants/roles";
import { useLanguage } from "@/lib/i18n/language-context";
import type { AdminManagedItem, AdminUser, ManagedItemStatus, ManagedKind } from "@/types/admin";

/**
 * Admin full control screens (user rules, 2026-12-14): every role
 * and every user (view/update/ban/unban/delete + create under any
 * role), and every product/business/market (update/delete/set
 * pending|suspended|active). Destructive/status actions confirm in
 * the big centre modal first, result in the centre modal after.
 * Honest empty/backend-not-ready states, no dummy data. These
 * screens render only in the admin dashboard; the backend must
 * enforce the admin guard + audit log server-side
 * (src/types/admin.ts) — UI hiding is not security.
 */

function userStatusLabel(
  status: AdminUser["status"],
  t: ReturnType<typeof useLanguage>["t"],
): string {
  switch (status) {
    case "pending":
      return t.adminManage.statusPending;
    case "active":
      return t.adminManage.statusActive;
    case "rejected":
      return t.adminManage.statusRejected;
    case "banned":
      return t.adminManage.statusBanned;
    case "deleted":
      return t.adminManage.statusDeleted;
  }
}

function itemStatusLabel(
  status: ManagedItemStatus,
  t: ReturnType<typeof useLanguage>["t"],
): string {
  switch (status) {
    case "active":
      return t.adminManage.statusActive;
    case "approved":
      return t.adminManage.statusApproved;
    case "pending":
      return t.adminManage.statusPending;
    case "suspended":
      return t.adminManage.statusSuspended;
    case "deleted":
      return t.adminManage.statusDeleted;
  }
}

/** ব্যবহারকারী — all users, search + role filter, full control. */
export function AdminUsers() {
  const { t, language } = useLanguage();
  const a = t.adminManage;
  const roleLabel = useRoleLabel();
  const queryClient = useQueryClient();
  const { ask, showSuccess, showError, modals } = useAdminConfirm();
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [showCreate, setShowCreate] = useState(false);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [editing, setEditing] = useState<AdminUser | null>(null);
  const rolesQuery = useAdminRoles();

  const query = useQuery({
    queryKey: ["admin-users", roleFilter, statusFilter, search],
    queryFn: () =>
      adminService.listUsers({
        role: roleFilter || undefined,
        status: statusFilter || undefined,
        search: search.trim() || undefined,
      }),
    retry: false,
    staleTime: 15_000,
  });
  const users = query.data?.items ?? [];

  const refresh = async () => {
    await queryClient.invalidateQueries({ queryKey: ["admin-users"] });
  };

  const roleOptions = useMemo(() => {
    const dynamic = (rolesQuery.data?.items ?? []).filter((role) => !role.isBuiltIn);
    return [
      { key: ROLES.CUSTOMER, label: a.roleCustomer },
      { key: ROLES.SHOPKEEPER, label: a.roleBusiness },
      { key: ROLES.EMPLOYEE, label: a.roleEmployee },
      { key: ROLES.ADMIN, label: a.roleAdmin },
      ...dynamic.map((role) => ({ key: role.key, label: role.name })),
    ];
  }, [a, rolesQuery.data]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-stone-900 sm:text-lg">{a.usersTitle}</h2>
          <p className="mt-0.5 text-xs leading-relaxed text-stone-600 sm:text-sm">
            {a.usersDescription}
          </p>
        </div>
        <button
          type="button"
          className={adminPrimaryActionClass}
          onClick={() => setShowCreate((value) => !value)}
        >
          + {a.createUser}
        </button>
      </div>

      {showCreate ? (
        <AdminCreateUserForm
          onCreated={async () => {
            setShowCreate(false);
            await refresh();
          }}
        />
      ) : null}

      <div className="flex flex-wrap items-center gap-2">
        <div className="min-w-0 flex-1">
          <Input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={a.searchPlaceholder}
            aria-label={a.searchPlaceholder}
            className="py-2"
          />
        </div>
        <Select
          value={roleFilter}
          onChange={(event) => setRoleFilter(event.target.value)}
          aria-label={a.role}
          className="w-40 py-2"
        >
          <option value="">{a.allRoles}</option>
          {roleOptions.map((role) => (
            <option key={role.key} value={role.key}>
              {role.label}
            </option>
          ))}
        </Select>
        <Select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          aria-label={a.status}
          className="w-40 py-2"
        >
          <option value="">{a.allStatuses}</option>
          <option value="pending">{a.statusPending}</option>
          <option value="active">{a.statusActive}</option>
          <option value="rejected">{a.statusRejected}</option>
          <option value="banned">{a.statusBanned}</option>
          <option value="deleted">{a.statusDeleted}</option>
        </Select>
        <div
          role="group"
          aria-label={`${a.gridView} / ${a.listView}`}
          className="flex rounded-lg bg-stone-100 p-1"
        >
          {(
            [
              { value: "grid", label: a.gridView },
              { value: "list", label: a.listView },
            ] as const
          ).map((option) => (
            <button
              key={option.value}
              type="button"
              aria-pressed={view === option.value}
              onClick={() => setView(option.value)}
              className={cn(
                "rounded-md px-3 py-1.5 text-xs font-semibold transition sm:text-sm",
                view === option.value
                  ? "bg-gradient-to-r from-emerald-700 via-teal-600 to-amber-600 text-white shadow-sm"
                  : "text-stone-600 hover:text-stone-900",
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <AdminListState
        isLoading={query.isLoading}
        isError={query.isError}
        error={query.error}
        isEmpty={users.length === 0}
        emptyLabel={a.emptyUsers}
      >
        <div className={view === "grid" ? "grid gap-3 sm:grid-cols-2 xl:grid-cols-3" : "space-y-2"}>
          {users.map((user) => (
            <article key={user.id} className={adminCardClass}>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex min-w-0 items-start gap-3">
                  {user.image ? (
                    <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full">
                      <Image
                        src={user.image}
                        alt={user.name}
                        fill
                        sizes="48px"
                        className="object-cover"
                      />
                    </span>
                  ) : (
                    <span
                      aria-hidden="true"
                      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-emerald-600 via-teal-600 to-amber-600 text-base font-bold text-white"
                    >
                      {user.name.charAt(0)}
                    </span>
                  )}
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-bold text-stone-900 sm:text-base">
                      {user.name}
                    </h3>
                    <p className="mt-0.5 break-all text-xs text-stone-600 sm:text-sm">
                      {user.email} · {user.phone}
                    </p>
                    <p className="mt-0.5 text-xs text-stone-600 sm:text-sm">
                      <span className="rounded-full bg-teal-100 px-2 py-0.5 font-semibold text-teal-900">
                        {roleLabel(user.role)}
                      </span>
                      {user.businessName ? ` · ${user.businessName}` : ""}
                    </p>
                    <p className="mt-0.5 text-xs text-stone-500">
                      {a.joinedAt}: {formatAdminTime(user.createdAt, language)}
                    </p>
                  </div>
                </div>
                <StatusBadge status={user.status} label={userStatusLabel(user.status, t)} />
              </div>
              {detailId === user.id ? (
                <dl className="mt-2 space-y-1 text-xs text-stone-600 sm:text-sm">
                  <div>
                    <dt className="inline font-medium text-stone-800">{a.joinedAt}: </dt>
                    <dd className="inline">{formatAdminTime(user.createdAt, language)}</dd>
                  </div>
                  {user.updatedAt ? (
                    <div>
                      <dt className="inline font-medium text-stone-800">{a.update}: </dt>
                      <dd className="inline">{formatAdminTime(user.updatedAt, language)}</dd>
                    </div>
                  ) : null}
                  {user.permissions?.length ? (
                    <div>
                      <dt className="inline font-medium text-stone-800">{a.permissions}: </dt>
                      <dd className="inline">{user.permissions.join(", ")}</dd>
                    </div>
                  ) : null}
                  {user.menus?.length ? (
                    <div>
                      <dt className="inline font-medium text-stone-800">{a.menus}: </dt>
                      <dd className="inline">{user.menus.join(", ")}</dd>
                    </div>
                  ) : null}
                </dl>
              ) : null}
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  className={adminActionClass}
                  onClick={() => setDetailId(detailId === user.id ? null : user.id)}
                >
                  {detailId === user.id ? a.hide : a.view}
                </button>
                <button type="button" className={adminActionClass} onClick={() => setEditing(user)}>
                  {a.update}
                </button>
                {user.status === "pending" || user.status === "rejected" ? (
                  <button
                    type="button"
                    className={adminPrimaryActionClass}
                    onClick={() =>
                      ask({
                        message: a.confirmApproveUser(user.name),
                        action: () => adminService.approveUser(user.id),
                        successMessage: a.userApproved,
                        onDone: refresh,
                      })
                    }
                  >
                    {a.activate}
                  </button>
                ) : null}
                {user.status === "pending" || user.status === "active" ? (
                  <button
                    type="button"
                    className={adminDangerActionClass}
                    onClick={() =>
                      ask({
                        message: a.confirmRejectUser(user.name),
                        action: () => adminService.rejectUser(user.id),
                        successMessage: a.userRejected,
                        onDone: refresh,
                      })
                    }
                  >
                    {a.reject}
                  </button>
                ) : null}
                {user.status === "deleted" ||
                user.status === "rejected" ||
                user.status === "banned" ? (
                  <button
                    type="button"
                    className={adminPrimaryActionClass}
                    onClick={() =>
                      ask({
                        message: a.confirmRestoreUser(user.name),
                        action: () => adminService.restoreUser(user.id),
                        successMessage: a.userRestored,
                        onDone: refresh,
                      })
                    }
                  >
                    {a.restore}
                  </button>
                ) : null}
                {user.status === "banned" ? (
                  <button
                    type="button"
                    className={adminActionClass}
                    onClick={() =>
                      ask({
                        message: a.confirmUnbanUser(user.name),
                        action: () => adminService.unbanUser(user.id),
                        successMessage: a.userUnbanned,
                        onDone: refresh,
                      })
                    }
                  >
                    {a.unban}
                  </button>
                ) : user.status === "active" ? (
                  <button
                    type="button"
                    className={adminDangerActionClass}
                    onClick={() =>
                      ask({
                        message: a.confirmBanUser(user.name),
                        action: () => adminService.banUser(user.id),
                        successMessage: a.userBanned,
                        onDone: refresh,
                      })
                    }
                  >
                    {a.ban}
                  </button>
                ) : null}
                {user.status !== "deleted" ? (
                  <button
                    type="button"
                    className={adminDangerActionClass}
                    onClick={() =>
                      ask({
                        message: a.confirmDeleteUser(user.name),
                        action: () => adminService.deleteUser(user.id),
                        successMessage: a.userDeleted,
                        onDone: refresh,
                      })
                    }
                  >
                    {a.delete}
                  </button>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      </AdminListState>

      {editing ? (
        <EditUserModal
          user={editing}
          roleOptions={roleOptions}
          onClose={() => setEditing(null)}
          onSaved={async () => {
            setEditing(null);
            showSuccess(a.userUpdated);
            await refresh();
          }}
          onError={showError}
        />
      ) : null}
      {modals}
    </div>
  );
}

function EditUserModal({
  user,
  roleOptions,
  onClose,
  onSaved,
  onError,
}: {
  user: AdminUser;
  roleOptions: { key: string; label: string }[];
  onClose: () => void;
  onSaved: () => void | Promise<void>;
  onError: (error: unknown) => void;
}) {
  const { t } = useLanguage();
  const a = t.adminManage;
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [phone, setPhone] = useState(user.phone);
  const [role, setRole] = useState(user.role);
  const [status, setStatus] = useState<AdminUser["status"]>(user.status);
  const [permissions, setPermissions] = useState<string[]>(
    user.permissions?.length ? user.permissions : defaultPermissionsForRole(user.role),
  );
  const [menus, setMenus] = useState<string[]>(
    user.menus?.length ? user.menus : defaultMenusForRole(user.role),
  );
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    try {
      // Never a password here — admin update cannot set/read one.
      await adminService.updateUser(user.id, {
        name,
        email,
        phone,
        role,
        status,
        permissions,
        menus,
      });
      await onSaved();
    } catch (error) {
      onClose();
      onError(error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <CentreModal
      open
      kind="info"
      title={`${a.update}: ${user.name}`}
      message={a.usersDescription}
      onClose={onClose}
      actions={[
        {
          label: saving ? t.common.loading : a.save,
          primary: true,
          onClick: () => void save(),
        },
      ]}
    >
      <div className="mt-4 space-y-3 text-left">
        <FormField id="edit-user-name" label={a.name}>
          <Input
            id="edit-user-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="py-2"
          />
        </FormField>
        <div className="grid gap-3 sm:grid-cols-2">
          <FormField id="edit-user-email" label={a.email}>
            <Input
              id="edit-user-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="py-2"
            />
          </FormField>
          <FormField id="edit-user-phone" label={a.phone}>
            <Input
              id="edit-user-phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="py-2"
            />
          </FormField>
          <FormField id="edit-user-role" label={a.role}>
            <Select
              id="edit-user-role"
              value={role}
              onChange={(e) => {
                setRole(e.target.value);
                setPermissions(defaultPermissionsForRole(e.target.value));
                setMenus(defaultMenusForRole(e.target.value));
              }}
              className="py-2"
            >
              {roleOptions.map((option) => (
                <option key={option.key} value={option.key}>
                  {option.label}
                </option>
              ))}
              {roleOptions.some((option) => option.key === role) ? null : (
                <option value={role}>{role}</option>
              )}
            </Select>
          </FormField>
          <FormField id="edit-user-status" label={a.status}>
            <Select
              id="edit-user-status"
              value={status}
              onChange={(e) => setStatus(e.target.value as AdminUser["status"])}
              className="py-2"
            >
              <option value="pending">{a.statusPending}</option>
              <option value="active">{a.statusActive}</option>
              <option value="rejected">{a.statusRejected}</option>
              <option value="banned">{a.statusBanned}</option>
              <option value="deleted">{a.statusDeleted}</option>
            </Select>
          </FormField>
        </div>
        <PermissionMenuTicks
          permissions={permissions}
          menus={menus}
          onPermissionsChange={setPermissions}
          onMenusChange={setMenus}
          onResetToRoleDefault={() => {
            setPermissions(defaultPermissionsForRole(role));
            setMenus(defaultMenusForRole(role));
          }}
        />
      </div>
    </CentreModal>
  );
}

/** রোল ও পারমিশন — every built-in + dynamic role with permissions/menus. */
export function AdminRoles() {
  const { t } = useLanguage();
  const a = t.adminManage;
  const roleLabel = useRoleLabel();
  const query = useAdminRoles();
  const roles = query.data?.items ?? [];

  // Built-in roles are real system roles; if the roles endpoint is
  // not live yet, still show them honestly and say dynamic roles
  // will appear once the backend is live.
  const builtIns = [ROLES.CUSTOMER, ROLES.SHOPKEEPER, ROLES.EMPLOYEE, ROLES.ADMIN].map((key) => ({
    key,
    name: roleLabel(key),
    isBuiltIn: true,
    permissions: roles.find((role) => role.key === key)?.permissions ?? [],
    menus: roles.find((role) => role.key === key)?.menus ?? [],
  }));
  const dynamic = roles.filter((role) => !role.isBuiltIn);
  const all = [...builtIns, ...dynamic];

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-base font-bold text-stone-900 sm:text-lg">{a.rolesTitle}</h2>
        <p className="mt-0.5 text-xs leading-relaxed text-stone-600 sm:text-sm">
          {a.rolesDescription}
        </p>
        {query.isError ? (
          <p className="mt-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-900 sm:text-sm">
            {a.dynamicRolesUnavailable}
          </p>
        ) : null}
      </div>
      <div className="grid gap-3 lg:grid-cols-2">
        {all.map((role) => (
          <article key={role.key} className={adminCardClass}>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <h3 className="text-sm font-bold text-stone-900 sm:text-base">{role.name}</h3>
              <span className="rounded-full bg-teal-100 px-2.5 py-1 text-xs font-semibold text-teal-900">
                {role.isBuiltIn ? a.builtInRole : a.dynamicRole}
              </span>
            </div>
            <p className="mt-2 text-xs text-stone-600 sm:text-sm">
              <span className="font-medium text-stone-800">{a.permissions}: </span>
              {role.permissions.length ? role.permissions.join(", ") : a.noPermissions}
            </p>
            <p className="mt-1 text-xs text-stone-600 sm:text-sm">
              <span className="font-medium text-stone-800">{a.menus}: </span>
              {role.menus.length ? role.menus.join(", ") : a.noPermissions}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}

/** পণ্য/ব্যবসা/মার্কেট — admin lists with update/delete/status. */
export function AdminManagedList({ kind }: { kind: ManagedKind }) {
  const { t, language, formatNumber } = useLanguage();
  const a = t.adminManage;
  const queryClient = useQueryClient();
  const { ask, showSuccess, showError, modals } = useAdminConfirm();
  const [editing, setEditing] = useState<AdminManagedItem | null>(null);
  const [shareTarget, setShareTarget] = useState<ShareTarget | null>(null);

  const query = useQuery({
    queryKey: ["admin-managed", kind],
    queryFn: () => adminService.listManaged(kind),
    retry: false,
    staleTime: 15_000,
  });
  const items = query.data?.items ?? [];
  const title =
    kind === "products"
      ? a.productsTitle
      : kind === "businesses"
        ? a.businessesTitle
        : a.marketsTitle;

  const refresh = async () => {
    await queryClient.invalidateQueries({ queryKey: ["admin-managed", kind] });
  };

  const setStatus = (item: AdminManagedItem, status: ManagedItemStatus) =>
    ask({
      message: a.confirmStatus(item.name, itemStatusLabel(status, t)),
      action: () => adminService.setManagedStatus(kind, item.id, status),
      successMessage: a.statusChanged,
      onDone: refresh,
    });

  return (
    <div className="space-y-5">
      {kind === "markets" ? <MarketRequests /> : null}
      <section>
        <h2 className="text-base font-bold text-stone-900 sm:text-lg">{title}</h2>
        <p className="mt-0.5 text-xs leading-relaxed text-stone-600 sm:text-sm">
          {a.listDescription}
        </p>
        <div className="mt-3">
          <AdminListState
            isLoading={query.isLoading}
            isError={query.isError}
            error={query.error}
            isEmpty={items.length === 0}
            emptyLabel={a.emptyList}
          >
            <div className="grid gap-3 lg:grid-cols-2">
              {items.map((item) => (
                <article key={item.id} className={adminCardClass}>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-bold text-stone-900 sm:text-base">
                        {item.name}
                      </h3>
                      <p className="mt-0.5 text-xs text-stone-600 sm:text-sm">
                        {item.businessName || item.ownerName
                          ? `${a.owner}: ${item.businessName ?? item.ownerName}`
                          : ""}
                        {item.location ? ` · ${a.location}: ${item.location}` : ""}
                        {item.retailPrice != null
                          ? ` · ${a.price}: ৳${formatNumber(item.retailPrice)}`
                          : ""}
                      </p>
                      <p className="mt-0.5 text-xs text-stone-500">
                        {a.createdAt}: {formatAdminTime(item.createdAt, language)}
                      </p>
                    </div>
                    <span className="flex shrink-0 items-center gap-2">
                      <StatusBadge status={item.status} label={itemStatusLabel(item.status, t)} />
                      <ShareIconButton
                        label={`${a.share}: ${item.name}`}
                        onClick={() =>
                          setShareTarget({
                            name: item.name,
                            path: `/${kind}/${item.id}`,
                            text: item.location ?? undefined,
                            isPublic: item.status === "active" || item.status === "approved",
                          })
                        }
                      />
                    </span>
                  </div>
                  {item.status !== "deleted" ? (
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        type="button"
                        className={adminActionClass}
                        onClick={() => setEditing(item)}
                      >
                        {a.update}
                      </button>
                      {item.status !== "active" ? (
                        <button
                          type="button"
                          className={adminActionClass}
                          onClick={() => setStatus(item, "active")}
                        >
                          {a.setActive}
                        </button>
                      ) : null}
                      {item.status !== "pending" ? (
                        <button
                          type="button"
                          className={adminActionClass}
                          onClick={() => setStatus(item, "pending")}
                        >
                          {a.setPending}
                        </button>
                      ) : null}
                      {item.status !== "suspended" ? (
                        <button
                          type="button"
                          className={adminDangerActionClass}
                          onClick={() => setStatus(item, "suspended")}
                        >
                          {a.setSuspended}
                        </button>
                      ) : null}
                      <button
                        type="button"
                        className={adminDangerActionClass}
                        onClick={() =>
                          ask({
                            message: a.confirmDeleteItem(item.name),
                            action: () => adminService.deleteManaged(kind, item.id),
                            successMessage: a.itemDeleted,
                            onDone: refresh,
                          })
                        }
                      >
                        {a.delete}
                      </button>
                    </div>
                  ) : null}
                </article>
              ))}
            </div>
          </AdminListState>
        </div>
      </section>

      {editing ? (
        <EditManagedModal
          kind={kind}
          item={editing}
          onClose={() => setEditing(null)}
          onSaved={async () => {
            setEditing(null);
            showSuccess(a.itemUpdated);
            await refresh();
          }}
          onError={showError}
        />
      ) : null}
      <ShareModal
        key={shareTarget?.path ?? "none"}
        target={shareTarget}
        onClose={() => setShareTarget(null)}
      />
      {modals}
    </div>
  );
}

function EditManagedModal({
  kind,
  item,
  onClose,
  onSaved,
  onError,
}: {
  kind: ManagedKind;
  item: AdminManagedItem;
  onClose: () => void;
  onSaved: () => void | Promise<void>;
  onError: (error: unknown) => void;
}) {
  const { t } = useLanguage();
  const a = t.adminManage;
  const [name, setName] = useState(item.name);
  const [location, setLocation] = useState(item.location ?? "");
  const [retailPrice, setRetailPrice] = useState(
    item.retailPrice != null ? String(item.retailPrice) : "",
  );
  const [status, setStatus] = useState<ManagedItemStatus>(item.status);
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    try {
      await adminService.updateManaged(kind, item.id, {
        name,
        status,
        ...(kind === "products"
          ? { retailPrice: retailPrice ? Number(retailPrice) : undefined }
          : { location }),
      });
      await onSaved();
    } catch (error) {
      onClose();
      onError(error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <CentreModal
      open
      kind="info"
      title={`${a.update}: ${item.name}`}
      message={a.listDescription}
      onClose={onClose}
      actions={[
        {
          label: saving ? t.common.loading : a.save,
          primary: true,
          onClick: () => void save(),
        },
      ]}
    >
      <div className="mt-4 space-y-3 text-left">
        <FormField id="edit-item-name" label={a.name}>
          <Input
            id="edit-item-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="py-2"
          />
        </FormField>
        {kind === "products" ? (
          <FormField id="edit-item-price" label={t.createForms.retailPrice}>
            <Input
              id="edit-item-price"
              type="number"
              inputMode="decimal"
              min="0"
              value={retailPrice}
              onChange={(e) => setRetailPrice(e.target.value)}
              className="py-2"
            />
          </FormField>
        ) : (
          <FormField id="edit-item-location" label={a.location}>
            <Input
              id="edit-item-location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="py-2"
            />
          </FormField>
        )}
        <FormField id="edit-item-status" label={a.status}>
          <Select
            id="edit-item-status"
            value={status}
            onChange={(e) => setStatus(e.target.value as ManagedItemStatus)}
            className="py-2"
          >
            <option value="active">{a.statusActive}</option>
            <option value="pending">{a.statusPending}</option>
            <option value="suspended">{a.statusSuspended}</option>
            <option value="deleted">{a.statusDeleted}</option>
          </Select>
        </FormField>
      </div>
    </CentreModal>
  );
}
