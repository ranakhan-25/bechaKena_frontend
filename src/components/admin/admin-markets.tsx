"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";

import {
  ActionMenu,
  AdminHeaderPanel,
  AdminIconSquare,
  AdminListState,
  AdminPagination,
  AdminRow,
  AdminTable,
  StatusBadge,
  adminGreenButtonClass,
  adminMenuDangerItemClass,
  adminMenuItemClass,
  formatAdminTime,
  useAdminConfirm,
  useAdminPagination,
} from "@/components/admin/admin-shared";
import { useRoleLabel } from "@/components/admin/admin-management-roles";
import { MarketRequests, useMarketRequests } from "@/components/admin/market-requests";
import { MenuIcon } from "@/components/dashboard/menu-icon";
import { FormField, fieldErrorProps } from "@/components/auth/form-field";
import { ShareModal, type ShareTarget } from "@/components/share/share-modal";
import { CentreModal } from "@/components/ui/centre-modal";
import { MultiImageUpload } from "@/components/ui/multi-image-upload";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { adminService } from "@/lib/api/project-api";
import { routes } from "@/lib/constants/routes";
import { useLanguage } from "@/lib/i18n/language-context";
import {
  createMarketRequestSchema,
  type MarketRequestFormInput,
  type MarketRequestFormValues,
} from "@/lib/validation/create-forms";
import type { AdminManagedItem, ManagedItemStatus } from "@/types/admin";

/**
 * Admin মার্কেট section (user rules, 2026-12-14): TWO tabs —
 * pending ব্যবসায়ী requests (approve/reject) and ALL markets —
 * so the two lists never read as one duplicated list (user
 * feedback, 2026-12-14). Each tab keeps its own search + status
 * filter + static pagination; desktop rows / mobile compact
 * cards (never a card grid), ALL row
 * actions inside the three-dot menu (share included). Admin
 * creates a market directly here (approved immediately); the
 * ব্যবসায়ী request path stays pending until approval.
 * Update/delete (soft)/restore; pending/suspended hide from
 * public /markets. Details show full info, businesses under the
 * market and who created it (user + role). Centre-modal
 * confirmations; honest empty state; admin-only server-side.
 */

const GRID = "md:grid-cols-[minmax(0,2.2fr)_minmax(0,1fr)_minmax(0,1fr)_auto_auto]";

