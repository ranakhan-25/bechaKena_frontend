"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import Image from "next/image";
import Link from "next/link";

import {
  AdminListState,
  StatusBadge,
  adminCardClass,
  adminDangerActionClass,
  adminPrimaryActionClass,
  formatAdminTime,
  useAdminConfirm,
} from "@/components/admin/admin-shared";
import { marketRequestsService } from "@/lib/api/project-api";
import { routes } from "@/lib/constants/routes";
import { useLanguage } from "@/lib/i18n/language-context";
import type { MarketRequest } from "@/types/create";

/**
 * Admin market creation requests (user rule, 2026-12-14): a
 * ব্যবসায়ী sends a request, admin approves — the market is created
 * only after approval and only then appears in /markets. Follows
 * the employee owner-approval pattern: pending first with
 * অনুমোদন/প্রত্যাখ্যান, approved list, rejected marked not deleted.
 * Decisions report through the big centre modal. Admin-only,
 * enforced server-side (src/types/create.ts).
 */
export function useMarketRequests(enabled: boolean) {
  return useQuery({
    queryKey: ["market-requests"],
    queryFn: marketRequestsService.list,
    enabled,
    retry: false,
    staleTime: 15_000,
  });
}

function RequestCard({
  request,
  onDecide,
}: {
  request: MarketRequest;
  onDecide: (request: MarketRequest, decision: "approved" | "rejected") => void;
}) {
  const { t, language } = useLanguage();
  const r = t.createForms.marketRequests;
  const statusLabel =
    request.status === "pending"
      ? r.statusPending
      : request.status === "approved"
        ? r.statusApproved
        : r.statusRejected;

  return (
    <article className={adminCardClass}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex min-w-0 items-start gap-3">
          {request.imageUrl ? (
            <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg">
              <Image
                src={request.imageUrl}
                alt={request.name}
                fill
                sizes="48px"
                className="object-cover"
              />
            </span>
          ) : null}
          <div className="min-w-0">
            <h3 className="truncate text-sm font-bold text-stone-900 sm:text-base">
              {request.name}
            </h3>
            <p className="mt-0.5 text-xs text-stone-600 sm:text-sm">
              {r.location}: {request.location}
            </p>
          </div>
        </div>
        <StatusBadge status={request.status} label={statusLabel} />
      </div>
      {request.description ? (
        <p className="mt-2 text-xs leading-relaxed text-stone-600 sm:text-sm">
          {request.description}
        </p>
      ) : null}
      <dl className="mt-2 space-y-1 text-xs text-stone-600 sm:text-sm">
        <div>
          <dt className="inline font-medium text-stone-800">{r.requester}: </dt>
          <dd className="inline">{request.requesterName}</dd>
          {request.businessName ? (
            <>
              {" · "}
              <dt className="inline font-medium text-stone-800">{r.business}: </dt>
              <dd className="inline">{request.businessName}</dd>
            </>
          ) : null}
        </div>
        <div>
          <dt className="inline font-medium text-stone-800">{r.contactPhone}: </dt>
          <dd className="inline">{request.contactPhone}</dd>
        </div>
        <div>
          <dt className="inline font-medium text-stone-800">{r.requestedAt}: </dt>
          <dd className="inline">{formatAdminTime(request.requestedAt, language)}</dd>
        </div>
        {request.decidedAt ? (
          <div>
            <dt className="inline font-medium text-stone-800">{r.decidedAt}: </dt>
            <dd className="inline">{formatAdminTime(request.decidedAt, language)}</dd>
          </div>
        ) : null}
      </dl>
      {request.status === "pending" ? (
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            className={adminPrimaryActionClass}
            onClick={() => onDecide(request, "approved")}
          >
            {r.approve}
          </button>
          <button
            type="button"
            className={adminDangerActionClass}
            onClick={() => onDecide(request, "rejected")}
          >
            {r.reject}
          </button>
        </div>
      ) : null}
    </article>
  );
}

export function MarketRequests() {
  const { t, formatNumber } = useLanguage();
  const r = t.createForms.marketRequests;
  const queryClient = useQueryClient();
  const { ask, modals } = useAdminConfirm();
  const query = useMarketRequests(true);
  const items = query.data?.items ?? [];
  const pending = items.filter((item) => item.status === "pending");
  const approved = items.filter((item) => item.status === "approved");
  const rejected = items.filter((item) => item.status === "rejected");

  const decide = (request: MarketRequest, decision: "approved" | "rejected") =>
    ask({
      message:
        decision === "approved" ? r.approvedToast(request.name) : r.rejectedToast(request.name),
      action: () =>
        decision === "approved"
          ? marketRequestsService.approve(request.id)
          : marketRequestsService.reject(request.id),
      successMessage:
        decision === "approved" ? r.approvedToast(request.name) : r.rejectedToast(request.name),
      onDone: async () => {
        await queryClient.invalidateQueries({ queryKey: ["market-requests"] });
        await queryClient.invalidateQueries({ queryKey: ["notifications"] });
      },
    });

  return (
    <div className="space-y-5">
      <section>
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-base font-bold text-stone-900 sm:text-lg">{r.title}</h2>
          {pending.length > 0 ? (
            <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-900">
              {r.pendingBadge(formatNumber(pending.length))}
            </span>
          ) : null}
        </div>
        <p className="mt-1 text-xs leading-relaxed text-stone-600 sm:text-sm">
          {r.pendingDescription}
        </p>
        <div className="mt-3">
          <AdminListState
            isLoading={query.isLoading}
            isError={query.isError}
            error={query.error}
            isEmpty={pending.length === 0}
            emptyLabel={r.emptyPending}
          >
            <div className="grid gap-3 lg:grid-cols-2">
              {pending.map((request) => (
                <RequestCard key={request.id} request={request} onDecide={decide} />
              ))}
            </div>
          </AdminListState>
        </div>
      </section>

      {!query.isError && approved.length > 0 ? (
        <section>
          <h2 className="text-base font-bold text-stone-900 sm:text-lg">{r.approvedTitle}</h2>
          <div className="mt-3 grid gap-3 lg:grid-cols-2">
            {approved.map((request) => (
              <RequestCard key={request.id} request={request} onDecide={decide} />
            ))}
          </div>
        </section>
      ) : null}

      {!query.isError && rejected.length > 0 ? (
        <section>
          <h2 className="text-base font-bold text-stone-900 sm:text-lg">{r.rejectedTitle}</h2>
          <div className="mt-3 grid gap-3 lg:grid-cols-2">
            {rejected.map((request) => (
              <RequestCard key={request.id} request={request} onDecide={decide} />
            ))}
          </div>
        </section>
      ) : null}
      {modals}
    </div>
  );
}

/**
 * Compact notice on the admin dashboard home when market requests
 * are waiting (same pattern as the owner employee-request notice).
 * Renders nothing when there are none or the backend is not live.
 */
export function MarketRequestsNotice() {
  const { t, formatNumber } = useLanguage();
  const r = t.createForms.marketRequests;
  const query = useMarketRequests(true);
  const pendingCount = (query.data?.items ?? []).filter((item) => item.status === "pending").length;
  if (pendingCount === 0) return null;
  return (
    <Link
      href={routes.dashboardSection("markets")}
      className="block rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm font-semibold text-amber-900 shadow-sm transition hover:bg-amber-100 sm:p-4"
    >
      {r.title} — {r.pendingBadge(formatNumber(pendingCount))}
    </Link>
  );
}
