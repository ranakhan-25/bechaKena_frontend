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
  useAdminConfirm,
  useAdminPagination,
} from "@/components/admin/admin-shared";
import { MenuIcon } from "@/components/dashboard/menu-icon";
import { FormField, fieldErrorProps } from "@/components/auth/form-field";
import { CentreModal } from "@/components/ui/centre-modal";
import { ImageUpload } from "@/components/ui/image-upload";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { adminService } from "@/lib/api/project-api";
import type { DashboardIconName } from "@/lib/config/dashboard-menus";
import { sidebarIconNames } from "@/lib/config/sidebar-menus";
import { useLanguage } from "@/lib/i18n/language-context";
import { cn } from "@/lib/utils/cn";
import type { AdminCategory } from "@/types/admin";

/**
 * Admin ক্যাটাগরি section (user rules, 2026-12-14):
 * create/update/delete (soft)/restore categories — bn/en name,
 * slug, icon picker and/or image, description, parent category,
 * order, active/inactive. Desktop rows / mobile compact cards,
 * search + status filter, static pagination, ALL actions (incl.
 * move up/down) inside the three-dot menu. Delete warns/blocks
 * with the usage count while in use. Categories feed
 * business/product forms and landing dynamically from the same
 * source; inactive/deleted never appear publicly. Admin-only
 * server-side, category.* permissions enforced there.
 */

const GRID = "md:grid-cols-[minmax(0,2.2fr)_minmax(0,1fr)_auto_auto_auto]";

