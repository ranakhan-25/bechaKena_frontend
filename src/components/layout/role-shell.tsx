"use client";

import Link from "next/link";
import type { ReactNode } from "react";

import { AuthGuard } from "@/components/auth/auth-guard";
import { ProfileMenu } from "@/components/auth/profile-menu";
import { LanguageToggle } from "@/components/i18n/language-toggle";
import type { DashboardKind } from "@/components/layout/dashboard-home";
import { useAuth } from "@/lib/auth/auth-context";
import { ROLES, type Role } from "@/lib/constants/roles";
import { routes } from "@/lib/constants/routes";
import { useLanguage } from "@/lib/i18n/language-context";

export function RoleShell({ kind, children }: { kind: DashboardKind; children: ReactNode }) {
  const { t } = useLanguage();
  const { user } = useAuth();
  const roleForKind: Record<DashboardKind, Role> = {
    customer: ROLES.CUSTOMER,
    businessOwner: ROLES.SHOPKEEPER,
    admin: ROLES.ADMIN,
  };
  const title = {
    customer: t.dashboards.customerTitle,
    businessOwner: t.dashboards.businessOwnerTitle,
    admin: t.dashboards.adminTitle,
  }[kind];

  return (
    <div className="min-h-screen">
      <header className="border-b border-stone-200 bg-white">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-3 px-4 py-3">
          <Link href={routes.home} className="text-lg font-bold text-emerald-800">
            {t.common.brand}
          </Link>
          <div className="flex items-center gap-3">
            <span className="hidden text-sm font-medium text-stone-600 sm:block">{title}</span>
            <LanguageToggle />
            {user ? <ProfileMenu user={user} /> : null}
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-7xl px-4 py-8">
        <AuthGuard allowedRoles={[roleForKind[kind]]}>{children}</AuthGuard>
      </main>
    </div>
  );
}
