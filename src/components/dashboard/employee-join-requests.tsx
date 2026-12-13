"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";

import { employeeJoinService } from "@/lib/api/employee-join";
import { routes } from "@/lib/constants/routes";
import { useLanguage } from "@/lib/i18n/language-context";
import { useToast } from "@/lib/toast/toast-context";
import type { EmployeeJoinRequest } from "@/types/employee-join";

/**
 * Owner (ব্যবসায়ী) employee join requests (user rule, 2026-12-13):
 * a কর্মচারী who verified the business-contact OTP shows here as a
 * pending request; only after the owner approves can they join/log
 * in. Rejected requests stay visible, marked rejected. Requests are
 * scoped to the logged-in owner's business only (local check mode:
 * matched by business email/phone in this browser; backend: seller
 * UUID). Used full-size in the কর্মচারী section and as a compact
 * notice on the owner dashboard home.
 */
export function useEmployeeJoinRequests(enabled: boolean) {
  return useQuery({
    queryKey: ["employee-join-requests"],
    queryFn: employeeJoinService.list,
    enabled,
    retry: false,
    staleTime: 15_000,
  });
}

function formatTime(value: string, language: "bn" | "en"): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString(language === "bn" ? "bn-BD" : "en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function RequestCard({ request }: { request: EmployeeJoinRequest }) {
  const { t, language } = useLanguage();
  const toast = useToast();
  const r = t.dashboards.employeeRequests;
  const queryClient = useQueryClient();
  const decide = useMutation({
    mutationFn: (decision: "approved" | "rejected") =>
      decision === "approved"
        ? employeeJoinService.approve(request.id)
        : employeeJoinService.reject(request.id),
    onSuccess: async (updated) => {
      toast.success(
        updated.status === "approved"
          ? r.approvedToast(request.employeeName)
          : r.rejectedToast(request.employeeName),
      );
      await queryClient.invalidateQueries({ queryKey: ["employee-join-requests"] });
      await queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
    onError: () => toast.error(r.decisionFailed),
  });

  const statusBadge =
    request.status === "pending"
      ? "bg-amber-100 text-amber-900"
      : request.status === "approved"
        ? "bg-emerald-100 text-emerald-900"
        : "bg-rose-100 text-rose-900";
  const statusLabel =
    request.status === "pending"
      ? r.statusPending
      : request.status === "approved"
        ? r.statusApproved
        : r.statusRejected;

  return (
    <article className="rounded-lg border border-emerald-900/10 bg-white p-3 shadow-sm sm:p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="truncate text-sm font-bold text-stone-900 sm:text-base">
            {request.employeeName}
          </h3>
          <p className="mt-0.5 break-all text-xs text-stone-600 sm:text-sm">
            {request.employeePhone}
            {request.employeeEmail ? ` · ${request.employeeEmail}` : ""}
          </p>
        </div>
        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusBadge}`}>
          {statusLabel}
        </span>
      </div>
      <dl className="mt-2 space-y-1 text-xs text-stone-600 sm:text-sm">
        {request.businessEmail ? (
          <div>
            <dt className="inline font-medium text-stone-800">{r.usedBusinessEmail}: </dt>
            <dd className="inline break-all">{request.businessEmail}</dd>
          </div>
        ) : null}
        {request.businessPhone ? (
          <div>
            <dt className="inline font-medium text-stone-800">{r.usedBusinessPhone}: </dt>
            <dd className="inline">{request.businessPhone}</dd>
          </div>
        ) : null}
        <div>
          <dt className="inline font-medium text-stone-800">{r.requestedAt}: </dt>
          <dd className="inline">{formatTime(request.requestedAt, language)}</dd>
        </div>
        {request.decidedAt ? (
          <div>
            <dt className="inline font-medium text-stone-800">{r.decidedAt}: </dt>
            <dd className="inline">{formatTime(request.decidedAt, language)}</dd>
          </div>
        ) : null}
      </dl>
      {request.status === "pending" ? (
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            disabled={decide.isPending}
            onClick={() => decide.mutate("approved")}
            className="rounded-lg bg-gradient-to-r from-emerald-700 to-teal-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:opacity-95 disabled:opacity-60"
          >
            {r.approve}
          </button>
          <button
            type="button"
            disabled={decide.isPending}
            onClick={() => decide.mutate("rejected")}
            className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-800 transition hover:bg-rose-100 disabled:opacity-60"
          >
            {r.reject}
          </button>
        </div>
      ) : null}
    </article>
  );
}

export function EmployeeJoinRequests() {
  const { t, formatNumber } = useLanguage();
  const r = t.dashboards.employeeRequests;
  const { data } = useEmployeeJoinRequests(true);
  const items = data?.items ?? [];
  const pending = items.filter((item) => item.status === "pending");
  const approved = items.filter((item) => item.status === "approved");
  const rejected = items.filter((item) => item.status === "rejected");

  return (
    <div className="space-y-4">
      <section className="rounded-lg border border-amber-200 bg-amber-50/70 p-3 sm:p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span
            aria-hidden="true"
            className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-amber-500 to-orange-600 text-white"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M19 8v6M22 11h-6" />
            </svg>
          </span>
          <h2 className="text-base font-bold text-stone-900 sm:text-lg">{r.title}</h2>
          {pending.length > 0 ? (
            <span className="rounded-full bg-amber-500 px-2.5 py-1 text-xs font-bold text-white">
              {r.pendingBadge(formatNumber(pending.length))}
            </span>
          ) : null}
        </div>
        <p className="mt-1.5 text-xs text-stone-600 sm:text-sm">{r.pendingDescription}</p>
        <div className="mt-3 space-y-2.5">
          {pending.length === 0 ? (
            <p className="rounded-lg border border-dashed border-amber-300 bg-white/70 px-3 py-4 text-center text-sm text-stone-600">
              {r.emptyPending}
            </p>
          ) : (
            pending.map((request) => <RequestCard key={request.id} request={request} />)
          )}
        </div>
      </section>

      <section>
        <h2 className="text-base font-bold text-stone-900 sm:text-lg">{r.approvedTitle}</h2>
        <div className="mt-2.5 space-y-2.5">
          {approved.length === 0 ? (
            <p className="rounded-lg border border-dashed border-emerald-200 bg-emerald-50/50 px-3 py-4 text-center text-sm text-stone-600">
              {r.emptyApproved}
            </p>
          ) : (
            approved.map((request) => <RequestCard key={request.id} request={request} />)
          )}
        </div>
      </section>

      {rejected.length > 0 ? (
        <section>
          <h2 className="text-base font-bold text-stone-900 sm:text-lg">{r.rejectedTitle}</h2>
          <div className="mt-2.5 space-y-2.5">
            {rejected.map((request) => (
              <RequestCard key={request.id} request={request} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}

/** Compact dashboard-home notice, shown only while requests wait. */
export function EmployeeJoinRequestsNotice() {
  const { t, formatNumber } = useLanguage();
  const r = t.dashboards.employeeRequests;
  const { data } = useEmployeeJoinRequests(true);
  const pending = (data?.items ?? []).filter((item) => item.status === "pending");
  if (pending.length === 0) return null;
  return (
    <Link
      href={routes.dashboardSection("employees")}
      className="flex items-center gap-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-3 shadow-sm transition hover:bg-amber-100/70 sm:px-4"
    >
      <span
        aria-hidden="true"
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-amber-500 to-orange-600 text-white"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
          <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
        </svg>
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-bold text-stone-900">{r.notificationTitle}</span>
        <span className="block truncate text-xs text-stone-600 sm:text-sm">
          {r.notificationMessage(pending[0].employeeName)}
        </span>
      </span>
      <span className="shrink-0 rounded-full bg-amber-500 px-2.5 py-1 text-xs font-bold text-white">
        {r.pendingBadge(formatNumber(pending.length))}
      </span>
    </Link>
  );
}
