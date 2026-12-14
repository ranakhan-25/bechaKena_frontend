"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import {
  AdminListState,
  adminActionClass,
  adminCardClass,
  adminDangerActionClass,
  adminPrimaryActionClass,
  useAdminConfirm,
} from "@/components/admin/admin-shared";
import { MenuIcon } from "@/components/dashboard/menu-icon";
import { FormField, fieldErrorProps } from "@/components/auth/form-field";
import { CentreModal } from "@/components/ui/centre-modal";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { adminService } from "@/lib/api/project-api";
import type { DashboardIconName } from "@/lib/config/dashboard-menus";
import {
  seedSidebarMenus,
  sidebarIconNames,
  sidebarRouteOptions,
} from "@/lib/config/sidebar-menus";
import { useLanguage } from "@/lib/i18n/language-context";
import { cn } from "@/lib/utils/cn";
import type { SidebarMenu } from "@/types/admin";

/**
 * Sidebar menu management inside রোল ও পারমিশন (user rules,
 * 2026-12-14): admin handles EVERYTHING — which menus each role
 * gets, each menu's bn/en label, ICON (visual gradient icon
 * picker), route and order. Add/edit/delete (soft, centre modal
 * confirmation), reorder with up/down + order field, active
 * toggle. Until the backend is live the list shows the current
 * seed menus honestly (they are the default config, not demo
 * data) and changes answer with the backend-not-ready modal.
 * One unified system: role defaults + per-user tick override use
 * the same menu keys/contract (permission-menu-ticks.tsx).
 */
