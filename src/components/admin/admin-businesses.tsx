"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import Image from "next/image";
import { useMemo, useState } from "react";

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
import { MenuIcon } from "@/components/dashboard/menu-icon";
import { FormField } from "@/components/auth/form-field";
import { ShareModal, type ShareTarget } from "@/components/share/share-modal";
import { BusinessInfoFields } from "@/components/business/business-info-fields";
import { CentreModal } from "@/components/ui/centre-modal";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { adminService } from "@/lib/api/project-api";
import { businessCategories } from "@/lib/config/business-categories";
import { ROLES } from "@/lib/constants/roles";
import { useLanguage } from "@/lib/i18n/language-context";
import {
  createBusinessCreateSchema,
  type BusinessCreateFormInput,
  type BusinessCreateFormValues,
} from "@/lib/validation/create-forms";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import type { AdminManagedItem, ManagedItemStatus } from "@/types/admin";

/**
 * Admin ব্যবসা section (user rules, 2026-12-14): admin creates a
 * new business here, updates / deletes (soft) / RESTORES any
 * business, approves or sets pending/suspended, views details and
 * shares the public link. List is ROWS on desktop / small compact
 * cards on mobile (never a card grid), search + status filter,
 * static pagination (5/page default, per-page dropdown), ALL row
 * actions inside the three-dot menu. Status model
 * pending/approved/suspended/deleted — only approved businesses
 * show on public /businesses. Centre-modal confirmations/results;
 * honest empty state, no demo data. Admin-only server-side.
 */

const GRID = "md:grid-cols-[minmax(0,2.2fr)_minmax(0,1fr)_minmax(0,1fr)_auto_auto]";

