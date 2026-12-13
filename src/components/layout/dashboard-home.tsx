"use client";

import Image from "next/image";

import { Card } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { useAuth } from "@/lib/auth/auth-context";
import { ROLES } from "@/lib/constants/roles";
import { useLanguage } from "@/lib/i18n/language-context";

export type DashboardKind = "customer" | "businessOwner" | "admin";

/**
 * Bilingual dashboard home for each role shell. Shows the logged-in
 * user's real account info (from the session) and an honest empty
 * state for features not built yet — never demo/dummy stats.
 */
export function DashboardHome({ kind }: { kind: DashboardKind }) {
  const { t } = useLanguage();
  const { user } = useAuth();
  const copy = {
    customer: {
      title: t.dashboards.customerTitle,
      description: t.dashboards.customerDescription,
    },
    businessOwner: {
      title: t.dashboards.businessOwnerTitle,
      description: t.dashboards.businessOwnerDescription,
    },
    admin: {
      title: t.dashboards.adminTitle,
      description: t.dashboards.adminDescription,
    },
  }[kind];

  const roleLabel = user
    ? user.role === ROLES.SHOPKEEPER
      ? t.authForm.businessOwner
      : user.role === ROLES.ADMIN
        ? t.dashboards.adminTitle
        : t.authForm.customer
    : "";

  return (
    <div>
      <PageHeader
        title={user ? t.dashboards.welcome(user.name) : copy.title}
        description={copy.description}
      />
      {user ? (
        <Card className="max-w-xl rounded-2xl border-emerald-900/10 p-5">
          <div className="flex items-center gap-4">
            {user.imageUrl ? (
              <Image
                src={user.imageUrl}
                alt=""
                width={56}
                height={56}
                unoptimized
                className="h-14 w-14 shrink-0 rounded-full object-cover ring-2 ring-emerald-100"
              />
            ) : (
              <span
                aria-hidden="true"
                className="bk-arch flex h-14 w-14 shrink-0 items-center justify-center bg-gradient-to-br from-emerald-700 via-teal-600 to-amber-500 text-xl font-bold text-white"
              >
                {user.name.trim().charAt(0) || t.common.brandShort}
              </span>
            )}
            <div className="min-w-0">
              <p className="truncate text-lg font-bold text-stone-900">{user.name}</p>
              <p className="text-sm font-medium text-emerald-700">{roleLabel}</p>
            </div>
          </div>
          <dl className="mt-5 space-y-2.5 text-sm">
            <div className="flex flex-wrap gap-x-3">
              <dt className="w-28 shrink-0 font-semibold text-stone-500">
                {t.dashboards.nameLabel}
              </dt>
              <dd className="text-stone-800">{user.name}</dd>
            </div>
            {user.email ? (
              <div className="flex flex-wrap gap-x-3">
                <dt className="w-28 shrink-0 font-semibold text-stone-500">
                  {t.dashboards.emailLabel}
                </dt>
                <dd className="break-all text-stone-800">{user.email}</dd>
              </div>
            ) : null}
            <div className="flex flex-wrap gap-x-3">
              <dt className="w-28 shrink-0 font-semibold text-stone-500">
                {t.dashboards.phoneLabel}
              </dt>
              <dd className="text-stone-800">{user.phone}</dd>
            </div>
            <div className="flex flex-wrap gap-x-3">
              <dt className="w-28 shrink-0 font-semibold text-stone-500">
                {t.dashboards.roleLabel}
              </dt>
              <dd className="text-stone-800">{roleLabel}</dd>
            </div>
          </dl>
        </Card>
      ) : null}
      <div className="mt-6 max-w-xl rounded-2xl border-2 border-dashed border-emerald-200 bg-emerald-50/50 px-6 py-10 text-center">
        <p className="text-lg font-semibold text-stone-800">{t.dashboards.emptyTitle}</p>
        <p className="mt-2 text-sm leading-relaxed text-stone-500">
          {t.dashboards.emptyDescription}
        </p>
      </div>
    </div>
  );
}
