"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";

import {
  ActionMenu,
  AdminBadge,
  AdminHeaderPanel,
  AdminIconSquare,
  AdminListState,
  AdminPagination,
  AdminRow,
  AdminStatBox,
  AdminTable,
  StatusBadge,
  adminGreenButtonClass,
  adminMenuDangerItemClass,
  adminMenuItemClass,
  formatAdminTime,
  useAdminConfirm,
  useAdminPagination,
} from "@/components/admin/admin-shared";
import { AdminCreateUserForm } from "@/components/admin/admin-create-user-form";
import { MenuIcon } from "@/components/dashboard/menu-icon";
import { useAdminRoles, useRoleLabel } from "@/components/admin/admin-management-roles";
import { LocalizedKeyChips } from "@/components/admin/localized-key-chips";
import { MarketRequests } from "@/components/admin/market-requests";
import { SendNotificationModal } from "@/components/admin/send-notification-modal";
import { ShareModal, type ShareTarget } from "@/components/share/share-modal";
import { FormField } from "@/components/auth/form-field";
import { CentreModal } from "@/components/ui/centre-modal";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { adminService } from "@/lib/api/project-api";
import { routes } from "@/lib/constants/routes";
import { ROLES } from "@/lib/constants/roles";
import { useLanguage } from "@/lib/i18n/language-context";
import type { AdminManagedItem, AdminUser, ManagedItemStatus, ManagedKind } from "@/types/admin";

