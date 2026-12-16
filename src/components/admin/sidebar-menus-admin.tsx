"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState, type DragEvent } from "react";

import {
  AdminBadge,
  adminGreenButtonClass,
  useAdminConfirm,
} from "@/components/admin/admin-shared";
import { useAdminRoles, useRoleLabel } from "@/components/admin/admin-management-roles";
import { MenuIcon } from "@/components/dashboard/menu-icon";
import { FormField, fieldErrorProps } from "@/components/auth/form-field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { adminService } from "@/lib/api/project-api";
import { dashboardConfigByRole, type DashboardIconName } from "@/lib/config/dashboard-menus";
import {
  seedSidebarMenus,
  sidebarIconNames,
  sidebarRouteOptions,
} from "@/lib/config/sidebar-menus";
import { ROLES } from "@/lib/constants/roles";
import { useLanguage } from "@/lib/i18n/language-context";
import { cn } from "@/lib/utils/cn";
import type { SidebarMenu, SidebarMenuReorderItem } from "@/types/admin";

/**
 * Sidebar menu manager (user example screenshots + rules,
 * 2026-12-14): top bar Target Menu/Module + Role View + Refresh +
 * Sync from Modules + New Menu Link/Group; left hierarchy tree
 * (drag to reorder, drop middle = nest under parent, top/bottom =
 * sibling) with icon-name badge, route and visibility badge;
 * right Add/Edit Link/Group form (bn/en title, route URL — empty
 * = group header, gradient icon picker, assigned role visibility,
 * parent group, sort order, visible toggle, green save; edit
 * state has red Delete Link + Cancel Edit). Drag end persists via
 * POST /admin/sidebar-menus/reorder; errors show the centre
 * modal and refresh. Real API data only: the default seed config
 * shows ONLY when the API is unreachable (clearly labelled), an
 * empty API list shows the honest empty state — never demo rows.
 */

const TARGET_MODULES = [
  { value: "all", labelKey: "allDashboards" },
  { value: "admin", labelKey: "adminDashboard" },
  { value: "business", labelKey: "businessDashboard" },
  { value: "customer", labelKey: "customerDashboard" },
  { value: "employee", labelKey: "employeeDashboard" },
] as const;

type TargetModule = (typeof TARGET_MODULES)[number]["value"];

/** Each built-in role's own dashboard (Target Menu/Module). */
const TARGET_MODULE_BY_ROLE: Record<string, TargetModule> = {
  [ROLES.ADMIN]: "admin",
  [ROLES.SHOPKEEPER]: "business",
  [ROLES.CUSTOMER]: "customer",
  [ROLES.EMPLOYEE]: "employee",
};

/** Which dashboard a seed menu key belongs to (default config). */
const seedModuleByKey: Record<string, string> = (() => {
  const map: Record<string, string> = {};
  for (const [role, config] of Object.entries(dashboardConfigByRole)) {
    for (const menu of config.menus) {
      if (!map[menu.key]) map[menu.key] = TARGET_MODULE_BY_ROLE[role] ?? "all";
    }
  }
  return map;
})();

function moduleOf(menu: SidebarMenu): string {
  return menu.targetModule || seedModuleByKey[menu.key] || "all";
}

function flatten(menus: SidebarMenu[], depth = 0): { menu: SidebarMenu; depth: number }[] {
  return menus.flatMap((menu) => [{ menu, depth }, ...flatten(menu.children ?? [], depth + 1)]);
}

function findMenu(menus: SidebarMenu[], key: string): SidebarMenu | undefined {
  for (const menu of menus) {
    if (menu.key === key) return menu;
    const found = findMenu(menu.children ?? [], key);
    if (found) return found;
  }
  return undefined;
}

function descendantKeys(menu: SidebarMenu): Set<string> {
  const keys = new Set<string>();
  const walk = (node: SidebarMenu) => {
    for (const child of node.children ?? []) {
      keys.add(child.key);
      walk(child);
    }
  };
  walk(menu);
  return keys;
}