function businessStatusLabel(
  status: ManagedItemStatus,
  t: ReturnType<typeof useLanguage>["t"],
): string {
  switch (status) {
    case "approved":
    case "active":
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

export function AdminBusinesses() {
  const { t, language } = useLanguage();
  const a = t.adminManage;
  const queryClient = useQueryClient();
  const { ask, showSuccess, showError, modals } = useAdminConfirm();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [details, setDetails] = useState<AdminManagedItem | null>(null);
  const [editing, setEditing] = useState<AdminManagedItem | null>(null);
  const [shareTarget, setShareTarget] = useState<ShareTarget | null>(null);

  const query = useQuery({
    queryKey: ["admin-managed", "businesses"],
    queryFn: () => adminService.listManaged("businesses"),
    retry: false,
    staleTime: 15_000,
  });
  const items = useMemo(() => {
    const all = query.data?.items ?? [];
    const needle = search.trim().toLowerCase();
    return all.filter((item) => {
      if (statusFilter && item.status !== statusFilter) return false;
      if (!needle) return true;
      return [item.name, item.ownerName, item.businessName, item.location]
        .filter(Boolean)
        .some((value) => (value as string).toLowerCase().includes(needle));
    });
  }, [query.data, search, statusFilter]);
  const pagination = useAdminPagination(items, [search, statusFilter]);

  const refresh = async () => {
    await queryClient.invalidateQueries({ queryKey: ["admin-managed", "businesses"] });
  };

  const categoryLabel = (key?: string | null) =>
    businessCategories.find((category) => category.key === key)?.label[language] ?? key ?? "";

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
            path: `/businesses?id=${item.id}`,
            text: [categoryLabel(item.category), item.location].filter(Boolean).join(" · "),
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
          onClick={() =>
            ask({
              message: a.confirmApprove(item.name),
              action: () => adminService.approveBusiness(item.id),
              successMessage: a.businessApproved,
              onDone: refresh,
            })
          }
        >
          {a.approve}
        </button>
      ) : null}
      {item.status === "pending" ? (
        <button
          type="button"
          role="menuitem"
          className={adminMenuDangerItemClass}
          onClick={() =>
            ask({
              message: a.confirmStatus(item.name, a.statusRejected),
              action: () => adminService.setManagedStatus("businesses", item.id, "rejected"),
              successMessage: a.statusChanged,
              onDone: refresh,
            })
          }
        >
          {a.reject}
        </button>
      ) : null}
      {item.status === "approved" || item.status === "active" ? (
        <button
          type="button"
          role="menuitem"
          className={adminMenuItemClass}
          onClick={() =>
            ask({
              message: a.confirmStatus(item.name, a.statusPending),
              action: () => adminService.setManagedStatus("businesses", item.id, "pending"),
              successMessage: a.statusChanged,
              onDone: refresh,
            })
          }
        >
          {a.setPending}
        </button>
      ) : null}
      {item.status !== "suspended" && item.status !== "deleted" ? (
        <button
          type="button"
          role="menuitem"
          className={adminMenuDangerItemClass}
          onClick={() =>
            ask({
              message: a.confirmStatus(item.name, a.statusSuspended),
              action: () => adminService.setManagedStatus("businesses", item.id, "suspended"),
              successMessage: a.statusChanged,
              onDone: refresh,
            })
          }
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
              action: () => adminService.restoreBusiness(item.id),
              successMessage: a.businessRestored,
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
              action: () => adminService.deleteManaged("businesses", item.id),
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
    <div className="space-y-3">
      <AdminHeaderPanel
        icon={
          <AdminIconSquare>
            <MenuIcon name="businesses" />
          </AdminIconSquare>
        }
        title={t.dashboards.menu.businesses}
        subtitle={t.dashboards.sections.businesses}
        action={
          <button
            type="button"
            className={adminGreenButtonClass}
            onClick={() => setShowCreate((value) => !value)}
          >
            + {a.createBusinessAdmin}
          </button>
        }
      />

      {showCreate ? (
        <AdminCreateBusinessForm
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
            placeholder={a.searchBusinessPlaceholder}
            aria-label={a.searchBusinessPlaceholder}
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
          <option value="rejected">{a.statusRejected}</option>
          <option value="deleted">{a.statusDeleted}</option>
        </Select>
      </div>

      <AdminListState
        isLoading={query.isLoading}
        isError={query.isError}
        error={query.error}
        isEmpty={items.length === 0}
        emptyLabel={a.emptyBusinesses}
      >
        <AdminTable
          gridClass={GRID}
          columns={[
            t.adminList.columnName,
            t.adminList.columnCategory,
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
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-600 via-teal-600 to-amber-600 text-sm font-bold text-white sm:h-11 sm:w-11"
                  >
                    {item.name.charAt(0)}
                  </span>
                )}
                <div className="min-w-0">
                  <h3 className="truncate text-sm font-bold text-stone-900">{item.name}</h3>
                  <p className="mt-0.5 truncate text-xs text-stone-600">
                    {item.ownerName ? `${a.owner}: ${item.ownerName}` : ""}
                    {item.location ? ` · ${item.location}` : ""}
                  </p>
                  <p className="mt-1 flex flex-wrap items-center gap-1.5 md:hidden">
                    <StatusBadge status={item.status} label={businessStatusLabel(item.status, t)} />
                    <span className="text-[11px] text-stone-500">
                      {formatAdminTime(item.createdAt, language)}
                    </span>
                  </p>
                </div>
              </div>
              <p className="hidden truncate text-sm text-stone-700 md:block">
                {item.category ? categoryLabel(item.category) : "—"}
              </p>
              <p className="hidden text-sm text-stone-600 md:block">
                {formatAdminTime(item.createdAt, language)}
              </p>
              <span className="hidden md:block">
                <StatusBadge status={item.status} label={businessStatusLabel(item.status, t)} />
              </span>
              {rowActions(item)}
            </AdminRow>
          ))}
        </AdminTable>
      </AdminListState>
      <AdminPagination pagination={pagination} />

      {details ? (
        <CentreModal
          open
          kind="info"
          title={details.name}
          message={details.description ?? a.listDescription}
          onClose={() => setDetails(null)}
          actions={[
            {
              label: t.createForms.modalOk,
              primary: true,
              onClick: () => setDetails(null),
            },
          ]}
        >
          <dl className="mt-4 space-y-1.5 text-left text-sm text-stone-700">
            <div>
              <dt className="inline font-medium text-stone-900">{a.status}: </dt>
              <dd className="inline">{businessStatusLabel(details.status, t)}</dd>
            </div>
            {details.category ? (
              <div>
                <dt className="inline font-medium text-stone-900">{a.category}: </dt>
                <dd className="inline">{categoryLabel(details.category)}</dd>
              </div>
            ) : null}
            {details.ownerName ? (
              <div>
                <dt className="inline font-medium text-stone-900">{a.owner}: </dt>
                <dd className="inline">{details.ownerName}</dd>
              </div>
            ) : null}
            {details.ownerEmail ? (
              <div>
                <dt className="inline font-medium text-stone-900">{a.email}: </dt>
                <dd className="inline break-all">{details.ownerEmail}</dd>
              </div>
            ) : null}
            {details.ownerPhone ? (
              <div>
                <dt className="inline font-medium text-stone-900">{a.phone}: </dt>
                <dd className="inline">{details.ownerPhone}</dd>
              </div>
            ) : null}
            {details.location ? (
              <div>
                <dt className="inline font-medium text-stone-900">{a.location}: </dt>
                <dd className="inline">{details.location}</dd>
              </div>
            ) : null}
            <div>
              <dt className="inline font-medium text-stone-900">{a.createdAt}: </dt>
              <dd className="inline">{formatAdminTime(details.createdAt, language)}</dd>
            </div>
          </dl>
        </CentreModal>
      ) : null}

      {editing ? (
        <EditBusinessModal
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

function EditBusinessModal({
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
      await adminService.updateManaged("businesses", item.id, { name, location, status });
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
        <FormField id="edit-business-name" label={a.name}>
          <Input
            id="edit-business-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="py-2"
          />
        </FormField>
        <FormField id="edit-business-location" label={a.location}>
          <Input
            id="edit-business-location"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="py-2"
          />
        </FormField>
        <FormField id="edit-business-status" label={a.status}>
          <Select
            id="edit-business-status"
            value={status}
            onChange={(e) => setStatus(e.target.value as ManagedItemStatus)}
            className="py-2"
          >
            <option value="pending">{a.statusPending}</option>
            <option value="approved">{a.statusApproved}</option>
            <option value="suspended">{a.statusSuspended}</option>
            <option value="rejected">{a.statusRejected}</option>
            <option value="deleted">{a.statusDeleted}</option>
          </Select>
        </FormField>
      </div>
    </CentreModal>
  );
}

/**
 * Admin creates a business: shared ব্যবসার তথ্য fields + optional
 * owner ব্যবসায়ী selection from existing ব্যবসায়ী users.
 */
function AdminCreateBusinessForm({ onCreated }: { onCreated: () => void | Promise<void> }) {
  const { language, t } = useLanguage();
  const a = t.adminManage;
  const { showSuccess, showError, modals } = useAdminConfirm();
  const [ownerId, setOwnerId] = useState("");
  const ownersQuery = useQuery({
    queryKey: ["admin-users", ROLES.SHOPKEEPER, ""],
    queryFn: () => adminService.listUsers({ role: ROLES.SHOPKEEPER }),
    retry: false,
    staleTime: 30_000,
  });
  const form = useForm<BusinessCreateFormInput, unknown, BusinessCreateFormValues>({
    resolver: zodResolver(createBusinessCreateSchema(language)),
    defaultValues: {
      business: { name: "", category: "", ownerName: "", phone: "", location: "" },
      businessImages: [],
      businessVideo: undefined,
    },
  });
  const selectedCategory = useWatch({ control: form.control, name: "business.category" });
  const selectedImages = useWatch({ control: form.control, name: "businessImages" });
  const selectedVideo = useWatch({ control: form.control, name: "businessVideo" });

  const submit = async (values: BusinessCreateFormValues) => {
    try {
      await adminService.createBusiness({
        business: values.business,
        businessImages: values.businessImages,
        businessVideo: values.businessVideo,
        ownerId: ownerId || undefined,
      });
      form.reset();
      setOwnerId("");
      showSuccess(a.businessCreatedAdmin);
      await onCreated();
    } catch (error) {
      showError(error);
    }
  };

  return (
    <section className="rounded-lg border border-emerald-100 bg-emerald-50/60 p-3 sm:p-4">
      <h3 className="text-sm font-bold text-stone-900 sm:text-base">{a.createBusinessAdmin}</h3>
      <form noValidate onSubmit={form.handleSubmit(submit)} className="mt-3 space-y-3.5">
        <FormField id="admin-business-owner" label={a.ownerSelect} hint={a.ownerSelectHint}>
          <Select
            id="admin-business-owner"
            className="py-2"
            value={ownerId}
            onChange={(event) => setOwnerId(event.target.value)}
          >
            <option value="">{a.noOwnerSelected}</option>
            {(ownersQuery.data?.items ?? []).map((owner) => (
              <option key={owner.id} value={owner.id}>
                {owner.name} ({owner.email})
              </option>
            ))}
          </Select>
        </FormField>
        <BusinessInfoFields
          form={form}
          selectedCategory={selectedCategory}
          selectedImages={selectedImages}
          selectedVideo={selectedVideo}
        />
        <button
          type="submit"
          disabled={form.formState.isSubmitting}
          className="inline-flex w-full items-center justify-center rounded-lg bg-gradient-to-r from-emerald-700 via-teal-600 to-amber-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md transition hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto sm:text-base"
        >
          {form.formState.isSubmitting ? t.common.loading : a.createBusinessAdmin}
        </button>
      </form>
      {modals}
    </section>
  );
}