/**
 * Admin full-control screens (user rules, 2026-12-14): ব্যবহারকারী
 * page like the user's example (header panel, coloured stat
 * boxes, search + role/status filters, USER|EMAIL|PHONE|ROLE|
 * STATUS|CREATED table) and পণ্য/ব্যবসা/মার্কেট managed lists.
 * Desktop rows / mobile compact cards, static pagination (5/page
 * default + per-page dropdown), ALL row actions inside the
 * three-dot menu. Counts are real API counts only — no demo
 * data. Destructive/status actions confirm in the big centre
 * modal. Admin-only server-side (src/types/admin.ts).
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
    case "rejected":
      return t.adminManage.statusRejected;
    case "deleted":
      return t.adminManage.statusDeleted;
  }
}

const USERS_GRID =
  "md:grid-cols-[minmax(0,1.8fr)_minmax(0,1.6fr)_minmax(0,1fr)_auto_auto_minmax(0,1fr)_auto]";

/** ব্যবহারকারী — all users, search + role/status filter, full control. */
export function AdminUsers() {
  const { t, language, formatNumber } = useLanguage();
  const a = t.adminManage;
  const roleLabel = useRoleLabel();
  const queryClient = useQueryClient();
  const { ask, showSuccess, showError, modals } = useAdminConfirm();
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [editing, setEditing] = useState<AdminUser | null>(null);
  const [notifyTarget, setNotifyTarget] = useState<AdminUser | null>(null);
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
  const users = useMemo(() => query.data?.items ?? [], [query.data]);
  const pagination = useAdminPagination(users, [search, roleFilter, statusFilter]);
  const activeThisPage = pagination.pageItems.filter((user) => user.status === "active").length;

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

  const rowActions = (user: AdminUser) => (
    <ActionMenu label={`${t.adminList.actionMenu}: ${user.name}`}>
      <button
        type="button"
        role="menuitem"
        className={adminMenuItemClass}
        onClick={() => setDetailId(detailId === user.id ? null : user.id)}
      >
        {detailId === user.id ? a.hide : a.view}
      </button>
      <button
        type="button"
        role="menuitem"
        className={adminMenuItemClass}
        onClick={() => setEditing(user)}
      >
        {a.update}
      </button>
      <Link role="menuitem" href={routes.userPermissions(user.id)} className={adminMenuItemClass}>
        {a.permissionAction}
      </Link>
      {user.status !== "deleted" ? (
        <button
          type="button"
          role="menuitem"
          className={adminMenuItemClass}
          onClick={() => setNotifyTarget(user)}
        >
          {t.complaints.sendNotification}
        </button>
      ) : null}
      {user.status === "pending" || user.status === "rejected" ? (
        <button
          type="button"
          role="menuitem"
          className={adminMenuItemClass}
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
          role="menuitem"
          className={adminMenuDangerItemClass}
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
      {user.status === "deleted" || user.status === "rejected" || user.status === "banned" ? (
        <button
          type="button"
          role="menuitem"
          className={adminMenuItemClass}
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
          role="menuitem"
          className={adminMenuItemClass}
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
          role="menuitem"
          className={adminMenuDangerItemClass}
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
          role="menuitem"
          className={adminMenuDangerItemClass}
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
    </ActionMenu>
  );

  return (
    <div className="space-y-3">
      <AdminHeaderPanel
        icon={
          <AdminIconSquare tone="blue">
            <MenuIcon name="users" />
          </AdminIconSquare>
        }
        title={t.adminList.usersPageTitle}
        subtitle={t.adminList.usersPageSubtitle}
        action={
          <button
            type="button"
            className={adminGreenButtonClass}
            onClick={() => setShowCreate((value) => !value)}
          >
            + {a.createUser}
          </button>
        }
      />

      {showCreate ? (
        <AdminCreateUserForm
          onCreated={async () => {
            setShowCreate(false);
            await refresh();
          }}
        />
      ) : null}

      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        <AdminStatBox
          label={t.adminList.totalUsers}
          value={formatNumber(pagination.total)}
          tone="emerald"
        />
        <AdminStatBox
          label={t.adminList.activeThisPage}
          value={formatNumber(activeThisPage)}
          tone="blue"
        />
        <AdminStatBox
          label={t.adminList.page(formatNumber(pagination.page))}
          value={t.adminList.pageOf(
            formatNumber(pagination.page),
            formatNumber(pagination.pageCount),
          )}
          tone="amber"
        />
      </div>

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
          className="w-36 py-2"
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
          className="w-36 py-2"
        >
          <option value="">{a.allStatuses}</option>
          <option value="pending">{a.statusPending}</option>
          <option value="active">{a.statusActive}</option>
          <option value="rejected">{a.statusRejected}</option>
          <option value="banned">{a.statusBanned}</option>
          <option value="deleted">{a.statusDeleted}</option>
        </Select>
      </div>

      <AdminListState
        isLoading={query.isLoading}
        isError={query.isError}
        error={query.error}
        isEmpty={users.length === 0}
        emptyLabel={a.emptyUsers}
      >
        <AdminTable
          gridClass={USERS_GRID}
          columns={[
            t.adminList.columnUser,
            t.adminList.columnEmail,
            t.adminList.columnPhone,
            t.adminList.columnRole,
            t.adminList.columnStatus,
            t.adminList.columnCreated,
            t.adminList.actions,
          ]}
        >
          {pagination.pageItems.map((user) => (
            <div key={user.id}>
              <AdminRow gridClass={USERS_GRID}>
                <div className="flex min-w-0 flex-1 items-start gap-2.5 md:items-center">
                  {user.image ? (
                    <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full">
                      <Image
                        src={user.image}
                        alt={user.name}
                        fill
                        sizes="40px"
                        className="object-cover"
                      />
                    </span>
                  ) : (
                    <span
                      aria-hidden="true"
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 via-teal-600 to-emerald-600 text-sm font-bold text-white"
                    >
                      {user.name.charAt(0)}
                    </span>
                  )}
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-bold text-stone-900">{user.name}</h3>
                    {user.businessName ? (
                      <p className="truncate text-xs text-stone-500">{user.businessName}</p>
                    ) : null}
                    <p className="mt-0.5 break-all text-xs text-stone-600 md:hidden">
                      {user.email} · {user.phone}
                    </p>
                    <p className="mt-1 flex flex-wrap items-center gap-1.5 md:hidden">
                      <AdminBadge tone="violet">{roleLabel(user.role)}</AdminBadge>
                      <StatusBadge status={user.status} label={userStatusLabel(user.status, t)} />
                    </p>
                  </div>
                </div>
                <p className="hidden break-all text-sm text-stone-700 md:block">{user.email}</p>
                <p className="hidden text-sm text-stone-700 md:block">{user.phone}</p>
                <span className="hidden md:block">
                  <AdminBadge tone="violet">{roleLabel(user.role)}</AdminBadge>
                </span>
                <span className="hidden md:block">
                  <StatusBadge status={user.status} label={userStatusLabel(user.status, t)} />
                </span>
                <p className="hidden text-sm text-stone-600 md:block">
                  {formatAdminTime(user.createdAt, language)}
                </p>
                {rowActions(user)}
              </AdminRow>
              {detailId === user.id ? (
                <dl className="mx-2 mb-2 space-y-1 rounded-lg border border-blue-100 bg-blue-50/60 p-3 text-xs text-stone-700 sm:text-sm md:mx-4">
                  <div>
                    <dt className="inline font-medium text-stone-900">{a.joinedAt}: </dt>
                    <dd className="inline">{formatAdminTime(user.createdAt, language)}</dd>
                  </div>
                  {user.updatedAt ? (
                    <div>
                      <dt className="inline font-medium text-stone-900">{a.update}: </dt>
                      <dd className="inline">{formatAdminTime(user.updatedAt, language)}</dd>
                    </div>
                  ) : null}
                  {user.permissions?.length ? (
                    <div>
                      <dt className="font-medium text-stone-900">{a.permissions}:</dt>
                      <dd>
                        <LocalizedKeyChips kind="permissions" keys={user.permissions} />
                      </dd>
                    </div>
                  ) : null}
                  {user.menus?.length ? (
                    <div>
                      <dt className="font-medium text-stone-900">{a.menus}:</dt>
                      <dd>
                        <LocalizedKeyChips kind="menus" keys={user.menus} />
                      </dd>
                    </div>
                  ) : null}
                </dl>
              ) : null}
            </div>
          ))}
        </AdminTable>
      </AdminListState>
      <AdminPagination pagination={pagination} />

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
      {notifyTarget ? (
        <SendNotificationModal
          recipient={notifyTarget}
          onClose={() => setNotifyTarget(null)}
        />
      ) : null}
      {modals}
    </div>
  );
}

const MANAGED_GRID = "md:grid-cols-[minmax(0,2.2fr)_minmax(0,1.2fr)_minmax(0,1fr)_auto_auto]";

/** পণ্য/ব্যবসা/মার্কেট — admin lists with update/delete/status. */
export function AdminManagedList({ kind }: { kind: ManagedKind }) {
  const { t, language, formatNumber } = useLanguage();
  const a = t.adminManage;
  const queryClient = useQueryClient();
  const { ask, showSuccess, showError, modals } = useAdminConfirm();
  const [editing, setEditing] = useState<AdminManagedItem | null>(null);
  const [shareTarget, setShareTarget] = useState<ShareTarget | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const query = useQuery({
    queryKey: ["admin-managed", kind],
    queryFn: () => adminService.listManaged(kind),
    retry: false,
    staleTime: 15_000,
  });
  const items = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return (query.data?.items ?? []).filter((item) => {
      if (statusFilter && item.status !== statusFilter) return false;
      if (!needle) return true;
      return [item.name, item.businessName, item.ownerName, item.location, item.category]
        .filter(Boolean)
        .some((value) => (value as string).toLowerCase().includes(needle));
    });
  }, [query.data, search, statusFilter]);
  const pagination = useAdminPagination(items, [search, statusFilter, kind]);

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
    <div className="space-y-4">
      {kind === "markets" ? <MarketRequests /> : null}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="min-w-0 flex-1">
            <Input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={t.adminList.searchManaged}
              aria-label={t.adminList.searchManaged}
              className="py-2"
            />
          </div>
          <Select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            aria-label={a.status}
            className="w-40 py-2"
          >
            <option value="">{a.allStatuses}</option>
            <option value="active">{a.statusActive}</option>
            <option value="approved">{a.statusApproved}</option>
            <option value="pending">{a.statusPending}</option>
            <option value="suspended">{a.statusSuspended}</option>
            <option value="deleted">{a.statusDeleted}</option>
          </Select>
        </div>
        <AdminListState
          isLoading={query.isLoading}
          isError={query.isError}
          error={query.error}
          isEmpty={items.length === 0}
          emptyLabel={a.emptyList}
        >
          <AdminTable
            gridClass={MANAGED_GRID}
            columns={[
              t.adminList.columnName,
              t.adminList.columnOwner,
              t.adminList.columnCreated,
              t.adminList.columnStatus,
              t.adminList.actions,
            ]}
          >
            {pagination.pageItems.map((item) => (
              <AdminRow key={item.id} gridClass={MANAGED_GRID}>
                <div className="flex min-w-0 flex-1 items-start gap-2.5 md:items-center">
                  {item.image ? (
                    <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg sm:h-11 sm:w-11">
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        sizes="44px"
                        className="object-cover"
                      />
                    </span>
                  ) : (
                    <span
                      aria-hidden="true"
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-teal-600 via-emerald-600 to-amber-600 text-sm font-bold text-white sm:h-11 sm:w-11"
                    >
                      {item.name.charAt(0)}
                    </span>
                  )}
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-bold text-stone-900">{item.name}</h3>
                    <p className="mt-0.5 truncate text-xs text-stone-600">
                      {item.location ? `${a.location}: ${item.location}` : ""}
                      {item.retailPrice != null
                        ? `${item.location ? " · " : ""}${a.price}: ৳${formatNumber(item.retailPrice)}`
                        : ""}
                    </p>
                    <p className="mt-1 flex flex-wrap items-center gap-1.5 md:hidden">
                      <StatusBadge status={item.status} label={itemStatusLabel(item.status, t)} />
                      <span className="text-[11px] text-stone-500">
                        {formatAdminTime(item.createdAt, language)}
                      </span>
                    </p>
                  </div>
                </div>
                <p className="hidden truncate text-sm text-stone-700 md:block">
                  {item.businessName ?? item.ownerName ?? "—"}
                </p>
                <p className="hidden text-sm text-stone-600 md:block">
                  {formatAdminTime(item.createdAt, language)}
                </p>
                <span className="hidden md:block">
                  <StatusBadge status={item.status} label={itemStatusLabel(item.status, t)} />
                </span>
                <ActionMenu label={`${t.adminList.actionMenu}: ${item.name}`}>
                  <button
                    type="button"
                    role="menuitem"
                    className={adminMenuItemClass}
                    onClick={() =>
                      setShareTarget({
                        name: item.name,
                        path: `/${kind}?id=${item.id}`,
                        text: item.location ?? undefined,
                        isPublic: item.status === "active" || item.status === "approved",
                      })
                    }
                  >
                    {a.share}
                  </button>
                  {item.status === "deleted" || item.status === "suspended" ? (
                    <button
                      type="button"
                      role="menuitem"
                      className={adminMenuItemClass}
                      onClick={() =>
                        ask({
                          message: a.confirmRestoreItem(item.name),
                          action: () => adminService.restoreManaged(kind, item.id),
                          successMessage: a.itemRestored,
                          onDone: refresh,
                        })
                      }
                    >
                      {a.restore}
                    </button>
                  ) : null}
                  {item.status !== "deleted" ? (
                    <>
                      <button
                        type="button"
                        role="menuitem"
                        className={adminMenuItemClass}
                        onClick={() => setEditing(item)}
                      >
                        {a.update}
                      </button>
                      {item.status !== "active" ? (
                        <button
                          type="button"
                          role="menuitem"
                          className={adminMenuItemClass}
                          onClick={() => setStatus(item, "active")}
                        >
                          {a.setActive}
                        </button>
                      ) : null}
                      {item.status !== "pending" ? (
                        <button
                          type="button"
                          role="menuitem"
                          className={adminMenuItemClass}
                          onClick={() => setStatus(item, "pending")}
                        >
                          {a.setPending}
                        </button>
                      ) : null}
                      {item.status !== "suspended" ? (
                        <button
                          type="button"
                          role="menuitem"
                          className={adminMenuDangerItemClass}
                          onClick={() => setStatus(item, "suspended")}
                        >
                          {a.setSuspended}
                        </button>
                      ) : null}
                      <button
                        type="button"
                        role="menuitem"
                        className={adminMenuDangerItemClass}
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
                    </>
                  ) : null}
                </ActionMenu>
              </AdminRow>
            ))}
          </AdminTable>
        </AdminListState>
        <AdminPagination pagination={pagination} />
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
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    try {
      // Never a password here — admin update cannot set/read one.
      // Permissions/menus are NOT edited here — they live on the
      // user's own permission page (user rule, 2026-12-14), so an
      // update here can never silently overwrite the ticks.
      await adminService.updateUser(user.id, { name, email, phone, role, status });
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
              onChange={(e) => setRole(e.target.value)}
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
        <p className="rounded-lg border border-blue-200 bg-blue-50 p-3 text-xs leading-relaxed text-blue-900 sm:text-sm">
          {a.assignMovedHint}{" "}
          <Link
            href={routes.userPermissions(user.id)}
            className="font-bold text-emerald-800 underline"
          >
            {a.permissionAction}
          </Link>
        </p>
      </div>
    </CentreModal>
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