/** Remove a subtree; returns [remaining, removed]. */
function removeMenu(menus: SidebarMenu[], key: string): [SidebarMenu[], SidebarMenu | undefined] {
  let removed: SidebarMenu | undefined;
  const remaining = menus
    .filter((menu) => {
      if (menu.key === key) {
        removed = menu;
        return false;
      }
      return true;
    })
    .map((menu) => {
      if (removed || !menu.children?.length) return menu;
      const [children, found] = removeMenu(menu.children, key);
      if (found) {
        removed = found;
        return { ...menu, children };
      }
      return menu;
    });
  return [remaining, removed];
}

type DropZone = "before" | "nest" | "after";

/** Insert `node` relative to target key; returns new tree. */
function insertMenu(
  menus: SidebarMenu[],
  node: SidebarMenu,
  targetKey: string,
  zone: DropZone,
): SidebarMenu[] {
  const result: SidebarMenu[] = [];
  for (const menu of menus) {
    if (menu.key === targetKey) {
      if (zone === "before") result.push(node, menu);
      else if (zone === "after") result.push(menu, node);
      else result.push({ ...menu, children: [...(menu.children ?? []), node] });
    } else if (menu.children?.length) {
      result.push({ ...menu, children: insertMenu(menu.children, node, targetKey, zone) });
    } else {
      result.push(menu);
    }
  }
  return result;
}

/** Renumber orders + parent keys for the reorder endpoint. */
function reorderPayload(menus: SidebarMenu[]): SidebarMenuReorderItem[] {
  const items: SidebarMenuReorderItem[] = [];
  const walk = (nodes: SidebarMenu[], parentKey: string | null) => {
    nodes.forEach((node, index) => {
      items.push({ key: node.key, parentKey, order: index + 1 });
      walk(node.children ?? [], node.key);
    });
  };
  walk(menus, null);
  return items;
}

