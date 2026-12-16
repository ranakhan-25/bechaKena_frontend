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
  StatusBadge,
  adminGreenButtonClass,
  adminMenuDangerItemClass,
  adminMenuItemClass,
  formatAdminTime,
  useAdminConfirm,
  useAdminPagination,
} from "@/components/admin/admin-shared";
import { MenuIcon } from "@/components/dashboard/menu-icon";
import { FormField, fieldErrorProps } from "@/components/auth/form-field";
import { CentreModal } from "@/components/ui/centre-modal";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { adminService } from "@/lib/api/project-api";
import { useLanguage } from "@/lib/i18n/language-context";
import { planDurationLabel } from "@/lib/subscription/plan-label";
import { cn } from "@/lib/utils/cn";
import type {
  SubscriptionDurationUnit,
  SubscriptionPlan,
  SubscriptionPlanInput,
} from "@/types/subscription";

/**
 * Admin সাবস্ক্রিপশন প্ল্যান section (user rule, 2026-12-14):
 * create/update/delete (soft)/restore/activate-deactivate plans
 * in Bangla+English, ticking per plan where it shows — প্যাকেজ
 * পেজে দেখাবে and/or ল্যান্ডিং পেজে দেখাবে. Desktop rows / mobile
 * compact cards, search + status filter, static pagination, ALL
 * actions in the three-dot menu, location badges on every row.
 * No dummy plans seeded; honest empty state. Admin-only
 * server-side, audit-logged (src/types/subscription.ts).
 */

const GRID = "md:grid-cols-[minmax(0,2fr)_auto_minmax(0,1fr)_minmax(0,1.2fr)_auto_auto]";
const textareaClass =
  "w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100";

