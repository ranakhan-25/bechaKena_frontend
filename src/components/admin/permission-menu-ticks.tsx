"use client";

import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";

import { adminService } from "@/lib/api/project-api";
import { allMenuKeys, permissionCatalog } from "@/lib/config/permissions";
import { useLanguage } from "@/lib/i18n/language-context";
import { cn } from "@/lib/utils/cn";

/**
 * Permission + sidebar-menu tick selection (user rules,
 * 2026-12-14): WHICH permissions a user/role gets and WHICH
 * dashboard sidebar menus show are ticked here — on the dedicated
 * permission PAGE routes (/dashboard/users/:id/permissions and
 * /dashboard/roles/:key/permissions), never in a modal. Role
 * defaults are prefilled by the caller; per-user override wins.
 * One shared component for both pages. Permissions are grouped by
 * module with a search filter (the catalogue is long), and when
 * the caller passes the role defaults each tick is badged as
 * role-default / given-separately / default-removed. Selections
 * travel in the API contract (permission keys, menu keys) — the
 * server enforces permissions server-side; hiding a menu alone
 * is not security.
 */
export function PermissionMenuTicks({
  permissions,
  menus,
  onPermissionsChange,
  onMenusChange,
  extraPermissions = [],
  onResetToRoleDefault,
  roleDefaultPermissions,
  roleDefaultMenus,
  targetRole,
}: {
  permissions: string[];
  menus: string[];
  onPermissionsChange: (next: string[]) => void;
  onMenusChange: (next: string[]) => void;
  /** Admin-created permissions from the API, beyond the catalog. */
  extraPermissions?: { key: string; label: { bn: string; en: string } }[];
  /**
   * Unified role/user system (user rule, 2026-12-14): role level
   * sets the default menus/icons/order/permissions; per-user tick
   * override wins for that user. This resets the ticks back to the
   * role default. Same component + contract both places.
   */
  onResetToRoleDefault?: () => void;
  /** Role defaults, for default/override badges (user page). */
  roleDefaultPermissions?: string[];
  roleDefaultMenus?: string[];
  /** Settings is strictly admin-only (2026-12-16): settings
   *  permission/menu ticks are not offered for non-admin targets;
   *  the server blocks them too. */
  targetRole?: string;
}) {
  const settingsAllowed = targetRole === "ADMIN";
  const allPermissions = useMemo(
    () => [
      ...permissionCatalog.filter(
        (permission) => settingsAllowed || !permission.key.startsWith("settings."),
      ),
      ...extraPermissions.filter(
        (extra) => !permissionCatalog.some((item) => item.key === extra.key),
      ),
    ],
    [extraPermissions, settingsAllowed],
  );
  const { language, t, formatNumber } = useLanguage();
  const a = t.adminManage;
  const [search, setSearch] = useState("");
  // Dynamic sidebar menus admin added appear in the same tick list
  // (one unified role/user system).
  const menusQuery = useQuery({
    queryKey: ["admin-sidebar-menus"],
    queryFn: adminService.listSidebarMenus,
    retry: false,
    staleTime: 30_000,
  });
  const apiMenus = (menusQuery.data?.items ?? []).filter(
    (menu) => !allMenuKeys.includes(menu.key) &&
      (settingsAllowed || (menu.key !== "settings" && menu.key !== "adminSettings")));

  const toggle = (list: string[], key: string, apply: (next: string[]) => void) =>
    apply(list.includes(key) ? list.filter((item) => item !== key) : [...list, key]);

  const tickClass =
    "flex cursor-pointer items-center gap-2 rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs text-stone-800 transition has-checked:border-emerald-400 has-checked:bg-emerald-50 sm:text-sm";

  const badge = (key: string, selected: string[], defaults?: string[]) => {
    if (!defaults) return null;
    const isDefault = defaults.includes(key);
    const isSelected = selected.includes(key);
    if (isDefault && isSelected)
      return (
        <span className="ml-auto shrink-0 rounded-full bg-teal-100 px-1.5 py-0.5 text-[10px] font-semibold text-teal-900">
          {a.roleDefaultBadge}
        </span>
      );
    if (!isDefault && isSelected)
      return (
        <span className="ml-auto shrink-0 rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-900">
          {a.overrideBadge}
        </span>
      );
    if (isDefault && !isSelected)
      return (
        <span className="ml-auto shrink-0 rounded-full bg-rose-100 px-1.5 py-0.5 text-[10px] font-semibold text-rose-900">
          {a.defaultRemovedBadge}
        </span>
      );
    return null;
  };

  const needle = search.trim().toLowerCase();
  const visiblePermissions = needle
    ? allPermissions.filter(
        (permission) =>
          permission.key.toLowerCase().includes(needle) ||
          permission.label.bn.toLowerCase().includes(needle) ||
          permission.label.en.toLowerCase().includes(needle),
      )
    : allPermissions;
  const groups = useMemo(() => {
    const byModule = new Map<string, typeof visiblePermissions>();
    for (const permission of visiblePermissions) {
      const moduleName = permission.key.split(".")[0] || permission.key;
      byModule.set(moduleName, [...(byModule.get(moduleName) ?? []), permission]);
    }
    return [...byModule.entries()];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [needle, allPermissions]);

  return (
    <div className="space-y-3">
      {onResetToRoleDefault ? (
        <button
          type="button"
          onClick={onResetToRoleDefault}
          className="rounded-lg border border-emerald-300 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-50 sm:text-sm"
        >
          {a.resetToRoleDefault}
        </button>
      ) : null}
      <fieldset className="rounded-lg border border-emerald-900/10 bg-gradient-to-br from-emerald-50/60 via-white to-amber-50/50 p-3 sm:p-4">
        <legend className="px-1 text-sm font-semibold text-stone-800">{a.permissionsTitle}</legend>
        <p className="text-xs leading-relaxed text-stone-500 sm:text-sm">{a.permissionsHint}</p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={a.searchPermissions}
            aria-label={a.searchPermissions}
            className="min-w-0 flex-1 rounded-lg border border-emerald-900/15 bg-white px-3 py-2 text-sm text-stone-800 outline-none focus:border-emerald-600"
          />
          <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-900">
            {a.selectedCount(formatNumber(permissions.length), formatNumber(allPermissions.length))}
          </span>
        </div>
        {groups.length === 0 ? (
          <p className="mt-3 rounded-lg border border-stone-200 bg-white p-3 text-center text-sm text-stone-600">
            {a.emptyList}
          </p>
        ) : (
          groups.map(([moduleName, items]) => (
            <div key={moduleName} className="mt-3">
              <h4 className="text-xs font-bold uppercase tracking-wide text-emerald-800">
                {moduleName}
              </h4>
              <div className="mt-1.5 grid gap-2 sm:grid-cols-2">
                {items.map((permission) => (
                  <label key={permission.key} className={tickClass}>
                    <input
                      type="checkbox"
                      checked={permissions.includes(permission.key)}
                      onChange={() => toggle(permissions, permission.key, onPermissionsChange)}
                      className="h-4 w-4 shrink-0 accent-emerald-700"
                    />
                    <span className="min-w-0">
                      {permission.label[language]}
                      <span className="block truncate text-[11px] text-stone-400">
                        {permission.key}
                      </span>
                    </span>
                    {badge(permission.key, permissions, roleDefaultPermissions)}
                  </label>
                ))}
              </div>
            </div>
          ))
        )}
      </fieldset>
      <fieldset className="rounded-lg border border-blue-900/10 bg-gradient-to-br from-blue-50/60 via-white to-teal-50/50 p-3 sm:p-4">
        <legend className="px-1 text-sm font-semibold text-stone-800">{a.menusTitle}</legend>
        <p className="text-xs leading-relaxed text-stone-500 sm:text-sm">{a.menusHint}</p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {allMenuKeys
            .filter((key) => settingsAllowed || (key !== "settings" && key !== "adminSettings"))
            .map((key) => (
            <label key={key} className={cn(tickClass)}>
              <input
                type="checkbox"
                checked={menus.includes(key)}
                onChange={() => toggle(menus, key, onMenusChange)}
                className="h-4 w-4 shrink-0 accent-emerald-700"
              />
              {t.dashboards.menu[key as keyof typeof t.dashboards.menu] ?? key}
              {badge(key, menus, roleDefaultMenus)}
            </label>
          ))}
          {apiMenus.map((menu) => (
            <label key={menu.key} className={tickClass}>
              <input
                type="checkbox"
                checked={menus.includes(menu.key)}
                onChange={() => toggle(menus, menu.key, onMenusChange)}
                className="h-4 w-4 shrink-0 accent-emerald-700"
              />
              {language === "bn" ? menu.labelBn : menu.labelEn}
              {badge(menu.key, menus, roleDefaultMenus)}
            </label>
          ))}
        </div>
      </fieldset>
    </div>
  );
}
