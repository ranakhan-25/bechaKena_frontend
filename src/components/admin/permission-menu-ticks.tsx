"use client";

import { useQuery } from "@tanstack/react-query";

import { adminService } from "@/lib/api/project-api";
import { allMenuKeys, permissionCatalog } from "@/lib/config/permissions";
import { useLanguage } from "@/lib/i18n/language-context";

/**
 * Permission + sidebar-menu tick selection (user rule, 2026-12-14):
 * when admin creates or updates a user, WHICH permissions they get
 * and WHICH dashboard sidebar menus show for them are ticked here
 * (role defaults prefilled by the caller, per-user override). One
 * shared component for the create form and the update modal.
 * Selections travel in the API contract (permission keys, menu
 * keys) — the server must enforce permissions server-side; hiding
 * a menu alone is not security.
 */
export function PermissionMenuTicks({
  permissions,
  menus,
  onPermissionsChange,
  onMenusChange,
  extraPermissions = [],
  onResetToRoleDefault,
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
}) {
  const allPermissions = [
    ...permissionCatalog,
    ...extraPermissions.filter(
      (extra) => !permissionCatalog.some((item) => item.key === extra.key),
    ),
  ];
  const { language, t } = useLanguage();
  const a = t.adminManage;
  // Dynamic sidebar menus admin added appear in the same tick list
  // (one unified role/user system).
  const menusQuery = useQuery({
    queryKey: ["admin-sidebar-menus"],
    queryFn: adminService.listSidebarMenus,
    retry: false,
    staleTime: 30_000,
  });
  const apiMenus = (menusQuery.data?.items ?? []).filter((menu) => !allMenuKeys.includes(menu.key));

  const toggle = (list: string[], key: string, apply: (next: string[]) => void) =>
    apply(list.includes(key) ? list.filter((item) => item !== key) : [...list, key]);

  const tickClass =
    "flex cursor-pointer items-center gap-2 rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs text-stone-800 transition has-checked:border-emerald-400 has-checked:bg-emerald-50 sm:text-sm";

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
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {allPermissions.map((permission) => (
            <label key={permission.key} className={tickClass}>
              <input
                type="checkbox"
                checked={permissions.includes(permission.key)}
                onChange={() => toggle(permissions, permission.key, onPermissionsChange)}
                className="h-4 w-4 shrink-0 accent-emerald-700"
              />
              {permission.label[language]}
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset className="rounded-lg border border-blue-900/10 bg-gradient-to-br from-blue-50/60 via-white to-teal-50/50 p-3 sm:p-4">
        <legend className="px-1 text-sm font-semibold text-stone-800">{a.menusTitle}</legend>
        <p className="text-xs leading-relaxed text-stone-500 sm:text-sm">{a.menusHint}</p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {allMenuKeys.map((key) => (
            <label key={key} className={tickClass}>
              <input
                type="checkbox"
                checked={menus.includes(key)}
                onChange={() => toggle(menus, key, onMenusChange)}
                className="h-4 w-4 shrink-0 accent-emerald-700"
              />
              {t.dashboards.menu[key as keyof typeof t.dashboards.menu] ?? key}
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
            </label>
          ))}
        </div>
      </fieldset>
    </div>
  );
}