export function AdminMarkets() {
  const { t, language, formatNumber } = useLanguage();
  const a = t.adminManage;
  const roleLabel = useRoleLabel();
  const queryClient = useQueryClient();
  const { ask, showSuccess, showError, modals } = useAdminConfirm();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [tab, setTab] = useState<"requests" | "all">("requests");
  const [details, setDetails] = useState<AdminManagedItem | null>(null);
  const [editing, setEditing] = useState<AdminManagedItem | null>(null);
  const [shareTarget, setShareTarget] = useState<ShareTarget | null>(null);

  const query = useQuery({
    queryKey: ["admin-managed", "markets"],
    queryFn: () => adminService.listManaged("markets"),
    retry: false,
    staleTime: 15_000,
  });
  const items = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return (query.data?.items ?? []).filter((item) => {
      if (statusFilter && item.status !== statusFilter) return false;
      if (!needle) return true;
      return [item.name, item.location, item.creatorName]
        .filter(Boolean)
        .some((value) => (value as string).toLowerCase().includes(needle));
    });
  }, [query.data, search, statusFilter]);
  const pagination = useAdminPagination(items, [search, statusFilter]);
  const requestsQuery = useMarketRequests(true);
  const pendingRequestCount = (requestsQuery.data?.items ?? []).filter(
    (item) => item.status === "pending",
  ).length;
  const allMarketCount = query.data?.items.length;

  const refresh = async () => {
    await queryClient.invalidateQueries({ queryKey: ["admin-managed", "markets"] });
    await queryClient.invalidateQueries({ queryKey: ["market-requests"] });
  };

  const statusLabel = (status: ManagedItemStatus) =>
    status === "approved" || status === "active"
      ? a.statusApproved
      : status === "pending"
        ? a.statusPending
        : status === "suspended"
          ? a.statusSuspended
          : a.statusDeleted;

  const setStatus = (item: AdminManagedItem, status: ManagedItemStatus) =>
    ask({
      message: a.confirmStatus(item.name, statusLabel(status)),
      action: () => adminService.setManagedStatus("markets", item.id, status),
      successMessage: a.statusChanged,
      onDone: refresh,
    });

  const rowActions = (item: AdminManagedItem) => (
    <ActionMenu label={`${t.adminList.actionMenu}: ${item.name}`}>
      <button
        type="button"
        role="menuitem"
        className={adminMenuItemClass}
        onClick={() => setDetails(item)}
      >
        {a.details}
      </button>
      <button
        type="button"
        role="menuitem"
        className={adminMenuItemClass}
        onClick={() =>
          setShareTarget({
            name: item.name,
            path: `/markets?id=${item.id}`,
            text: item.location ?? undefined,
            isPublic: item.status === "approved" || item.status === "active",
          })
        }
      >
        {a.share}
      </button>
      {item.status !== "deleted" ? (
        <button
          type="button"
          role="menuitem"
          className={adminMenuItemClass}
          onClick={() => setEditing(item)}
        >
          {a.update}
        </button>
      ) : null}
      {item.status === "pending" || item.status === "suspended" ? (
        <button
          type="button"
          role="menuitem"
          className={adminMenuItemClass}
          onClick={() => setStatus(item, "approved")}
        >
          {a.approve}
        </button>
      ) : null}
      {item.status === "approved" || item.status === "active" ? (
        <button
          type="button"
          role="menuitem"
          className={adminMenuItemClass}
          onClick={() => setStatus(item, "pending")}
        >
          {a.setPending}
        </button>
      ) : null}
      {item.status !== "suspended" && item.status !== "deleted" ? (
        <button
          type="button"
          role="menuitem"
          className={adminMenuDangerItemClass}
          onClick={() => setStatus(item, "suspended")}
        >
          {a.setSuspended}
        </button>
      ) : null}
      {item.status === "deleted" || item.status === "suspended" ? (
        <button
          type="button"
          role="menuitem"
          className={adminMenuItemClass}
          onClick={() =>
            ask({
              message: a.confirmRestore(item.name),
              action: () => adminService.restoreMarket(item.id),
              successMessage: a.marketRestored,
              onDone: refresh,
            })
          }
        >
          {a.restore}
        </button>
      ) : null}
      {item.status !== "deleted" ? (
        <button
          type="button"
          role="menuitem"
          className={adminMenuDangerItemClass}
          onClick={() =>
            ask({
              message: a.confirmDeleteItem(item.name),
              action: () => adminService.deleteManaged("markets", item.id),
              successMessage: a.itemDeleted,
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
    <div className="space-y-5">
      <AdminHeaderPanel
        icon={
          <AdminIconSquare tone="amber">
            <MenuIcon name="markets" />
          </AdminIconSquare>
        }
        title={t.dashboards.menu.markets}
        subtitle={t.dashboards.sections.markets}
        action={
          <button
            type="button"
            className={adminGreenButtonClass}
            onClick={() => setShowCreate((value) => !value)}
          >
            + {a.createMarketAdmin}
          </button>
        }
      />
      {showCreate ? (
        <AdminCreateMarketForm
          onCreated={async () => {
            setShowCreate(false);
            showSuccess(a.marketCreatedAdmin);
            await refresh();
          }}
          onError={showError}
        />
      ) : null}
      <div className="flex flex-wrap gap-1.5" role="tablist" aria-label={t.dashboards.menu.markets}>
        {(
          [
            {
              key: "requests" as const,
              label: t.createForms.marketRequests.title,
              count: requestsQuery.data ? pendingRequestCount : undefined,
            },
            { key: "all" as const, label: a.marketsTitle, count: allMarketCount },
          ]
        ).map((item) => (
          <button
            key={item.key}
            type="button"
            role="tab"
            aria-selected={tab === item.key}
            onClick={() => setTab(item.key)}
            className={
              tab === item.key
                ? "min-h-11 rounded-lg bg-gradient-to-r from-emerald-700 via-teal-600 to-amber-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm sm:text-sm"
                : "min-h-11 rounded-lg border border-emerald-900/15 bg-white px-3.5 py-2 text-xs font-semibold text-stone-700 transition hover:bg-emerald-50 sm:text-sm"
            }
          >
            {item.label}
            {item.count !== undefined ? (
              <span
                className={
                  tab === item.key
                    ? "ml-1.5 rounded-full bg-white/25 px-1.5 py-0.5 text-[11px] font-bold"
                    : "ml-1.5 rounded-full bg-amber-100 px-1.5 py-0.5 text-[11px] font-bold text-amber-900"
                }
              >
                {formatNumber(item.count)}
              </span>
            ) : null}
          </button>
        ))}
      </div>
      {tab === "requests" ? <MarketRequests embedded /> : null}
      {tab === "all" ? (
      <section className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="min-w-0 flex-1">
            <Input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={a.searchMarketPlaceholder}
              aria-label={a.searchMarketPlaceholder}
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
            <option value="pending">{a.statusPending}</option>
            <option value="approved">{a.statusApproved}</option>
            <option value="suspended">{a.statusSuspended}</option>
            <option value="deleted">{a.statusDeleted}</option>
          </Select>
        </div>

        <AdminListState
          isLoading={query.isLoading}
          isError={query.isError}
          error={query.error}
          isEmpty={items.length === 0}
          emptyLabel={a.emptyMarkets}
        >
          <AdminTable
            gridClass={GRID}
            columns={[
              t.adminList.columnName,
              t.adminList.columnLocation,
              t.adminList.columnCreated,
              t.adminList.columnStatus,
              t.adminList.actions,
            ]}
          >
            {pagination.pageItems.map((item) => (
              <AdminRow key={item.id} gridClass={GRID}>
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
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-amber-600 via-orange-600 to-teal-600 text-sm font-bold text-white sm:h-11 sm:w-11"
                    >
                      {item.name.charAt(0)}
                    </span>
                  )}
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-bold text-stone-900">{item.name}</h3>
                    <p className="mt-0.5 truncate text-xs text-stone-600">
                      {a.businessCount(formatNumber(item.businessCount ?? 0))}
                      {item.creatorName
                        ? ` · ${a.creator}: ${item.creatorName}${item.creatorRole ? ` (${roleLabel(item.creatorRole)})` : ""}`
                        : ""}
                      {item.creatorId ? (
                        <>
                          {" · "}
                          <Link
                            href={routes.dashboardSection("users")}
                            className="font-semibold text-emerald-700 hover:text-emerald-900"
                          >
                            {a.viewCreator}
                          </Link>
                        </>
                      ) : null}
                    </p>
                    <p className="mt-1 flex flex-wrap items-center gap-1.5 md:hidden">
                      <StatusBadge status={item.status} label={statusLabel(item.status)} />
                      <span className="text-[11px] text-stone-500">
                        {item.location ? `${item.location} · ` : ""}
                        {formatAdminTime(item.createdAt, language)}
                      </span>
                    </p>
                  </div>
                </div>
                <p className="hidden truncate text-sm text-stone-700 md:block">
                  {item.location ?? "—"}
                </p>
                <p className="hidden text-sm text-stone-600 md:block">
                  {formatAdminTime(item.createdAt, language)}
                </p>
                <span className="hidden md:block">
                  <StatusBadge status={item.status} label={statusLabel(item.status)} />
                </span>
                {rowActions(item)}
              </AdminRow>
            ))}
          </AdminTable>
        </AdminListState>
        <AdminPagination pagination={pagination} />
      </section>
      ) : null}

      {details ? (
        <MarketDetailsModal
          item={details}
          onClose={() => setDetails(null)}
          onSaved={async () => {
            showSuccess(a.assignSavedMarket);
            await refresh();
          }}
          onError={showError}
        />
      ) : null}
      {editing ? (
        <EditMarketModal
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

function MarketDetailsModal({
  item,
  onClose,
  onSaved,
  onError,
}: {
  item: AdminManagedItem;
  onClose: () => void;
  onSaved: () => void | Promise<void>;
  onError: (error: unknown) => void;
}) {
  const { t, language } = useLanguage();
  const a = t.adminManage;
  const roleLabel = useRoleLabel();
  const detailsQuery = useQuery({
    queryKey: ["admin-market", item.id],
    queryFn: () => adminService.getMarket(item.id),
    retry: false,
  });
  const businessesQuery = useQuery({
    queryKey: ["admin-managed", "businesses"],
    queryFn: () => adminService.listManaged("businesses"),
    retry: false,
    staleTime: 30_000,
  });
  const assigned = detailsQuery.data?.businesses ?? [];
  const [ticked, setTicked] = useState<string[] | null>(null);
  const [saving, setSaving] = useState(false);
  const selected = ticked ?? assigned.map((business) => business.id);
  const allBusinesses = businessesQuery.data?.items ?? [];

  const save = async () => {
    setSaving(true);
    try {
      await adminService.assignMarketBusinesses(item.id, selected);
      onClose();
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
      title={item.name}
      message={item.description ?? a.listDescription}
      onClose={onClose}
      actions={[
        {
          label: saving ? t.common.loading : a.assignSave,
          primary: true,
          onClick: () => void save(),
        },
      ]}
    >
      <div className="mt-4 space-y-3 text-left">
        <dl className="space-y-1.5 text-sm text-stone-700">
          {item.location ? (
            <div>
              <dt className="inline font-medium text-stone-900">{a.location}: </dt>
              <dd className="inline">{item.location}</dd>
            </div>
          ) : null}
          <div>
            <dt className="inline font-medium text-stone-900">{a.creator}: </dt>
            <dd className="inline">
              {item.creatorName ?? "—"}
              {item.creatorRole ? ` (${roleLabel(item.creatorRole)})` : ""}
              {item.creatorId ? (
                <>
                  {" · "}
                  <Link
                    href={routes.dashboardSection("users")}
                    className="font-semibold text-emerald-700 hover:text-emerald-900"
                  >
                    {a.viewCreator}
                  </Link>
                </>
              ) : null}
            </dd>
          </div>
          <div>
            <dt className="inline font-medium text-stone-900">{a.createdAt}: </dt>
            <dd className="inline">{formatAdminTime(item.createdAt, language)}</dd>
          </div>
        </dl>
        <fieldset className="rounded-lg border border-stone-200 bg-stone-50 p-3">
          <legend className="px-1 text-sm font-semibold text-stone-800">
            {a.businessesInMarket}
          </legend>
          <p className="text-xs text-stone-500">{a.assignBusinesses}</p>
          <div className="mt-2 space-y-2">
            {allBusinesses.length === 0 ? (
              <p className="text-sm text-stone-600">{a.emptyList}</p>
            ) : (
              allBusinesses.map((business) => (
                <label
                  key={business.id}
                  className="flex cursor-pointer items-center gap-2 rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs text-stone-800 has-checked:border-emerald-400 has-checked:bg-emerald-50 sm:text-sm"
                >
                  <input
                    type="checkbox"
                    checked={selected.includes(business.id)}
                    onChange={() =>
                      setTicked(
                        selected.includes(business.id)
                          ? selected.filter((id) => id !== business.id)
                          : [...selected, business.id],
                      )
                    }
                    className="h-4 w-4 shrink-0 accent-emerald-700"
                  />
                  {business.name}
                  {business.location ? ` · ${business.location}` : ""}
                </label>
              ))
            )}
          </div>
        </fieldset>
      </div>
    </CentreModal>
  );
}

function EditMarketModal({
  item,
  onClose,
  onSaved,
  onError,
}: {
  item: AdminManagedItem;
  onClose: () => void;
  onSaved: () => void | Promise<void>;
  onError: (error: unknown) => void;
}) {
  const { t } = useLanguage();
  const a = t.adminManage;
  const [name, setName] = useState(item.name);
  const [location, setLocation] = useState(item.location ?? "");
  const [status, setStatus] = useState<ManagedItemStatus>(item.status);
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    try {
      await adminService.updateManaged("markets", item.id, { name, location, status });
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
        <FormField id="edit-market-name" label={a.name}>
          <Input
            id="edit-market-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="py-2"
          />
        </FormField>
        <FormField id="edit-market-location" label={a.location}>
          <Input
            id="edit-market-location"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="py-2"
          />
        </FormField>
        <FormField id="edit-market-status" label={a.status}>
          <Select
            id="edit-market-status"
            value={status}
            onChange={(e) => setStatus(e.target.value as ManagedItemStatus)}
            className="py-2"
          >
            <option value="pending">{a.statusPending}</option>
            <option value="approved">{a.statusApproved}</option>
            <option value="suspended">{a.statusSuspended}</option>
            <option value="deleted">{a.statusDeleted}</option>
          </Select>
        </FormField>
      </div>
    </CentreModal>
  );
}

/** Admin creates a market directly — approved immediately. */
function AdminCreateMarketForm({
  onCreated,
  onError,
}: {
  onCreated: () => void | Promise<void>;
  onError: (error: unknown) => void;
}) {
  const { language, t } = useLanguage();
  const c = t.createForms;
  const form = useForm<MarketRequestFormInput, unknown, MarketRequestFormValues>({
    resolver: zodResolver(createMarketRequestSchema(language)),
    defaultValues: { name: "", location: "", description: "", contactPhone: "", images: [] },
  });
  const errors = form.formState.errors;
  const selectedImages = useWatch({ control: form.control, name: "images" });

  const submit = async (values: MarketRequestFormValues) => {
    try {
      await adminService.createMarket(values);
      form.reset();
      await onCreated();
    } catch (error) {
      onError(error);
    }
  };

  return (
    <section className="rounded-lg border border-emerald-100 bg-emerald-50/60 p-3 sm:p-4">
      <h3 className="text-sm font-bold text-stone-900 sm:text-base">
        {t.adminManage.createMarketAdmin}
      </h3>
      <form noValidate onSubmit={form.handleSubmit(submit)} className="mt-3 space-y-3.5">
        <div className="grid gap-3 sm:grid-cols-2">
          <FormField id="admin-market-name" label={c.marketName} error={errors.name?.message}>
            <Input
              id="admin-market-name"
              placeholder={c.marketNamePlaceholder}
              className="py-2"
              {...fieldErrorProps("admin-market-name", errors.name?.message)}
              {...form.register("name")}
            />
          </FormField>
          <FormField
            id="admin-market-location"
            label={t.authForm.businessLocation}
            error={errors.location?.message}
          >
            <Input
              id="admin-market-location"
              placeholder={c.marketLocationPlaceholder}
              className="py-2"
              {...fieldErrorProps("admin-market-location", errors.location?.message)}
              {...form.register("location")}
            />
          </FormField>
          <FormField
            id="admin-market-phone"
            label={c.contactPhone}
            error={errors.contactPhone?.message}
          >
            <Input
              id="admin-market-phone"
              type="tel"
              inputMode="numeric"
              placeholder="01XXXXXXXXX"
              className="py-2"
              {...fieldErrorProps("admin-market-phone", errors.contactPhone?.message)}
              {...form.register("contactPhone")}
            />
          </FormField>
          <MultiImageUpload
            id="admin-market-images"
            label={c.marketImage}
            hint={c.marketImageHint}
            chooseLabel={c.chooseMarketImage}
            addMoreLabel={c.addAnotherImage}
            removeLabel={t.authForm.removePhoto}
            coverLabel={c.coverImage}
            value={selectedImages ?? []}
            error={errors.images?.message ?? errors.images?.[0]?.message}
            onChange={(files) =>
              form.setValue("images", files, {
                shouldValidate: true,
                shouldDirty: true,
              })
            }
          />
        </div>
        <FormField
          id="admin-market-details"
          label={c.marketDetails}
          error={errors.description?.message}
        >
          <textarea
            id="admin-market-details"
            rows={3}
            placeholder={c.marketDetailsPlaceholder}
            className="w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
            {...fieldErrorProps("admin-market-details", errors.description?.message)}
            {...form.register("description")}
          />
        </FormField>
        <button
          type="submit"
          disabled={form.formState.isSubmitting}
          className="inline-flex w-full items-center justify-center rounded-lg bg-gradient-to-r from-emerald-700 via-teal-600 to-amber-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md transition hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto sm:text-base"
        >
          {form.formState.isSubmitting ? t.common.loading : t.adminManage.createMarketAdmin}
        </button>
      </form>
    </section>
  );
}