export function AdminSubscriptionPlans() {
  const { t, language, formatNumber } = useLanguage();
  const s = t.subscription;
  const a = t.adminManage;
  const queryClient = useQueryClient();
  const { ask, showSuccess, showError, modals } = useAdminConfirm();
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<SubscriptionPlan | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const query = useQuery({
    queryKey: ["admin-subscription-plans"],
    queryFn: adminService.listSubscriptionPlans,
    retry: false,
    staleTime: 15_000,
  });
  const items = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return (query.data?.items ?? [])
      .filter((plan) => {
        const status = plan.deletedAt ? "deleted" : plan.isActive ? "active" : "inactive";
        if (statusFilter && status !== statusFilter) return false;
        if (!needle) return true;
        return [plan.nameBn, plan.nameEn, plan.descriptionBn, plan.descriptionEn]
          .filter(Boolean)
          .some((value) => value.toLowerCase().includes(needle));
      })
      .slice()
      .sort((x, y) => x.order - y.order);
  }, [query.data, search, statusFilter]);
  const pagination = useAdminPagination(items, [search, statusFilter]);

  const refresh = async () => {
    await queryClient.invalidateQueries({ queryKey: ["admin-subscription-plans"] });
    await queryClient.invalidateQueries({ queryKey: ["subscription-plans"] });
  };

  const planName = (plan: SubscriptionPlan) => (language === "bn" ? plan.nameBn : plan.nameEn);
  const statusOf = (plan: SubscriptionPlan) =>
    plan.deletedAt
      ? { status: "deleted", label: s.statusDeleted }
      : plan.isActive
        ? { status: "active", label: s.statusActive }
        : { status: "pending", label: s.statusInactive };

  const locationBadges = (plan: SubscriptionPlan) => (
    <>
      {plan.showOnPackagesPage ? <AdminBadge tone="blue">{s.packagesBadge}</AdminBadge> : null}
      {plan.showOnLanding ? <AdminBadge tone="amber">{s.landingBadge}</AdminBadge> : null}
      {!plan.showOnPackagesPage && !plan.showOnLanding ? (
        <AdminBadge tone="rose">{s.nowhereBadge}</AdminBadge>
      ) : null}
      {plan.isHighlighted ? <AdminBadge tone="violet">{s.highlightedBadge}</AdminBadge> : null}
    </>
  );

  return (
    <div className="space-y-3">
      <AdminHeaderPanel
        icon={
          <AdminIconSquare tone="amber">
            <MenuIcon name="plans" />
          </AdminIconSquare>
        }
        title={s.title}
        subtitle={s.subtitle}
        action={
          <button
            type="button"
            className={adminGreenButtonClass}
            onClick={() => setShowForm((value) => !value)}
          >
            + {s.addPlan}
          </button>
        }
      />

      {showForm ? (
        <PlanForm
          nextOrder={items.length + 1}
          onDone={async () => {
            setShowForm(false);
            showSuccess(s.created);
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
            placeholder={s.searchPlaceholder}
            aria-label={s.searchPlaceholder}
            className="py-2"
          />
        </div>
        <Select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          aria-label={a.status}
          className="w-40 py-2"
        >
          <option value="">{s.allStatuses}</option>
          <option value="active">{s.statusActive}</option>
          <option value="inactive">{s.statusInactive}</option>
          <option value="deleted">{s.statusDeleted}</option>
        </Select>
      </div>

      <AdminListState
        isLoading={query.isLoading}
        isError={query.isError}
        error={query.error}
        isEmpty={items.length === 0}
        emptyLabel={s.empty}
      >
        <AdminTable
          gridClass={GRID}
          columns={[
            t.adminList.columnPlan,
            t.adminList.columnPrice,
            t.adminList.columnDuration,
            t.adminList.columnShowsOn,
            t.adminList.columnStatus,
            t.adminList.actions,
          ]}
        >
          {pagination.pageItems.map((plan) => {
            const status = statusOf(plan);
            return (
              <AdminRow key={plan.id} gridClass={GRID}>
                <div className="flex min-w-0 flex-1 items-start gap-2.5 md:items-center">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-amber-100 via-orange-50 to-teal-100 ring-1 ring-amber-200/60 sm:h-11 sm:w-11">
                    <MenuIcon name="plans" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-bold text-stone-900">{planName(plan)}</h3>
                    <p className="mt-0.5 truncate text-xs text-stone-500">
                      {language === "bn" ? plan.descriptionBn : plan.descriptionEn}
                    </p>
                    <p className="mt-1 flex flex-wrap items-center gap-1.5 md:hidden">
                      <StatusBadge status={status.status} label={status.label} />
                      {locationBadges(plan)}
                      <span className="text-[11px] font-semibold text-emerald-800">
                        ৳{formatNumber(plan.priceBdt)} · {planDurationLabel(plan, t, formatNumber)}
                      </span>
                    </p>
                  </div>
                </div>
                <p className="hidden text-sm font-bold text-emerald-800 md:block">
                  ৳{formatNumber(plan.priceBdt)}
                </p>
                <p className="hidden text-sm text-stone-700 md:block">
                  {planDurationLabel(plan, t, formatNumber)}
                  <span className="block text-xs text-stone-500">
                    {formatAdminTime(plan.createdAt, language)}
                  </span>
                </p>
                <span className="hidden flex-wrap gap-1.5 md:flex">{locationBadges(plan)}</span>
                <span className="hidden md:block">
                  <StatusBadge status={status.status} label={status.label} />
                </span>
                <ActionMenu label={`${t.adminList.actionMenu}: ${planName(plan)}`}>
                  {!plan.deletedAt ? (
                    <button
                      type="button"
                      role="menuitem"
                      className={adminMenuItemClass}
                      onClick={() => setEditing(plan)}
                    >
                      {a.update}
                    </button>
                  ) : null}
                  {!plan.deletedAt ? (
                    <button
                      type="button"
                      role="menuitem"
                      className={adminMenuItemClass}
                      onClick={() =>
                        ask({
                          message: s.confirmStatus(
                            planName(plan),
                            plan.isActive ? s.statusInactive : s.statusActive,
                          ),
                          action: () =>
                            adminService.setSubscriptionPlanStatus(plan.id, !plan.isActive),
                          successMessage: s.statusChanged,
                          onDone: refresh,
                        })
                      }
                    >
                      {plan.isActive ? s.deactivate : s.activate}
                    </button>
                  ) : (
                    <button
                      type="button"
                      role="menuitem"
                      className={adminMenuItemClass}
                      onClick={() =>
                        ask({
                          message: s.confirmRestore(planName(plan)),
                          action: () => adminService.restoreSubscriptionPlan(plan.id),
                          successMessage: s.restored,
                          onDone: refresh,
                        })
                      }
                    >
                      {a.restore}
                    </button>
                  )}
                  {!plan.deletedAt ? (
                    <button
                      type="button"
                      role="menuitem"
                      className={adminMenuDangerItemClass}
                      onClick={() =>
                        ask({
                          message: s.confirmDelete(planName(plan)),
                          action: () => adminService.deleteSubscriptionPlan(plan.id),
                          successMessage: s.deleted,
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
      <AdminPagination pagination={pagination} />

      {editing ? (
        <CentreModal
          open
          kind="info"
          title={`${a.update}: ${planName(editing)}`}
          message={s.subtitle}
          onClose={() => setEditing(null)}
          actions={[]}
        >
          <div className="mt-4 text-left">
            <PlanForm
              initial={editing}
              nextOrder={editing.order}
              onDone={async () => {
                setEditing(null);
                showSuccess(s.updated);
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

function PlanForm({
  initial,
  nextOrder,
  onDone,
  onError,
}: {
  initial?: SubscriptionPlan;
  nextOrder: number;
  onDone: () => void | Promise<void>;
  onError: (error: unknown) => void;
}) {
  const { t } = useLanguage();
  const s = t.subscription;
  const [nameBn, setNameBn] = useState(initial?.nameBn ?? "");
  const [nameEn, setNameEn] = useState(initial?.nameEn ?? "");
  const [descriptionBn, setDescriptionBn] = useState(initial?.descriptionBn ?? "");
  const [descriptionEn, setDescriptionEn] = useState(initial?.descriptionEn ?? "");
  const [priceBdt, setPriceBdt] = useState(initial ? String(initial.priceBdt) : "");
  const [durationValue, setDurationValue] = useState(initial ? String(initial.durationValue) : "1");
  const [durationUnit, setDurationUnit] = useState<SubscriptionDurationUnit>(
    initial?.durationUnit ?? "months",
  );
  const [featuresBn, setFeaturesBn] = useState((initial?.featuresBn ?? []).join("\n"));
  const [featuresEn, setFeaturesEn] = useState((initial?.featuresEn ?? []).join("\n"));
  const [isHighlighted, setIsHighlighted] = useState(initial?.isHighlighted ?? false);
  const [isActive, setIsActive] = useState(initial?.isActive ?? true);
  const [showOnPackagesPage, setShowOnPackagesPage] = useState(initial?.showOnPackagesPage ?? true);
  const [showOnLanding, setShowOnLanding] = useState(initial?.showOnLanding ?? false);
  const [order, setOrder] = useState(String(initial?.order ?? nextOrder));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const lines = (value: string) =>
    value
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

  const submit = async () => {
    const nextErrors: Record<string, string> = {};
    if (!nameBn.trim() && !nameEn.trim()) nextErrors.name = s.validationName;
    if (!priceBdt || Number.isNaN(Number(priceBdt)) || Number(priceBdt) < 0) {
      nextErrors.price = s.validationPrice;
    }
    if (!durationValue || Number(durationValue) < 1) {
      nextErrors.duration = s.validationDuration;
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    setSaving(true);
    try {
      const input: SubscriptionPlanInput = {
        nameBn: nameBn.trim() || nameEn.trim(),
        nameEn: nameEn.trim() || nameBn.trim(),
        descriptionBn: descriptionBn.trim(),
        descriptionEn: descriptionEn.trim(),
        priceBdt: Number(priceBdt),
        durationValue: Number(durationValue),
        durationUnit,
        featuresBn: lines(featuresBn),
        featuresEn: lines(featuresEn),
        isActive,
        isHighlighted,
        showOnPackagesPage,
        showOnLanding,
        order: Number(order) || nextOrder,
      };
      if (initial) await adminService.updateSubscriptionPlan(initial.id, input);
      else await adminService.createSubscriptionPlan(input);
      await onDone();
    } catch (error) {
      onError(error);
    } finally {
      setSaving(false);
    }
  };

  const tickClass =
    "flex cursor-pointer items-center gap-2 rounded-lg border border-emerald-900/10 bg-white px-3 py-2 text-sm font-medium text-stone-800 transition hover:bg-emerald-50";

  return (
    <section className="rounded-lg border border-amber-200/70 bg-gradient-to-br from-amber-50/70 via-white to-emerald-50/60 p-3 sm:p-4">
      <h3 className="text-sm font-bold text-stone-900 sm:text-base">
        {initial ? `${t.adminManage.update}: ${initial.nameBn}` : s.addPlan}
      </h3>
      <div className="mt-3 space-y-3.5">
        <div className="grid gap-3 sm:grid-cols-2">
          <FormField id="plan-name-bn" label={s.nameBn} error={errors.name}>
            <Input
              id="plan-name-bn"
              value={nameBn}
              onChange={(e) => setNameBn(e.target.value)}
              className="py-2"
              {...fieldErrorProps("plan-name-bn", errors.name)}
            />
          </FormField>
          <FormField id="plan-name-en" label={s.nameEn}>
            <Input
              id="plan-name-en"
              value={nameEn}
              onChange={(e) => setNameEn(e.target.value)}
              className="py-2"
            />
          </FormField>
          <FormField id="plan-description-bn" label={s.descriptionBn}>
            <textarea
              id="plan-description-bn"
              rows={2}
              value={descriptionBn}
              onChange={(e) => setDescriptionBn(e.target.value)}
              className={textareaClass}
            />
          </FormField>
          <FormField id="plan-description-en" label={s.descriptionEn}>
            <textarea
              id="plan-description-en"
              rows={2}
              value={descriptionEn}
              onChange={(e) => setDescriptionEn(e.target.value)}
              className={textareaClass}
            />
          </FormField>
          <FormField id="plan-price" label={s.price} error={errors.price}>
            <Input
              id="plan-price"
              type="number"
              inputMode="decimal"
              min="0"
              value={priceBdt}
              onChange={(e) => setPriceBdt(e.target.value)}
              className="py-2"
              {...fieldErrorProps("plan-price", errors.price)}
            />
          </FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField id="plan-duration-value" label={s.durationValue} error={errors.duration}>
              <Input
                id="plan-duration-value"
                type="number"
                inputMode="numeric"
                min="1"
                value={durationValue}
                onChange={(e) => setDurationValue(e.target.value)}
                className="py-2"
                {...fieldErrorProps("plan-duration-value", errors.duration)}
              />
            </FormField>
            <FormField id="plan-duration-unit" label={s.durationUnit}>
              <Select
                id="plan-duration-unit"
                value={durationUnit}
                onChange={(e) => setDurationUnit(e.target.value as SubscriptionDurationUnit)}
                className="py-2"
              >
                <option value="days">{s.unitDays}</option>
                <option value="months">{s.unitMonths}</option>
                <option value="years">{s.unitYears}</option>
              </Select>
            </FormField>
          </div>
          <FormField id="plan-features-bn" label={s.featuresBn}>
            <textarea
              id="plan-features-bn"
              rows={4}
              value={featuresBn}
              onChange={(e) => setFeaturesBn(e.target.value)}
              className={textareaClass}
            />
          </FormField>
          <FormField id="plan-features-en" label={s.featuresEn}>
            <textarea
              id="plan-features-en"
              rows={4}
              value={featuresEn}
              onChange={(e) => setFeaturesEn(e.target.value)}
              className={textareaClass}
            />
          </FormField>
          <FormField id="plan-order" label={s.order}>
            <Input
              id="plan-order"
              type="number"
              inputMode="numeric"
              min="1"
              value={order}
              onChange={(e) => setOrder(e.target.value)}
              className="py-2"
            />
          </FormField>
        </div>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          <label className={cn(tickClass, showOnPackagesPage && "border-blue-300 bg-blue-50")}>
            <input
              type="checkbox"
              checked={showOnPackagesPage}
              onChange={(e) => setShowOnPackagesPage(e.target.checked)}
              className="h-4 w-4 accent-blue-700"
            />
            {s.showOnPackages}
          </label>
          <label className={cn(tickClass, showOnLanding && "border-amber-300 bg-amber-50")}>
            <input
              type="checkbox"
              checked={showOnLanding}
              onChange={(e) => setShowOnLanding(e.target.checked)}
              className="h-4 w-4 accent-amber-600"
            />
            {s.showOnLanding}
          </label>
          <label className={cn(tickClass, isHighlighted && "border-violet-300 bg-violet-50")}>
            <input
              type="checkbox"
              checked={isHighlighted}
              onChange={(e) => setIsHighlighted(e.target.checked)}
              className="h-4 w-4 accent-violet-700"
            />
            {s.isHighlighted}
          </label>
          <label className={cn(tickClass, isActive && "border-emerald-300 bg-emerald-50")}>
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="h-4 w-4 accent-emerald-700"
            />
            {s.isActive}
          </label>
        </div>
        <button
          type="button"
          disabled={saving}
          onClick={() => void submit()}
          className={`${adminGreenButtonClass} w-full sm:w-auto`}
        >
          {saving ? t.common.loading : initial ? t.adminManage.save : s.addPlan}
        </button>
      </div>
    </section>
  );
}
