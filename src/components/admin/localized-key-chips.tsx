"use client";

import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";

import { adminService } from "@/lib/api/project-api";
import { permissionLabel } from "@/lib/config/permissions";
import { seedSidebarMenus } from "@/lib/config/sidebar-menus";
import { useLanguage } from "@/lib/i18n/language-context";
import type { SidebarMenu } from "@/types/admin";

/**
 * Localized permission / sidebar-menu names (user feedback,
 * 2026-12-14): details views must show the Bangla name in Bangla
 * mode and the English name in English mode — never the raw
 * internal key as the visible text. Stored bn/en names from the
 * API win (dynamic/custom permissions and menus included); the
 * built-in permission catalogue / seed menus are only a fallback
 * while the API list loads or for keys the API no longer returns.
 * The key stays available as the chip title for admin reference;
 * tick/save values remain keys everywhere.
 */

function flattenMenus(items: SidebarMenu[]): SidebarMenu[] {
  return items.flatMap((item) => [item, ...flattenMenus(item.children ?? [])]);
}

export function LocalizedKeyChips({
  kind,
  keys,
  emptyLabel,
}: {
  kind: "permissions" | "menus";
  keys: string[];
  emptyLabel?: string;
}) {
  const { language, t } = useLanguage();

  const permissionsQuery = useQuery({
    queryKey: ["admin-permissions"],
    queryFn: adminService.listPermissions,
    enabled: kind === "permissions" && keys.length > 0,
    retry: false,
    staleTime: 30_000,
  });
  const menusQuery = useQuery({
    queryKey: ["admin-sidebar-menus"],
    queryFn: adminService.listSidebarMenus,
    enabled: kind === "menus" && keys.length > 0,
    retry: false,
    staleTime: 30_000,
  });

  const labels = useMemo(() => {
    const byKey = new Map<string, string>();
    if (kind === "permissions") {
      for (const permission of permissionsQuery.data?.items ?? []) {
        byKey.set(permission.key, language === "bn" ? permission.nameBn : permission.nameEn);
      }
      return keys.map((key) => ({ key, label: byKey.get(key) || permissionLabel(key, language) }));
    }
    for (const menu of flattenMenus(menusQuery.data?.items ?? [])) {
      byKey.set(menu.key, language === "bn" ? menu.labelBn : menu.labelEn);
    }
    for (const menu of seedSidebarMenus) {
      if (!byKey.has(menu.key)) {
        byKey.set(menu.key, language === "bn" ? menu.labelBn : menu.labelEn);
      }
    }
    const dictionaryMenus = t.dashboards.menu as Record<string, string | undefined>;
    return keys.map((key) => ({ key, label: byKey.get(key) || dictionaryMenus[key] || key }));
  }, [kind, keys, language, menusQuery.data, permissionsQuery.data, t]);

  if (!keys.length) {
    return emptyLabel ? <span>{emptyLabel}</span> : null;
  }

  return (
    <span className="mt-1 flex flex-wrap gap-1.5">
      {labels.map(({ key, label }) => (
        <span
          key={key}
          title={key}
          className={
            kind === "permissions"
              ? "rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-900 sm:text-xs"
              : "rounded-full border border-blue-200 bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-900 sm:text-xs"
          }
        >
          {label}
        </span>
      ))}
    </span>
  );
}
