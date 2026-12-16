"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useMemo, useState } from "react";

import {
  ActionMenu,
  AdminListState,
  AdminPagination,
  AdminRow,
  AdminTable,
  StatusBadge,
  adminMenuDangerItemClass,
  adminMenuItemClass,
  useAdminPagination,
} from "@/components/admin/admin-shared";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { authApi } from "@/lib/api/auth-api";
import { routes } from "@/lib/constants/routes";
import { useLanguage } from "@/lib/i18n/language-context";
import { useToast } from "@/lib/toast/toast-context";
import type { EmployeeJoinRequest } from "@/types/employee-join";

/**
 * Owner (ব্যবসায়ী) employee join requests (user rule,
 * 2026-12-13): a কর্মচারী who verified the business-contact OTP
 * shows here as a pending request; only after the owner approves
 * can they join/log in. Rejected requests stay visible, marked
 * rejected. One list with search + status filter, desktop rows /
 * mobile compact cards, static pagination, approve/reject inside
 * the three-dot menu. Scoped to the logged-in owner's business
 * only. Real data only, honest empty state.
 */
export function useEmployeeJoinRequests(enabled: boolean) {
  return useQuery({
    queryKey: ["employee-join-requests"],
    queryFn: authApi.joinRequests.list,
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

const GRID = "md:grid-cols-[minmax(0,2fr)_minmax(0,1.4fr)_minmax(0,1fr)_auto_auto]";

export function EmployeeJoinRequests() {
  const { t, language, formatNumber } = useLanguage();
  const r = t.dashboards.employeeRequests;
  const toast = useToast();
  const queryClient = useQueryClient();
  const query = useEmployeeJoinRequests(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const decide = useMutation({
    mutationFn: ({
      request,
      decision,
    }: {
      request: EmployeeJoinRequest;
      decision: "approved" | "rejected";
    }) =>
      decision === "approved"
        ? authApi.joinRequests.approve(request.id)
        : authApi.joinRequests.reject(request.id),
    onSuccess: async (updated, { request }) => {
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

  const items = useMemo(() => {
    const order = { pending: 0, approved: 1, rejected: 2 } as const;
    const needle = search.trim().toLowerCase();
    return (query.data?.items ?? [])
      .filter((item) => {
        if (statusFilter && item.status !== statusFilter) return false;
        if (!needle) return true;
        return [item.employeeName, item.employeePhone, item.employeeEmail]
          .filter(Boolean)
          .some((value) => (value as string).toLowerCase().includes(needle));
      })
      .slice()
      .sort((x, y) => order[x.status] - order[y.status]);
  }, [query.data, search, statusFilter]);
  const pagination = useAdminPagination(items, [search, statusFilter]);
  const pendingCount = (query.data?.items ?? []).filter((item) => item.status === "pending").length;

  const statusLabel = (request: EmployeeJoinRequest) =>
    request.status === "pending"
      ? r.statusPending
      : request.status === "approved"
        ? r.statusApproved
        : r.statusRejected;

  return (
    <section className="space-y-3">
      <div className="rounded-lg border border-amber-200 bg-gradient-to-r from-amber-50 via-orange-50 to-emerald-50 p-3 shadow-sm sm:p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span
            aria-hidden="true"
            className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-amber-500 to-orange-600 text-white"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M19 8v6M22 11h-6" />
            </svg>
          </span>
          <h2 className="text-base font-bold text-stone-900 sm:text-lg">{r.title}</h2>
          {pendingCount > 0 ? (
            <span className="rounded-full bg-amber-500 px-2.5 py-1 text-xs font-bold text-white">
              {r.pendingBadge(formatNumber(pendingCount))}
            </span>
          ) : null}
        </div>
        <p className="mt-1.5 text-xs text-stone-600 sm:text-sm">{r.pendingDescription}</p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="min-w-0 flex-1">
          <Input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={t.adminManage.searchPlaceholder}
            aria-label={t.adminManage.searchPlaceholder}
            className="py-2"
          />
        </div>
        <Select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          aria-label={t.adminList.allRequestStatuses}
          className="w-44 py-2"
        >
          <option value="">{t.adminList.allRequestStatuses}</option>
          <option value="pending">{r.statusPending}</option>
          <option value="approved">{r.statusApproved}</option>
          <option value="rejected">{r.statusRejected}</option>
        </Select>
      </div>

      <AdminListState
        isLoading={query.isLoading}
        isError={query.isError}
        error={query.error}
        isEmpty={items.length === 0}
        emptyLabel={r.emptyPending}
      >
        <AdminTable
          gridClass={GRID}
          columns={[
            t.adminList.columnUser,
            t.adminList.columnDetails,
            t.adminList.columnCreated,
            t.adminList.columnStatus,
            t.adminList.actions,
          ]}
        >
          {pagination.pageItems.map((request) => (
            <AdminRow key={request.id} gridClass={GRID}>
              <div className="flex min-w-0 flex-1 items-start gap-2.5 md:items-center">
                <span
                  aria-hidden="true"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-amber-600 via-orange-600 to-teal-600 text-sm font-bold text-white"
                >
                  {request.employeeName.charAt(0)}
                </span>
                <div className="min-w-0">
                  <h3 className="truncate text-sm font-bold text-stone-900">
                    {request.employeeName}
                  </h3>
                  <p className="mt-0.5 break-all text-xs text-stone-600">
                    {request.employeePhone}
                    {request.employeeEmail ? ` · ${request.employeeEmail}` : ""}
                  </p>
                  <p className="mt-1 flex flex-wrap items-center gap-1.5 md:hidden">
                    <StatusBadge status={request.status} label={statusLabel(request)} />
                    <span className="text-[11px] text-stone-500">
                      {formatTime(request.requestedAt, language)}
                    </span>
                  </p>
                </div>
              </div>
              <p className="hidden break-all text-sm text-stone-700 md:block">
                {request.businessEmail
                  ? `${r.usedBusinessEmail}: ${request.businessEmail}`
                  : request.businessPhone
                    ? `${r.usedBusinessPhone}: ${request.businessPhone}`
                    : "—"}
              </p>
              <p className="hidden text-sm text-stone-600 md:block">
                {formatTime(request.requestedAt, language)}
                {request.decidedAt ? (
                  <span className="block text-xs text-stone-500">
                    {r.decidedAt}: {formatTime(request.decidedAt, language)}
                  </span>
                ) : null}
              </p>
              <span className="hidden md:block">
                <StatusBadge status={request.status} label={statusLabel(request)} />
              </span>
              {request.status === "pending" ? (
                <ActionMenu label={`${t.adminList.actionMenu}: ${request.employeeName}`}>
                  <button
                    type="button"
                    role="menuitem"
                    className={adminMenuItemClass}
                    disabled={decide.isPending}
                    onClick={() => decide.mutate({ request, decision: "approved" })}
                  >
                    {r.approve}
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    className={adminMenuDangerItemClass}
                    disabled={decide.isPending}
                    onClick={() => decide.mutate({ request, decision: "rejected" })}
                  >
                    {r.reject}
                  </button>
                </ActionMenu>
              ) : (
                <span aria-hidden="true" className="hidden w-9 md:block" />
              )}
            </AdminRow>
          ))}
        </AdminTable>
      </AdminListState>
      <AdminPagination pagination={pagination} />
    </section>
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
        <svg
          viewBox="0 0 24 24"
          className="h-5 w-5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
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