export function SidebarMenusAdmin() {
  const { t, language, formatNumber } = useLanguage();
  const a = t.adminManage;
  const queryClient = useQueryClient();
  const { ask, showSuccess, showError, modals } = useAdminConfirm();
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<SidebarMenu | null>(null);

  const query = useQuery({
    queryKey: ["admin-sidebar-menus"],
    queryFn: adminService.listSidebarMenus,
    retry: false,
    staleTime: 30_000,
  });
  const apiMenus = query.data?.items ?? [];
  const menus: SidebarMenu[] = (
    apiMenus.length
      ? apiMenus
      : seedSidebarMenus.map((menu) => ({
          key: menu.key,
          labelBn: menu.labelBn,
          labelEn: menu.labelEn,
          icon: menu.icon,
          route: menu.href,
          order: menu.order,
          isActive: true,
        }))
  )
    .slice()
    .sort((x, y) => x.order - y.order);

  const refresh = async () => {
    await queryClient.invalidateQueries({ queryKey: ["admin-sidebar-menus"] });
    await queryClient.invalidateQueries({ queryKey: ["sidebar-menus"] });
  };

  const move = async (index: number, direction: -1 | 1) => {
    const current = menus[index];
    const neighbour = menus[index + direction];
    if (!current || !neighbour) return;
    try {
      await adminService.updateSidebarMenu(current.key, { order: neighbour.order });
      await adminService.updateSidebarMenu(neighbour.key, { order: current.order });
      showSuccess(a.menuUpdated);
      await refresh();
    } catch (error) {
      showError(error);
    }
  };

  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-stone-900 sm:text-lg">{a.sidebarMenusTitle}</h2>
          <p className="mt-0.5 text-xs leading-relaxed text-stone-600 sm:text-sm">
            {a.sidebarMenusHint}
          </p>
          {query.isError ? (
            <p className="mt-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-900 sm:text-sm">
              {a.backendNotReady}
            </p>
          ) : null}
        </div>
        <button
          type="button"
          className={adminPrimaryActionClass}
          onClick={() => setShowForm((value) => !value)}
        >
          + {a.addMenu}
        </button>
      </div>

      {showForm ? (
        <MenuForm
          nextOrder={menus.length + 1}
          onDone={async () => {
            setShowForm(false);
            showSuccess(a.menuCreated);
            await refresh();
          }}
          onError={showError}
        />
      ) : null}

      <AdminListState
        isLoading={query.isLoading}
        isError={false}
        error={null}
        isEmpty={menus.length === 0}
        emptyLabel={a.emptyList}
      >
        <div className="space-y-2">
          {menus.map((menu, index) => (
            <article key={menu.key} className={adminCardClass}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-3">
                  <MenuIcon
                    name={
                      (sidebarIconNames as string[]).includes(menu.icon)
                        ? (menu.icon as DashboardIconName)
                        : "dashboard"
                    }
                  />
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-bold text-stone-900 sm:text-base">
                      {language === "bn" ? menu.labelBn : menu.labelEn}
                    </h3>
                    <p className="mt-0.5 break-all text-xs text-stone-500">
                      {menu.key} · {menu.route} · {a.menuOrder}: {formatNumber(menu.order)}
                      {menu.isActive ? "" : ` · ${a.statusPending}`}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    className={adminActionClass}
                    disabled={index === 0}
                    onClick={() => void move(index, -1)}
                  >
                    ↑ {a.moveUp}
                  </button>
                  <button
                    type="button"
                    className={adminActionClass}
                    disabled={index === menus.length - 1}
                    onClick={() => void move(index, 1)}
                  >
                    ↓ {a.moveDown}
                  </button>
                  <button
                    type="button"
                    className={adminActionClass}
                    onClick={() => setEditing(menu)}
                  >
                    {a.update}
                  </button>
                  <button
                    type="button"
                    className={adminDangerActionClass}
                    onClick={() =>
                      ask({
                        message: a.confirmDeleteMenu(
                          language === "bn" ? menu.labelBn : menu.labelEn,
                        ),
                        action: () => adminService.deleteSidebarMenu(menu.key),
                        successMessage: a.menuDeleted,
                        onDone: refresh,
                      })
                    }
                  >
                    {a.delete}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </AdminListState>

      {editing ? (
        <CentreModal
          open
          kind="info"
          title={`${a.update}: ${language === "bn" ? editing.labelBn : editing.labelEn}`}
          message={a.sidebarMenusHint}
          onClose={() => setEditing(null)}
          actions={[]}
        >
          <div className="mt-4 text-left">
            <MenuForm
              initial={editing}
              nextOrder={editing.order}
              onDone={async () => {
                setEditing(null);
                showSuccess(a.menuUpdated);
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
    </section>
  );
}

function MenuForm({
  initial,
  nextOrder,
  onDone,
  onError,
}: {
  initial?: SidebarMenu;
  nextOrder: number;
  onDone: () => void | Promise<void>;
  onError: (error: unknown) => void;
}) {
  const { t, language } = useLanguage();
  const a = t.adminManage;
  const [labelBn, setLabelBn] = useState(initial?.labelBn ?? "");
  const [labelEn, setLabelEn] = useState(initial?.labelEn ?? "");
  const [key, setKey] = useState(initial?.key ?? "");
  const [keyTouched, setKeyTouched] = useState(Boolean(initial));
  const [icon, setIcon] = useState<string>(initial?.icon ?? "dashboard");
  const [route, setRoute] = useState(initial?.route ?? "");
  const [order, setOrder] = useState(String(initial?.order ?? nextOrder));
  const [isActive, setIsActive] = useState(initial?.isActive ?? true);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    const nextErrors: Record<string, string> = {};
    if (!labelBn.trim() && !labelEn.trim()) nextErrors.label = a.validationMenuLabel;
    if (!/^[a-zA-Z][a-zA-Z0-9_-]*$/.test(key)) nextErrors.key = a.validationRoleKey;
    if (!sidebarRouteOptions.some((option) => option.route === route)) {
      nextErrors.route = a.validationMenuRoute;
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    setSaving(true);
    try {
      const input = {
        key,
        labelBn: labelBn.trim() || labelEn.trim(),
        labelEn: labelEn.trim() || labelBn.trim(),
        icon,
        route,
        order: Number(order) || nextOrder,
        isActive,
      };
      if (initial) await adminService.updateSidebarMenu(initial.key, input);
      else await adminService.createSidebarMenu(input);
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
        {initial ? `${a.update}: ${initial.key}` : a.addMenu}
      </h3>
      <div className="mt-3 space-y-3.5">
        <div className="grid gap-3 sm:grid-cols-2">
          <FormField id="menu-label-bn" label={a.menuLabelBn} error={errors.label}>
            <Input
              id="menu-label-bn"
              value={labelBn}
              onChange={(e) => setLabelBn(e.target.value)}
              className="py-2"
              {...fieldErrorProps("menu-label-bn", errors.label)}
            />
          </FormField>
          <FormField id="menu-label-en" label={a.menuLabelEn}>
            <Input
              id="menu-label-en"
              value={labelEn}
              onChange={(e) => {
                setLabelEn(e.target.value);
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
          <FormField id="menu-key" label={a.menuKey} error={errors.key}>
            <Input
              id="menu-key"
              value={key}
              disabled={Boolean(initial)}
              onChange={(e) => {
                setKey(e.target.value);
                setKeyTouched(true);
              }}
              className="py-2"
              {...fieldErrorProps("menu-key", errors.key)}
            />
          </FormField>
          <FormField id="menu-route" label={a.menuRoute} error={errors.route}>
            <Select
              id="menu-route"
              value={route}
              onChange={(e) => setRoute(e.target.value)}
              className="py-2"
              {...fieldErrorProps("menu-route", errors.route)}
            >
              <option value="" disabled>
                {a.menuRoute}
              </option>
              {sidebarRouteOptions.map((option) => (
                <option key={option.route} value={option.route}>
                  {language === "bn" ? option.labelBn : option.labelEn} ({option.route})
                </option>
              ))}
            </Select>
          </FormField>
          <FormField id="menu-order" label={a.menuOrder}>
            <Input
              id="menu-order"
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
          {saving ? t.common.loading : initial ? a.save : a.addMenu}
        </button>
      </div>
    </section>
  );
}