export function SidebarMenusAdmin() {
  const { t, language, formatNumber } = useLanguage();
  const a = t.adminManage;
  const m = t.menuManager;
  const roleLabel = useRoleLabel();
  const queryClient = useQueryClient();
  const { ask, showSuccess, showError, modals } = useAdminConfirm();
  const [targetModule, setTargetModule] = useState<TargetModule>("admin");
  const [roleView, setRoleView] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const [dragKey, setDragKey] = useState<string | null>(null);
  const [dropHint, setDropHint] = useState<{ key: string; zone: DropZone } | null>(null);
  const [localTree, setLocalTree] = useState<SidebarMenu[] | null>(null);
  const [syncing, setSyncing] = useState(false);

  const query = useQuery({
    queryKey: ["admin-sidebar-menus"],
    queryFn: adminService.listSidebarMenus,
    retry: false,
    staleTime: 30_000,
  });
  const rolesQuery = useAdminRoles();
  const roles = useMemo(() => rolesQuery.data?.items ?? [], [rolesQuery.data]);
  // Built-in roles stay selectable even when the roles API is
  // unreachable, so their default menus can still be viewed
  // (default tick fallback in visibleTree below).
  const roleOptions = roles.length
    ? roles.map((role) => role.key)
    : [ROLES.ADMIN, ROLES.SHOPKEEPER, ROLES.CUSTOMER, ROLES.EMPLOYEE];

  /**
   * Role View and Target Menu/Module move together (user
   * screenshot, 2026-12-14): picking ব্যবসায়ী while Target stayed
   * অ্যাডমিন ড্যাশবোর্ড filtered every business menu out and the
   * hierarchy falsely showed (0). Built-in role → its own
   * dashboard; dynamic role → all dashboards.
   */
  const onRoleViewChange = (nextRole: string) => {
    setRoleView(nextRole);
    setTargetModule(
      nextRole === "all" ? "all" : (TARGET_MODULE_BY_ROLE[nextRole] ?? "all"),
    );
  };

  const apiTree = useMemo(() => query.data?.items ?? [], [query.data]);
  const seedTree: SidebarMenu[] = useMemo(
    () =>
      seedSidebarMenus.map((menu) => ({
        key: menu.key,
        labelBn: menu.labelBn,
        labelEn: menu.labelEn,
        icon: menu.icon,
        route: menu.href,
        order: menu.order,
        isActive: true,
        parentKey: null,
        targetModule: seedModuleByKey[menu.key],
        visibility: "all",
      })),
    [],
  );
  // Seed default config ONLY when the API is unreachable; a
  // successful empty list stays honestly empty.
  const usingSeed = query.isError;
  const tree = localTree ?? (usingSeed ? seedTree : apiTree);

  const refresh = async () => {
    setLocalTree(null);
    await queryClient.invalidateQueries({ queryKey: ["admin-sidebar-menus"] });
    await queryClient.invalidateQueries({ queryKey: ["sidebar-menus"] });
  };

  const visibleTree = useMemo(() => {
    // Role ticks from the API; when the roles API is unreachable
    // (role not in the list) fall back to the built-in default
    // menus for that role, so the hierarchy never falsely shows
    // (0) while defaults exist. A loaded role with an empty tick
    // list is admin's real choice and is respected as-is.
    const role = roles.find((item) => item.key === roleView);
    const tickList =
      roleView === "all"
        ? null
        : (role?.menus ??
          dashboardConfigByRole[roleView as keyof typeof dashboardConfigByRole]?.menus.map(
            (menu) => menu.key,
          ) ??
          []);
    const roleMenus = tickList ? new Set(tickList) : null;
    const needle = search.trim().toLowerCase();
    const keep = (menu: SidebarMenu): SidebarMenu | null => {
      const children = (menu.children ?? [])
        .map(keep)
        .filter((child): child is SidebarMenu => child !== null);
      // "all"-target menus (dashboard, products, orders, settings)
      // belong to every dashboard, so they match every target.
      const moduleMatch =
        targetModule === "all" || moduleOf(menu) === "all" || moduleOf(menu) === targetModule;
      const roleMatch = !roleMenus || roleMenus.has(menu.key) || children.length > 0;
      const searchMatch =
        !needle ||
        [menu.labelBn, menu.labelEn, menu.key, menu.route ?? ""].some((value) =>
          value.toLowerCase().includes(needle),
        ) ||
        children.length > 0;
      // A menu ticked for the viewed role always shows in that
      // role's view, even when its target module is another
      // dashboard (e.g. কর্মচারী shares বিক্রি/খরচ menus whose
      // target is business) — otherwise defaults vanish again.
      const tickedForRole = roleMenus?.has(menu.key) ?? false;
      if (!moduleMatch && !tickedForRole && children.length === 0) return null;
      if (!roleMatch || !searchMatch) return null;
      return { ...menu, children };
    };
    const visible = tree.map(keep).filter((menu): menu is SidebarMenu => menu !== null);
    // In a role view, show roots in that role's tick order (the
    // default menu order admin sees in the sidebar), not the
    // global catalogue order shared across roles.
    if (tickList) {
      const tickIndex = new Map(tickList.map((key, index) => [key, index]));
      visible.sort(
        (a, b) =>
          (tickIndex.get(a.key) ?? Number.POSITIVE_INFINITY) -
          (tickIndex.get(b.key) ?? Number.POSITIVE_INFINITY),
      );
    }
    return visible;
  }, [tree, targetModule, roleView, roles, search]);

  const flatVisible = useMemo(() => {
    const rows: { menu: SidebarMenu; depth: number }[] = [];
    const walk = (menus: SidebarMenu[], depth: number) => {
      for (const menu of menus) {
        rows.push({ menu, depth });
        if (!collapsed[menu.key]) walk(menu.children ?? [], depth + 1);
      }
    };
    walk(visibleTree, 0);
    return rows;
  }, [visibleTree, collapsed]);

  const editing = editingKey ? findMenu(tree, editingKey) : undefined;
  const targetLabel =
    targetModule === "all"
      ? m.allDashboards
      : m[TARGET_MODULES.find((x) => x.value === targetModule)!.labelKey];

  const onDrop = async (target: SidebarMenu, zone: DropZone) => {
    if (!dragKey || dragKey === target.key) return;
    const dragged = findMenu(tree, dragKey);
    if (!dragged || descendantKeys(dragged).has(target.key)) return;
    const [without, removed] = removeMenu(tree, dragKey);
    if (!removed) return;
    const next = insertMenu(without, removed, target.key, zone);
    setLocalTree(next);
    setDragKey(null);
    setDropHint(null);
    try {
      await adminService.reorderSidebarMenus(reorderPayload(next));
      showSuccess(m.reordered);
      await refresh();
    } catch (error) {
      showError(error);
      await refresh();
    }
  };

  const dropZoneOf = (event: DragEvent<HTMLDivElement>): DropZone => {
    const rect = event.currentTarget.getBoundingClientRect();
    const ratio = (event.clientY - rect.top) / rect.height;
    return ratio < 0.3 ? "before" : ratio > 0.7 ? "after" : "nest";
  };

  const sync = async () => {
    setSyncing(true);
    try {
      await adminService.syncSidebarMenus();
      showSuccess(m.synced);
      await refresh();
    } catch (error) {
      showError(error);
    } finally {
      setSyncing(false);
    }
  };

  return (
    <section className="space-y-3">
      {/* Title/subtitle left, actions grouped ONLY on the right of
          the header row on desktop (user rule, 2026-12-14), with
          the primary + New Menu button rightmost/most prominent. */}
      <div className="flex flex-col gap-3 md:flex-row md:items-start">
        <div className="w-full min-w-0 md:flex-1">
          <h2 className="break-words text-base font-bold leading-snug text-stone-900 sm:text-lg">
            {a.sidebarMenusTitle}
          </h2>
          <p className="mt-0.5 break-words text-xs leading-relaxed text-stone-600 sm:text-sm">
            {a.sidebarMenusHint}
          </p>
        </div>
        <div className="flex w-full flex-wrap items-center gap-2 md:ml-auto md:w-auto md:shrink-0 md:justify-end">
          <button
            type="button"
            onClick={() => void refresh()}
            className="min-h-11 flex-1 whitespace-normal rounded-lg border border-emerald-900/15 md:min-h-10 bg-white px-3.5 py-2 text-center text-xs font-semibold leading-snug text-stone-800 shadow-sm transition hover:bg-emerald-50 sm:text-sm md:flex-none"
          >
            ↻ {m.refresh}
          </button>
          <button
            type="button"
            disabled={syncing}
            onClick={() => void sync()}
            className="min-h-11 flex-1 whitespace-normal rounded-lg border border-blue-200 md:min-h-10 bg-blue-50 px-3.5 py-2 text-center text-xs font-semibold leading-snug text-blue-900 shadow-sm transition hover:bg-blue-100 disabled:opacity-50 sm:text-sm md:flex-none"
          >
            ⇄ {syncing ? t.common.loading : m.syncFromModules}
          </button>
          <button
            type="button"
            onClick={() => setEditingKey(null)}
            className={`${adminGreenButtonClass} w-full md:w-auto`}
          >
            + {m.newMenuLinkGroup}
          </button>
        </div>
      </div>
      {usingSeed ? (
        <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-900 sm:text-sm">
          {a.backendNotReady}
        </p>
      ) : null}

      <div className="space-y-2.5 rounded-lg border border-emerald-900/10 bg-gradient-to-r from-emerald-50/70 via-white to-amber-50/70 p-3 shadow-sm">
        <div className="flex flex-wrap items-end gap-2.5">
          <label className="min-w-44 flex-1 text-xs font-semibold text-stone-700 sm:max-w-64">
            {m.targetModule}
            <Select
              value={targetModule}
              onChange={(event) => setTargetModule(event.target.value as TargetModule)}
              aria-label={m.targetModule}
              className="mt-1 py-2"
            >
              {TARGET_MODULES.map((option) => (
                <option key={option.value} value={option.value}>
                  {m[option.labelKey]}
                </option>
              ))}
            </Select>
          </label>
          <label className="min-w-44 flex-1 text-xs font-semibold text-stone-700 sm:max-w-56">
            {m.roleView}
            <Select
              value={roleView}
              onChange={(event) => onRoleViewChange(event.target.value)}
              aria-label={m.roleView}
              className="mt-1 py-2"
            >
              <option value="all">{m.allRoles}</option>
              {roleOptions.map((roleKey) => (
                <option key={roleKey} value={roleKey}>
                  {roleLabel(roleKey)}
                </option>
              ))}
            </Select>
          </label>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="min-w-0 flex-1 sm:max-w-64">
            <Input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={m.searchMenus}
              aria-label={m.searchMenus}
              className="py-2"
            />
          </div>
        </div>
      </div>

      <div className="grid items-start gap-3 lg:grid-cols-2">
        <div className="rounded-lg border border-emerald-900/10 bg-white p-3 shadow-sm sm:p-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-stone-900 sm:text-base">
              ✥ {m.hierarchy(targetLabel, formatNumber(flatVisible.length))}
            </h3>
            <span className="text-xs text-stone-500">{m.dragToReorder}</span>
          </div>
          <p className="mt-2.5 rounded-lg border border-blue-100 bg-blue-50/70 px-3 py-2 text-xs text-blue-900">
            {m.dragHint}
          </p>
          {query.isLoading ? (
            <p className="py-8 text-center text-sm text-stone-500">{t.common.loading}</p>
          ) : flatVisible.length === 0 ? (
            <p className="mt-3 rounded-lg border border-stone-200 bg-stone-50 p-4 text-center text-sm text-stone-600">
              {a.emptyList}
            </p>
          ) : (
            <div className="mt-2 space-y-0.5">
              {flatVisible.map(({ menu, depth }) => {
                const hasChildren = (menu.children?.length ?? 0) > 0;
                const selected = editingKey === menu.key;
                const hint = dropHint?.key === menu.key ? dropHint.zone : null;
                return (
                  <div
                    key={menu.key}
                    draggable
                    onDragStart={() => setDragKey(menu.key)}
                    onDragEnd={() => {
                      setDragKey(null);
                      setDropHint(null);
                    }}
                    onDragOver={(event) => {
                      event.preventDefault();
                      if (dragKey && dragKey !== menu.key) {
                        setDropHint({ key: menu.key, zone: dropZoneOf(event) });
                      }
                    }}
                    onDrop={(event) => {
                      event.preventDefault();
                      void onDrop(menu, dropZoneOf(event));
                    }}
                    style={{ marginLeft: `${depth * 20}px` }}
                    className={cn(
                      "flex cursor-pointer items-center gap-1.5 rounded-lg px-2 py-2 text-sm transition",
                      selected
                        ? "bg-gradient-to-r from-blue-100 via-sky-50 to-teal-50 ring-1 ring-blue-200"
                        : "hover:bg-emerald-50/70",
                      hint === "nest" && "ring-2 ring-emerald-400",
                      hint === "before" && "shadow-[inset_0_2px_0_0_#059669]",
                      hint === "after" && "shadow-[inset_0_-2px_0_0_#059669]",
                      dragKey === menu.key && "opacity-50",
                    )}
                    onClick={() => setEditingKey(menu.key)}
                  >
                    <span
                      aria-label={m.dragHandle}
                      className="cursor-grab select-none px-0.5 text-stone-400"
                    >
                      ⋮⋮
                    </span>
                    {hasChildren ? (
                      <button
                        type="button"
                        aria-label={`${language === "bn" ? menu.labelBn : menu.labelEn} — ${
                          collapsed[menu.key] ? m.expand : m.collapse
                        }`}
                        aria-expanded={!collapsed[menu.key]}
                        onClick={(event) => {
                          event.stopPropagation();
                          setCollapsed((state) => ({ ...state, [menu.key]: !state[menu.key] }));
                        }}
                        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-emerald-800 transition hover:bg-emerald-100"
                      >
                        <svg
                          aria-hidden="true"
                          viewBox="0 0 24 24"
                          className={cn(
                            "h-3.5 w-3.5 transition-transform motion-reduce:transition-none",
                            !collapsed[menu.key] && "rotate-180",
                          )}
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.4"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="m6 9 6 6 6-6" />
                        </svg>
                      </button>
                    ) : (
                      <span aria-hidden="true" className="w-6 shrink-0" />
                    )}
                    <MenuIcon
                      name={
                        (sidebarIconNames as string[]).includes(menu.icon)
                          ? (menu.icon as DashboardIconName)
                          : "dashboard"
                      }
                      className="h-4.5 w-4.5"
                    />
                    <span className="min-w-0 flex-1 truncate font-semibold text-stone-900">
                      {language === "bn" ? menu.labelBn : menu.labelEn}
                      {!menu.isActive ? (
                        <span className="ml-1.5 text-xs font-medium text-amber-700">
                          ({t.adminList.filterInactive})
                        </span>
                      ) : null}
                    </span>
                    <span className="hidden shrink-0 rounded-md bg-blue-100 px-1.5 py-0.5 text-[11px] font-medium text-blue-900 sm:inline">
                      {menu.icon}
                    </span>
                    {menu.route ? (
                      <span className="hidden shrink-0 text-xs text-stone-500 lg:inline">
                        {menu.route}
                      </span>
                    ) : null}
                    <AdminBadge
                      tone={menu.visibility && menu.visibility !== "all" ? "violet" : "teal"}
                    >
                      {menu.visibility && menu.visibility !== "all"
                        ? roleLabel(menu.visibility)
                        : m.visibilityAll}
                    </AdminBadge>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <MenuForm
          key={editing?.key ?? `new-${targetModule}`}
          initial={editing}
          tree={tree}
          roles={roleOptions.map((roleKey) => ({ key: roleKey, label: roleLabel(roleKey) }))}
          defaultTargetModule={targetModule === "all" ? "admin" : targetModule}
          targetLabel={targetLabel}
          nextOrder={tree.length + 1}
          onDone={async (wasEdit) => {
            if (!wasEdit) setEditingKey(null);
            showSuccess(wasEdit ? a.menuUpdated : a.menuCreated);
            await refresh();
          }}
          onCancelEdit={() => setEditingKey(null)}
          onDelete={
            editing
              ? () =>
                  ask({
                    message: a.confirmDeleteMenu(
                      language === "bn" ? editing.labelBn : editing.labelEn,
                    ),
                    action: () => adminService.deleteSidebarMenu(editing.key),
                    successMessage: a.menuDeleted,
                    onDone: async () => {
                      setEditingKey(null);
                      await refresh();
                    },
                  })
              : undefined
          }
          onError={showError}
        />
      </div>
      {modals}
    </section>
  );
}

function MenuForm({
  initial,
  tree,
  roles,
  defaultTargetModule,
  targetLabel,
  nextOrder,
  onDone,
  onCancelEdit,
  onDelete,
  onError,
}: {
  initial?: SidebarMenu;
  tree: SidebarMenu[];
  roles: { key: string; label: string }[];
  defaultTargetModule: string;
  targetLabel: string;
  nextOrder: number;
  onDone: (wasEdit: boolean) => void | Promise<void>;
  onCancelEdit: () => void;
  onDelete?: () => void;
  onError: (error: unknown) => void;
}) {
  const { t, language } = useLanguage();
  const a = t.adminManage;
  const m = t.menuManager;
  const [labelBn, setLabelBn] = useState(initial?.labelBn ?? "");
  const [labelEn, setLabelEn] = useState(initial?.labelEn ?? "");
  const [key, setKey] = useState(initial?.key ?? "");
  const [keyTouched, setKeyTouched] = useState(Boolean(initial));
  const [icon, setIcon] = useState<string>(initial?.icon ?? "dashboard");
  const [route, setRoute] = useState(initial?.route ?? "");
  const [parentKey, setParentKey] = useState(initial?.parentKey ?? "");
  const [visibility, setVisibility] = useState(initial?.visibility ?? "all");
  const [targetModule, setTargetModule] = useState(
    initial ? moduleOf(initial) : defaultTargetModule,
  );
  const [order, setOrder] = useState(String(initial?.order ?? nextOrder));
  const [isActive, setIsActive] = useState(initial?.isActive ?? true);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const excluded = initial ? new Set([initial.key, ...descendantKeys(initial)]) : new Set<string>();
  const parentOptions = flatten(tree).filter(({ menu }) => !excluded.has(menu.key));

  const submit = async () => {
    const nextErrors: Record<string, string> = {};
    if (!labelBn.trim() && !labelEn.trim()) nextErrors.label = a.validationMenuLabel;
    if (!/^[a-zA-Z][a-zA-Z0-9_-]*$/.test(key)) nextErrors.key = a.validationRoleKey;
    if (route.trim() && !route.trim().startsWith("/")) nextErrors.route = a.validationMenuRoute;
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    setSaving(true);
    try {
      const input = {
        key,
        labelBn: labelBn.trim() || labelEn.trim(),
        labelEn: labelEn.trim() || labelBn.trim(),
        icon,
        route: route.trim(),
        order: Number(order) || nextOrder,
        isActive,
        parentKey: parentKey || null,
        targetModule,
        visibility,
      };
      if (initial) await adminService.updateSidebarMenu(initial.key, input);
      else await adminService.createSidebarMenu(input);
      await onDone(Boolean(initial));
    } catch (error) {
      onError(error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-lg border border-emerald-900/10 bg-white p-3 shadow-sm sm:p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-stone-900 sm:text-base">
          {initial
            ? m.editMenu(language === "bn" ? initial.labelBn : initial.labelEn)
            : m.addNewLinkGroup(targetLabel)}
        </h3>
        {initial && onDelete ? (
          <button
            type="button"
            onClick={onDelete}
            className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-100 sm:text-sm"
          >
            {m.deleteLink}
          </button>
        ) : null}
      </div>

      <div className="mt-3.5 space-y-3.5">
        <div className="grid gap-3 sm:grid-cols-2">
          <FormField id="menu-label-bn" label={`* ${m.displayTitleBn}`} error={errors.label}>
            <Input
              id="menu-label-bn"
              value={labelBn}
              onChange={(e) => setLabelBn(e.target.value)}
              className="py-2"
              {...fieldErrorProps("menu-label-bn", errors.label)}
            />
          </FormField>
          <FormField id="menu-label-en" label={`* ${m.displayTitleEn}`}>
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
          <FormField id="menu-route" label={m.routeUrl} error={errors.route}>
            <Input
              id="menu-route"
              value={route}
              onChange={(e) => setRoute(e.target.value)}
              placeholder={m.routePlaceholder}
              className="py-2"
              {...fieldErrorProps("menu-route", errors.route)}
            />
          </FormField>
          <FormField id="menu-route-select" label={m.routeSelect}>
            <Select
              id="menu-route-select"
              value={sidebarRouteOptions.some((option) => option.route === route) ? route : ""}
              onChange={(e) => setRoute(e.target.value)}
              className="py-2"
            >
              <option value="">{m.groupHeader}</option>
              {sidebarRouteOptions.map((option) => (
                <option key={option.route} value={option.route}>
                  {language === "bn" ? option.labelBn : option.labelEn} ({option.route})
                </option>
              ))}
            </Select>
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
          <FormField id="menu-target" label={m.targetModule}>
            <Select
              id="menu-target"
              value={targetModule}
              onChange={(e) => setTargetModule(e.target.value)}
              className="py-2"
            >
              {TARGET_MODULES.filter((option) => option.value !== "all").map((option) => (
                <option key={option.value} value={option.value}>
                  {m[option.labelKey]}
                </option>
              ))}
            </Select>
          </FormField>
          <FormField id="menu-visibility" label={m.assignedVisibility}>
            <Select
              id="menu-visibility"
              value={visibility}
              onChange={(e) => setVisibility(e.target.value)}
              className="py-2"
            >
              <option value="all">{m.visibilityAll}</option>
              {roles.map((role) => (
                <option key={role.key} value={role.key}>
                  {m.visibilityOnly(role.label)}
                </option>
              ))}
            </Select>
          </FormField>
          <FormField id="menu-parent" label={m.parentGroup}>
            <Select
              id="menu-parent"
              value={parentKey}
              onChange={(e) => setParentKey(e.target.value)}
              className="py-2"
            >
              <option value="">{m.rootLevel}</option>
              {parentOptions.map(({ menu, depth }) => (
                <option key={menu.key} value={menu.key}>
                  {"— ".repeat(depth)}
                  {language === "bn" ? menu.labelBn : menu.labelEn}
                </option>
              ))}
            </Select>
          </FormField>
          <FormField id="menu-order" label={m.sortOrder}>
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
          <div className="flex items-end pb-1">
            <button
              type="button"
              role="switch"
              aria-checked={isActive}
              aria-label={m.visibleInSidebar}
              onClick={() => setIsActive((value) => !value)}
              className="flex items-center gap-2.5 text-sm font-medium text-stone-800"
            >
              <span
                aria-hidden="true"
                className={cn(
                  "relative h-6 w-11 shrink-0 rounded-full transition motion-reduce:transition-none",
                  isActive ? "bg-gradient-to-r from-emerald-600 to-teal-500" : "bg-stone-300",
                )}
              >
                <span
                  className={cn(
                    "absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all motion-reduce:transition-none",
                    isActive ? "left-[22px]" : "left-0.5",
                  )}
                />
              </span>
              {m.visibleInSidebar}
            </button>
          </div>
        </div>

        <fieldset className="rounded-lg border border-emerald-900/10 bg-gradient-to-br from-emerald-50/50 to-amber-50/40 p-3">
          <legend className="px-1 text-sm font-semibold text-stone-800">{m.iconName}</legend>
          <div className="mt-1 grid grid-cols-4 gap-1.5 sm:grid-cols-6">
            {sidebarIconNames.map((iconName) => (
              <button
                key={iconName}
                type="button"
                aria-pressed={icon === iconName}
                title={iconName}
                onClick={() => setIcon(iconName)}
                className={cn(
                  "flex flex-col items-center gap-1 rounded-lg border bg-white px-1.5 py-2 text-[11px] font-medium transition",
                  icon === iconName
                    ? "border-emerald-500 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-200"
                    : "border-stone-200 text-stone-600 hover:border-emerald-300",
                )}
              >
                <MenuIcon name={iconName} />
                {iconName}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:flex-wrap sm:justify-end">
          {initial ? (
            <button
              type="button"
              onClick={onCancelEdit}
              className="min-h-11 w-full whitespace-normal rounded-lg border border-stone-300 bg-white px-4 py-2 text-center text-sm font-semibold leading-snug text-stone-800 transition hover:bg-stone-50 sm:min-h-10 sm:w-auto"
            >
              {m.cancelEdit}
            </button>
          ) : null}
          <button
            type="button"
            disabled={saving}
            onClick={() => void submit()}
            className={`${adminGreenButtonClass} w-full sm:w-auto`}
          >
            {saving ? t.common.loading : initial ? m.updateMenuItem : m.saveMenuItem}
          </button>
        </div>
      </div>
    </div>
  );
}