export function AdminCategories() {
  const { t, language, formatNumber } = useLanguage();
  const a = t.adminManage;
  const queryClient = useQueryClient();
  const { ask, showSuccess, showError, modals } = useAdminConfirm();
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<AdminCategory | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const query = useQuery({
    queryKey: ["admin-categories"],
    queryFn: adminService.listCategories,
    retry: false,
    staleTime: 30_000,
  });
  const categories = useMemo(
    () => (query.data?.items ?? []).slice().sort((x, y) => x.order - y.order),
    [query.data],
  );
  const items = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return categories.filter((category) => {
      const status =
        category.status === "deleted" ? "deleted" : category.isActive ? "active" : "inactive";
      if (statusFilter && status !== statusFilter) return false;
      if (!needle) return true;
      return [category.nameBn, category.nameEn, category.key, category.description]
        .filter(Boolean)
        .some((value) => (value as string).toLowerCase().includes(needle));
    });
  }, [categories, search, statusFilter]);
  const pagination = useAdminPagination(items, [search, statusFilter]);

  const refresh = async () => {
    await queryClient.invalidateQueries({ queryKey: ["admin-categories"] });
    await queryClient.invalidateQueries({ queryKey: ["categories"] });
  };

  const usageOf = (category: AdminCategory) =>
    (category.productCount ?? 0) + (category.businessCount ?? 0);

  const deleteCategory = (category: AdminCategory) => {
    const name = language === "bn" ? category.nameBn : category.nameEn;
    const usage = usageOf(category);
    if (usage > 0) {
      ask({
        message: a.categoryInUse(name, formatNumber(usage)),
        action: async () => {
          throw new Error(a.categoryInUse(name, formatNumber(usage)));
        },
        successMessage: a.categoryDeleted,
      });
      return;
    }
    ask({
      message: a.confirmDeleteCategory(name),
      action: () => adminService.deleteCategory(category.key),
      successMessage: a.categoryDeleted,
      onDone: refresh,
    });
  };

  const move = async (category: AdminCategory, direction: -1 | 1) => {
    const index = categories.findIndex((entry) => entry.key === category.key);
    const neighbour = categories[index + direction];
    if (index < 0 || !neighbour) return;
    try {
      await adminService.updateCategory(category.key, {
        ...toInput(category),
        order: neighbour.order,
      });
      await adminService.updateCategory(neighbour.key, {
        ...toInput(neighbour),
        order: category.order,
      });
      showSuccess(a.categoryUpdated);
      await refresh();
    } catch (error) {
      showError(error);
    }
  };

  const statusOf = (category: AdminCategory) =>
    category.status === "deleted"
      ? { status: "deleted", label: a.statusDeleted }
      : category.isActive
        ? { status: "active", label: a.statusActive }
        : { status: "pending", label: t.adminList.filterInactive };

  return (
    <div className="space-y-3">
      <AdminHeaderPanel
        icon={
          <AdminIconSquare tone="teal">
            <MenuIcon name="categories" />
          </AdminIconSquare>
        }
        title={t.dashboards.menu.categories}
        subtitle={t.dashboards.sections.categories}
        action={
          <button
            type="button"
            className={adminGreenButtonClass}
            onClick={() => setShowForm((value) => !value)}
          >
            + {a.createCategory}
          </button>
        }
      />

      {showForm ? (
        <CategoryForm
          categories={categories}
          nextOrder={categories.length + 1}
          onDone={async () => {
            setShowForm(false);
            showSuccess(a.categoryCreated);
            await refresh();
          }}
          onError={showError}
        />
      ) : null}

      <div className="flex flex-wrap items-center gap-2">
        <div className="min-w-0 flex-1">
          <Input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={t.adminList.searchCategories}
            aria-label={t.adminList.searchCategories}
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
          <option value="active">{t.adminList.filterActive}</option>
          <option value="inactive">{t.adminList.filterInactive}</option>
          <option value="deleted">{t.adminList.filterDeleted}</option>
        </Select>
      </div>

      <AdminListState
        isLoading={query.isLoading}
        isError={query.isError}
        error={query.error}
        isEmpty={items.length === 0}
        emptyLabel={a.emptyCategories}
      >
        <AdminTable
          gridClass={GRID}
          columns={[
            t.adminList.columnName,
            t.adminList.columnUsage,
            t.adminList.columnOrder,
            t.adminList.columnStatus,
            t.adminList.actions,
          ]}
        >
          {pagination.pageItems.map((category) => {
            const deleted = category.status === "deleted";
            const index = categories.findIndex((entry) => entry.key === category.key);
            const status = statusOf(category);
            return (
              <AdminRow key={category.key} gridClass={GRID}>
                <div className="flex min-w-0 flex-1 items-start gap-2.5 md:items-center">
                  {category.imageUrl ? (
                    <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg sm:h-11 sm:w-11">
                      <Image
                        src={category.imageUrl}
                        alt={category.nameBn}
                        fill
                        sizes="44px"
                        className="object-cover"
                      />
                    </span>
                  ) : (
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-100 via-teal-50 to-amber-100 ring-1 ring-emerald-200/60 sm:h-11 sm:w-11">
                      <MenuIcon
                        name={
                          category.icon && (sidebarIconNames as string[]).includes(category.icon)
                            ? (category.icon as DashboardIconName)
                            : "categories"
                        }
                      />
                    </span>
                  )}
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-bold text-stone-900">
                      {language === "bn" ? category.nameBn : category.nameEn}
                    </h3>
                    <p className="mt-0.5 truncate text-xs text-stone-500">
                      {category.key}
                      {category.description ? ` · ${category.description}` : ""}
                    </p>
                    <p className="mt-1 flex flex-wrap items-center gap-1.5 md:hidden">
                      <StatusBadge status={status.status} label={status.label} />
                      <span className="text-[11px] text-stone-500">
                        {a.usageCount(formatNumber(usageOf(category)))}
                      </span>
                    </p>
                  </div>
                </div>
                <p className="hidden text-sm text-stone-700 md:block">
                  {a.usageCount(formatNumber(usageOf(category)))}
                </p>
                <p className="hidden text-sm font-semibold text-teal-800 md:block">
                  {formatNumber(category.order)}
                </p>
                <span className="hidden md:block">
                  <StatusBadge status={status.status} label={status.label} />
                </span>
                <ActionMenu
                  label={`${t.adminList.actionMenu}: ${language === "bn" ? category.nameBn : category.nameEn}`}
                >
                  <button
                    type="button"
                    role="menuitem"
                    className={adminMenuItemClass}
                    disabled={index <= 0}
                    onClick={() => void move(category, -1)}
                  >
                    ↑ {a.moveUp}
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    className={adminMenuItemClass}
                    disabled={index < 0 || index >= categories.length - 1}
                    onClick={() => void move(category, 1)}
                  >
                    ↓ {a.moveDown}
                  </button>
                  {!deleted ? (
                    <button
                      type="button"
                      role="menuitem"
                      className={adminMenuItemClass}
                      onClick={() => setEditing(category)}
                    >
                      {a.update}
                    </button>
                  ) : (
                    <button
                      type="button"
                      role="menuitem"
                      className={adminMenuItemClass}
                      onClick={() =>
                        ask({
                          message: a.confirmRestore(category.nameBn),
                          action: () => adminService.restoreCategory(category.key),
                          successMessage: a.categoryRestored,
                          onDone: refresh,
                        })
                      }
                    >
                      {a.restore}
                    </button>
                  )}
                  {!deleted ? (
                    <button
                      type="button"
                      role="menuitem"
                      className={adminMenuDangerItemClass}
                      onClick={() => deleteCategory(category)}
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
      <AdminPagination pagination={pagination} />

      {editing ? (
        <CentreModal
          open
          kind="info"
          title={`${a.update}: ${language === "bn" ? editing.nameBn : editing.nameEn}`}
          message={a.listDescription}
          onClose={() => setEditing(null)}
          actions={[]}
        >
          <div className="mt-4 text-left">
            <CategoryForm
              initial={editing}
              categories={categories}
              nextOrder={editing.order}
              onDone={async () => {
                setEditing(null);
                showSuccess(a.categoryUpdated);
                await refresh();
              }}
              onError={(error) => {
                setEditing(null);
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

function toInput(category: AdminCategory) {
  return {
    key: category.key,
    nameBn: category.nameBn,
    nameEn: category.nameEn,
    description: category.description ?? undefined,
    parentKey: category.parentKey ?? undefined,
    icon: category.icon ?? undefined,
    order: category.order,
    isActive: category.isActive,
  };
}

function CategoryForm({
  initial,
  categories,
  nextOrder,
  onDone,
  onError,
}: {
  initial?: AdminCategory;
  categories: AdminCategory[];
  nextOrder: number;
  onDone: () => void | Promise<void>;
  onError: (error: unknown) => void;
}) {
  const { t, language } = useLanguage();
  const a = t.adminManage;
  const [nameBn, setNameBn] = useState(initial?.nameBn ?? "");
  const [nameEn, setNameEn] = useState(initial?.nameEn ?? "");
  const [key, setKey] = useState(initial?.key ?? "");
  const [keyTouched, setKeyTouched] = useState(Boolean(initial));
  const [description, setDescription] = useState(initial?.description ?? "");
  const [parentKey, setParentKey] = useState(initial?.parentKey ?? "");
  const [icon, setIcon] = useState(initial?.icon ?? "categories");
  const [image, setImage] = useState<File | null>(null);
  const [order, setOrder] = useState(String(initial?.order ?? nextOrder));
  const [isActive, setIsActive] = useState(initial?.isActive ?? true);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    const nextErrors: Record<string, string> = {};
    if (!nameBn.trim() && !nameEn.trim()) nextErrors.name = a.validationCategoryName;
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
        parentKey: parentKey || undefined,
        icon,
        order: Number(order) || nextOrder,
        isActive,
        image: image ?? undefined,
      };
      if (initial) await adminService.updateCategory(initial.key, input);
      else await adminService.createCategory(input);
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
        {initial ? `${a.update}: ${initial.key}` : a.createCategory}
      </h3>
      <div className="mt-3 space-y-3.5">
        <div className="grid gap-3 sm:grid-cols-2">
          <FormField id="category-name-bn" label={a.categoryNameBn} error={errors.name}>
            <Input
              id="category-name-bn"
              value={nameBn}
              onChange={(e) => setNameBn(e.target.value)}
              className="py-2"
              {...fieldErrorProps("category-name-bn", errors.name)}
            />
          </FormField>
          <FormField id="category-name-en" label={a.categoryNameEn}>
            <Input
              id="category-name-en"
              value={nameEn}
              onChange={(e) => {
                setNameEn(e.target.value);
                if (!keyTouched) {
                  setKey(
                    e.target.value
                      .toLowerCase()
                      .trim()
                      .replace(/[^a-z0-9]+/g, "-")
                      .replace(/^-+|-+$/g, ""),
                  );
                }
              }}
              className="py-2"
            />
          </FormField>
          <FormField id="category-slug" label={a.categorySlug} error={errors.key}>
            <Input
              id="category-slug"
              value={key}
              disabled={Boolean(initial)}
              onChange={(e) => {
                setKey(e.target.value);
                setKeyTouched(true);
              }}
              className="py-2"
              {...fieldErrorProps("category-slug", errors.key)}
            />
          </FormField>
          <FormField id="category-parent" label={a.parentCategory}>
            <Select
              id="category-parent"
              value={parentKey}
              onChange={(e) => setParentKey(e.target.value)}
              className="py-2"
            >
              <option value="">{a.noParentCategory}</option>
              {categories
                .filter((category) => category.key !== initial?.key)
                .map((category) => (
                  <option key={category.key} value={category.key}>
                    {language === "bn" ? category.nameBn : category.nameEn}
                  </option>
                ))}
            </Select>
          </FormField>
          <FormField id="category-order" label={a.menuOrder}>
            <Input
              id="category-order"
              type="number"
              inputMode="numeric"
              min="1"
              value={order}
              onChange={(e) => setOrder(e.target.value)}
              className="py-2"
            />
          </FormField>
          <label className="flex cursor-pointer items-center gap-2 self-end rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-stone-800">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="h-4 w-4 accent-emerald-700"
            />
            {a.menuActive}
          </label>
          <div className="sm:col-span-2">
            <FormField id="category-description" label={a.description}>
              <textarea
                id="category-description"
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
              />
            </FormField>
          </div>
          <ImageUpload
            id="category-image"
            label={a.categoryImage}
            hint={t.authForm.profilePhotoHint}
            chooseLabel={a.chooseProfileImage}
            changeLabel={t.authForm.changePhoto}
            removeLabel={t.authForm.removePhoto}
            value={image}
            onChange={setImage}
          />
        </div>
        <fieldset className="rounded-lg border border-stone-200 bg-white p-3 sm:p-4">
          <legend className="px-1 text-sm font-semibold text-stone-800">{a.menuIcon}</legend>
          <div className="mt-2 grid grid-cols-4 gap-2 sm:grid-cols-6">
            {sidebarIconNames.map((iconName) => (
              <button
                key={iconName}
                type="button"
                aria-pressed={icon === iconName}
                title={iconName}
                onClick={() => setIcon(iconName)}
                className={cn(
                  "flex flex-col items-center gap-1 rounded-lg border px-2 py-2 text-[11px] font-medium transition",
                  icon === iconName
                    ? "border-emerald-500 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-200"
                    : "border-stone-200 bg-white text-stone-600 hover:border-emerald-300",
                )}
              >
                <MenuIcon name={iconName} />
                {iconName}
              </button>
            ))}
          </div>
        </fieldset>
        <button
          type="button"
          disabled={saving}
          onClick={() => void submit()}
          className="inline-flex w-full items-center justify-center rounded-lg bg-gradient-to-r from-emerald-700 via-teal-600 to-amber-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md transition hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto sm:text-base"
        >
          {saving ? t.common.loading : initial ? a.save : a.createCategory}
        </button>
      </div>
    </section>
  );
}
