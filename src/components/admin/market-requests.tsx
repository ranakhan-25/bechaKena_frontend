"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import Image from "next/image";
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
  formatAdminTime,
  useAdminConfirm,
  useAdminPagination,
} from "@/components/admin/admin-shared";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { marketRequestsService } from "@/lib/api/project-api";
import { routes } from "@/lib/constants/routes";
import { useLanguage } from "@/lib/i18n/language-context";
import type { MarketRequest } from "@/types/create";

/**
 * Admin market creation requests (user rule, 2026-12-14): a
 * ব্যবসায়ী sends a request, admin approves — the market is
 * created only after approval. One list with search + status
 * filter (pending first), desktop rows / mobile compact cards,
 * static pagination, approve/reject inside the three-dot menu.
 * Rejected requests stay marked, never deleted. Decisions report
 * through the big centre modal. Real API data only, honest empty
 * state. Admin-only, enforced server-side (src/types/create.ts).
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

const GRID = "md:grid-cols-[minmax(0,2fr)_minmax(0,1.2fr)_minmax(0,1fr)_auto_auto]";

export function MarketRequests({ embedded = false }: { embedded?: boolean }) {
  const { t, language, formatNumber } = useLanguage();
  const r = t.createForms.marketRequests;
  const queryClient = useQueryClient();
  const { ask, modals } = useAdminConfirm();
  const query = useMarketRequests(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const items = useMemo(() => {
    const all = query.data?.items ?? [];
    const order = { pending: 0, approved: 1, rejected: 2 } as const;
    const needle = search.trim().toLowerCase();
    return all
      .filter((item) => {
        if (statusFilter && item.status !== statusFilter) return false;
        if (!needle) return true;
        return [item.name, item.location, item.requesterName, item.businessName, item.contactPhone]
          .filter(Boolean)
          .some((value) => (value as string).toLowerCase().includes(needle));
      })
      .slice()
      .sort((x, y) => order[x.status] - order[y.status]);
  }, [query.data, search, statusFilter]);
  const pagination = useAdminPagination(items, [search, statusFilter]);
  const pendingCount = (query.data?.items ?? []).filter((item) => item.status === "pending").length;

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
        await queryClient.invalidateQueries({ queryKey: ["admin-managed", "markets"] });
      },
    });

  const statusLabel = (request: MarketRequest) =>
    request.status === "pending"
      ? r.statusPending
      : request.status === "approved"
        ? r.statusApproved
        : r.statusRejected;

  return (
    <section className="space-y-3">
      {embedded ? null : (
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-base font-bold text-stone-900 sm:text-lg">{r.title}</h2>
          {pendingCount > 0 ? (
            <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-900">
              {r.pendingBadge(formatNumber(pendingCount))}
            </span>
          ) : null}
        </div>
      )}
      <p className="text-xs leading-relaxed text-stone-600 sm:text-sm">{r.pendingDescription}</p>

      <div className="flex flex-wrap items-center gap-2">
        <div className="min-w-0 flex-1">
          <Input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={t.adminList.searchRequests}
            aria-label={t.adminList.searchRequests}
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
            t.adminList.columnName,
            t.adminList.columnOwner,
            t.adminList.columnCreated,
            t.adminList.columnStatus,
            t.adminList.actions,
          ]}
        >
          {pagination.pageItems.map((request) => (
            <AdminRow key={request.id} gridClass={GRID}>
              <div className="flex min-w-0 flex-1 items-start gap-2.5 md:items-center">
                {request.imageUrl ? (
                  <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg sm:h-11 sm:w-11">
                    <Image
                      src={request.imageUrl}
                      alt={request.name}
                      fill
                      sizes="44px"
                      className="object-cover"
                    />
                  </span>
                ) : (
                  <span
                    aria-hidden="true"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-amber-600 via-orange-600 to-teal-600 text-sm font-bold text-white sm:h-11 sm:w-11"
                  >
                    {request.name.charAt(0)}
                  </span>
                )}
                <div className="min-w-0">
                  <h3 className="truncate text-sm font-bold text-stone-900">{request.name}</h3>
                  <p className="mt-0.5 truncate text-xs text-stone-600">
                    {r.location}: {request.location}
                    {request.description ? ` · ${request.description}` : ""}
                  </p>
                  <p className="mt-1 flex flex-wrap items-center gap-1.5 md:hidden">
                    <StatusBadge status={request.status} label={statusLabel(request)} />
                    <span className="text-[11px] text-stone-500">
                      {request.requesterName} · {formatAdminTime(request.requestedAt, language)}
                    </span>
                  </p>
                </div>
              </div>
              <p className="hidden truncate text-sm text-stone-700 md:block">
                {request.requesterName}
                {request.businessName ? ` · ${request.businessName}` : ""}
                <span className="block truncate text-xs text-stone-500">
                  {r.contactPhone}: {request.contactPhone}
                </span>
              </p>
              <p className="hidden text-sm text-stone-600 md:block">
                {formatAdminTime(request.requestedAt, language)}
                {request.decidedAt ? (
                  <span className="block text-xs text-stone-500">
                    {r.decidedAt}: {formatAdminTime(request.decidedAt, language)}
                  </span>
                ) : null}
              </p>
              <span className="hidden md:block">
                <StatusBadge status={request.status} label={statusLabel(request)} />
              </span>
              {request.status === "pending" ? (
                <ActionMenu label={`${t.adminList.actionMenu}: ${request.name}`}>
                  <button
                    type="button"
                    role="menuitem"
                    className={adminMenuItemClass}
                    onClick={() => decide(request, "approved")}
                  >
                    {r.approve}
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    className={adminMenuDangerItemClass}
                    onClick={() => decide(request, "rejected")}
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
      {modals}
    </section>
  );
}

/**
 * Compact notice on the admin dashboard home when market requests
 * are waiting. Renders nothing when there are none.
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
