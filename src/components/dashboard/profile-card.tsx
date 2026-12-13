"use client";

import Image from "next/image";

import { Card } from "@/components/ui/card";
import type { SessionUser } from "@/lib/auth/session";
import { ROLES } from "@/lib/constants/roles";
import { useLanguage } from "@/lib/i18n/language-context";

/** Real logged-in account info from the session — never demo data. */
export function ProfileCard({ user }: { user: SessionUser }) {
  const { t, formatNumber } = useLanguage();
  const roleLabel =
    user.role === ROLES.SHOPKEEPER
      ? t.authForm.businessOwner
      : user.role === ROLES.ADMIN
        ? t.dashboards.adminTitle
        : t.authForm.customer;

  // Real value from the actual account fields the user has filled in.
  const fields = [user.name, user.email, user.phone, user.imageUrl];
  const completeness = Math.round((fields.filter(Boolean).length / fields.length) * 100);

  return (
    <Card className="rounded-2xl border-emerald-900/10 p-5">
      <h2 className="text-base font-bold text-stone-900">{t.dashboards.accountInfo}</h2>
      <div className="mt-4 flex items-center gap-4">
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
          <dt className="w-28 shrink-0 font-semibold text-stone-500">{t.dashboards.nameLabel}</dt>
          <dd className="text-stone-800">{user.name}</dd>
        </div>
        {user.email ? (
          <div className="flex flex-wrap gap-x-3">
            <dt className="w-28 shrink-0 font-semibold text-stone-500">{t.dashboards.emailLabel}</dt>
            <dd className="break-all text-stone-800">{user.email}</dd>
          </div>
        ) : null}
        <div className="flex flex-wrap gap-x-3">
          <dt className="w-28 shrink-0 font-semibold text-stone-500">{t.dashboards.phoneLabel}</dt>
          <dd className="text-stone-800">{user.phone}</dd>
        </div>
        <div className="flex flex-wrap gap-x-3">
          <dt className="w-28 shrink-0 font-semibold text-stone-500">{t.dashboards.roleLabel}</dt>
          <dd className="text-stone-800">{roleLabel}</dd>
        </div>
      </dl>
      <div className="mt-5">
        <div className="flex items-center justify-between text-xs font-semibold text-stone-500">
          <span>{t.dashboards.profileCompleteness}</span>
          <span className="text-emerald-700">{formatNumber(completeness)}%</span>
        </div>
        <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-emerald-100">
          <div
            className="h-full rounded-full bg-gradient-to-r from-emerald-700 via-teal-500 to-amber-500"
            style={{ width: `${completeness}%` }}
          />
        </div>
      </div>
    </Card>
  );
}
