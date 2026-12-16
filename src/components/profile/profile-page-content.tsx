"use client";

import Image from "next/image";
import Link from "next/link";

import { useAdminConfirm } from "@/components/admin/admin-shared";
import { AuthGuard } from "@/components/auth/auth-guard";
import { landingContainerClass } from "@/components/landing/landing-section";
import { buttonClassName } from "@/components/ui/button";
import { createService } from "@/lib/api/project-api";
import { useAuth } from "@/lib/auth/auth-context";
import { businessCategoryLabel } from "@/lib/config/business-categories";
import { homeRouteForRole, settingsRouteForRole } from "@/lib/auth/session";
import { useLanguage } from "@/lib/i18n/language-context";
import { cn } from "@/lib/utils/cn";

/**
 * Profile page (navbar profile dropdown → প্রোফাইল, user rule
 * 2026-12-13): the logged-in user's REAL profile info from the
 * session (local check mode now; backend GET /auth/me later — same
 * SessionUser shape). No fake data: fields the session does not have
 * are simply not shown. Auth-guarded: logged-out → /login.
 */
export function ProfilePageContent() {
  return (
    <AuthGuard>
      <ProfileDetails />
    </AuthGuard>
  );
}

function ProfileDetails() {
  const { user, refresh } = useAuth();
  const { language, t } = useLanguage();
  const { ask, modals } = useAdminConfirm();
  if (!user) return null;

  const rows = [
    { label: t.dashboards.nameLabel, value: user.name },
    ...(user.email ? [{ label: t.dashboards.emailLabel, value: user.email }] : []),
    ...(user.phone ? [{ label: t.dashboards.phoneLabel, value: user.phone }] : []),
    { label: t.dashboards.roleLabel, value: t.profilePage.roles[user.role] },
  ];

  // Business info given at registration (ব্যবসায়ী only) — real session
  // data, shown only when the account actually has it.
  const business = user.business;
  const businessRows = business
    ? [
        { label: t.profilePage.businessName, value: business.name },
        {
          label: t.profilePage.businessCategory,
          value: businessCategoryLabel(business.category, language),
        },
        { label: t.profilePage.ownerName, value: business.ownerName },
        { label: t.profilePage.businessPhone, value: business.phone },
        { label: t.profilePage.businessLocation, value: business.location },
        ...(business.status
          ? [{
              label: t.profilePage.businessStatus,
              value:
                business.status === "approved"
                  ? t.profilePage.businessApproved
                  : business.status === "rejected"
                    ? t.profilePage.businessRejected
                    : business.status === "suspended"
                      ? t.profilePage.businessSuspended
                      : t.profilePage.businessPending,
            }]
          : []),
        ...(business.videoName && !business.videoUrl
          ? [{ label: t.profilePage.businessVideo, value: business.videoName }]
          : []),
      ]
    : [];

  return (
    <main className="bg-stone-50">
      <div className={cn(landingContainerClass, "py-5 sm:py-8")}>
        <div className="mx-auto max-w-2xl">
          <h1 className="bk-title pb-1 text-2xl font-extrabold leading-[1.25] sm:text-4xl">
            {t.common.profile}
          </h1>
          <p className="mt-1.5 text-[15px] leading-[1.55] text-stone-600 sm:mt-2 sm:text-lg">
            {t.profilePage.description}
          </p>

          <div className="mt-4 overflow-hidden rounded-lg border border-emerald-900/10 bg-white shadow-sm sm:mt-5">
            {/* Gradient identity header, matching the navbar dropdown. */}
            <div className="flex items-center gap-3 bg-gradient-to-r from-emerald-700 via-teal-600 to-amber-500 px-4 py-4 sm:gap-4 sm:px-6 sm:py-5">
              {user.imageUrl ? (
                <Image
                  src={user.imageUrl}
                  alt=""
                  width={64}
                  height={64}
                  unoptimized
                  className="h-14 w-14 shrink-0 rounded-full object-cover ring-2 ring-white/70 sm:h-16 sm:w-16"
                />
              ) : (
                <span
                  aria-hidden="true"
                  className="bk-arch flex h-14 w-14 shrink-0 items-center justify-center bg-white/20 text-xl font-bold text-white ring-2 ring-white/40 sm:h-16 sm:w-16 sm:text-2xl"
                >
                  {user.name.trim().charAt(0) || t.common.brandShort}
                </span>
              )}
              <span className="min-w-0 leading-tight">
                <span className="block truncate text-lg font-bold text-white sm:text-xl">
                  {user.name}
                </span>
                <span className="block text-sm font-medium text-white/85">
                  {t.profilePage.roles[user.role]}
                </span>
              </span>
            </div>

            <dl className="divide-y divide-stone-100">
              {rows.map((row) => (
                <div
                  key={row.label}
                  className="flex items-center justify-between gap-4 px-4 py-3 sm:px-6"
                >
                  <dt className="text-sm font-medium text-stone-500">{row.label}</dt>
                  <dd className="min-w-0 truncate text-sm font-semibold text-stone-800 sm:text-base">
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>

            {business ? (
              <div className="border-t border-stone-100">
                <h2 className="px-4 pt-4 text-sm font-bold text-stone-900 sm:px-6 sm:text-base">
                  {t.profilePage.businessTitle}
                </h2>
                {business.imageUrl ? (
                  <Image
                    src={business.imageUrl}
                    alt={business.name}
                    width={640}
                    height={360}
                    unoptimized
                    className="mt-3 h-40 w-full object-cover sm:h-48"
                  />
                ) : null}
                {business.videoUrl ? (
                  <video
                    src={business.videoUrl}
                    controls
                    playsInline
                    preload="metadata"
                    className="mt-3 aspect-video w-full bg-stone-900 object-contain"
                  />
                ) : null}
                <dl className="divide-y divide-stone-100">
                  {businessRows.map((row) => (
                    <div
                      key={row.label}
                      className="flex items-center justify-between gap-4 px-4 py-3 sm:px-6"
                    >
                      <dt className="text-sm font-medium text-stone-500">{row.label}</dt>
                      <dd className="min-w-0 truncate text-sm font-semibold text-stone-800 sm:text-base">
                        {row.value}
                      </dd>
                    </div>
                  ))}
                </dl>
                {business.id && (business.status === "rejected" || business.status === "pending") ? (
                  <div className="px-4 pb-4 sm:px-6">
                    <button
                      type="button"
                      className={buttonClassName("primary", "px-4 py-2 text-sm font-semibold")}
                      onClick={() =>
                        ask({
                          message: t.profilePage.resubmitBusiness,
                          action: () =>
                            createService.resubmitBusiness(business.id!, {
                              name: business.name,
                              category: business.category,
                              ownerName: business.ownerName,
                              phone: business.phone,
                              location: business.location,
                            }),
                          successMessage: t.profilePage.resubmitted,
                          onDone: refresh,
                        })
                      }
                    >
                      {t.profilePage.resubmitBusiness}
                    </button>
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>

          <div className="mt-4 flex flex-wrap gap-2 sm:mt-5">
            <Link
              href={homeRouteForRole(user.role)}
              className={buttonClassName("primary", "px-5 py-2.5 font-semibold")}
            >
              {t.common.dashboard}
            </Link>
            {user.role === "ADMIN" ? (
              <Link
                href={settingsRouteForRole(user.role)}
                className={buttonClassName("secondary", "px-5 py-2.5 font-semibold")}
              >
                {t.dashboards.menu.adminSettings}
              </Link>
            ) : null}
          </div>
        </div>
      </div>
      {modals}
    </main>
  );
}
