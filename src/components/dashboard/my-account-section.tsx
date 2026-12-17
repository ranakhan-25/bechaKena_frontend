"use client";

import { useQuery } from "@tanstack/react-query";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

import { Calculator } from "@/components/ui/calculator";
import { bakiService } from "@/lib/api/project-api";
import { routes } from "@/lib/constants/routes";
import { useLanguage } from "@/lib/i18n/language-context";
import { cn } from "@/lib/utils/cn";

/**
 * ক্রেতার "আমার হিসাব" (buyer ledger):
 * - কোন কোন পণ্য কত দামে কিনেছে (অর্ডারকৃত পণ্য ও মূল্য)
 * - কোন ব্যবসায় কত টাকা ব্যয় হয়েছে
 * - কোন দোকানে কত টাকা বাকি (দোকানদার পাবে) ও কোন দোকানে কত টাকা পাবে
 * - Shared Calculator + click any row -> /dashboard/myAccount/[id]
 */
export function MyAccountSection() {
  const { t, language, formatNumber } = useLanguage();
  const c = t.compareBuy;
  const router = useRouter();
  const [tab, setTab] = useState<"businesses" | "orders">("businesses");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(5);

  const query = useQuery({
    queryKey: ["my-account"],
    queryFn: () => bakiService.myAccount(),
    retry: false,
  });

  const data = query.data;
  const needle = search.trim().toLowerCase();
  const filteredBusinesses = useMemo(() => {
    const list = data?.businesses ?? [];
    if (!needle) return list;
    return list.filter(
      (b) =>
        b.businessName.toLowerCase().includes(needle) ||
        (b.businessLocation ?? "").toLowerCase().includes(needle),
    );
  }, [data?.businesses, needle]);

  const filteredOrders = useMemo(() => {
    const list = data?.orders ?? [];
    if (!needle) return list;
    return list.filter(
      (o) =>
        o.productName.toLowerCase().includes(needle) ||
        o.businessName.toLowerCase().includes(needle),
    );
  }, [data?.orders, needle]);

  const activeTotal = tab === "businesses" ? filteredBusinesses.length : filteredOrders.length;
  const pageBusinesses = filteredBusinesses.slice((page - 1) * perPage, page * perPage);
  const pageOrders = filteredOrders.slice((page - 1) * perPage, page * perPage);
  const inputClass = "w-full rounded-lg border border-stone-300 bg-white px-2 py-2 text-sm";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <Calculator />
        <div className="ml-auto flex rounded-lg border border-emerald-900/15 bg-white p-1 shadow-sm">
          <button
            type="button"
            onClick={() => { setTab("businesses"); setPage(1); }}
            className={cn(
              "rounded-md px-3 py-1.5 text-xs font-bold transition sm:text-sm",
              tab === "businesses"
                ? "bg-gradient-to-r from-emerald-700 to-teal-600 text-white shadow-sm"
                : "text-stone-700 hover:bg-emerald-50",
            )}
          >
            {c.myAccountByBusiness} ({formatNumber(data?.businesses.length ?? 0)})
          </button>
          <button
            type="button"
            onClick={() => { setTab("orders"); setPage(1); }}
            className={cn(
              "rounded-md px-3 py-1.5 text-xs font-bold transition sm:text-sm",
              tab === "orders"
                ? "bg-gradient-to-r from-emerald-700 to-teal-600 text-white shadow-sm"
                : "text-stone-700 hover:bg-emerald-50",
            )}
          >
            {c.myAccountOrderedProducts} ({formatNumber(data?.orders.length ?? 0)})
          </button>
        </div>
      </div>

      {data?.summary ? (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <span className="rounded-lg bg-emerald-50 px-3 py-3 text-center text-emerald-800">
            <span className="block text-xs font-bold">{c.myAccountSpent}</span>
            <span className="block text-xl font-extrabold">৳{formatNumber(data.summary.totalSpent)}</span>
          </span>
          <span className="rounded-lg bg-amber-50 px-3 py-3 text-center text-amber-800">
            <span className="block text-xs font-bold">{c.myAccountOrdersCount}</span>
            <span className="block text-xl font-extrabold">{formatNumber(data.summary.totalOrders)}</span>
          </span>
          <span className="rounded-lg bg-rose-50 px-3 py-3 text-center text-rose-800">
            <span className="block text-xs font-bold">{c.myAccountDueToShops}</span>
            <span className="block text-xl font-extrabold">৳{formatNumber(data.summary.totalDueToShops)}</span>
          </span>
          <span className="rounded-lg bg-teal-50 px-3 py-3 text-center text-teal-800">
            <span className="block text-xs font-bold">{c.myAccountReceivable}</span>
            <span className="block text-xl font-extrabold">৳{formatNumber(data.summary.totalReceivableFromShops)}</span>
          </span>
        </div>
      ) : null}

      <div className="flex flex-wrap gap-2">
        <input
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          placeholder={c.myAccountSearchPlaceholder}
          className={cn(inputClass, "min-w-40 flex-1")}
        />
        <label className="flex shrink-0 items-center gap-1 whitespace-nowrap text-sm text-stone-600">
          {c.perPage}
          <select
            value={perPage}
            onChange={(e) => { setPerPage(Number(e.target.value)); setPage(1); }}
            className={cn(inputClass, "w-auto")}
          >
            {[5, 10, 20, 50].map((n) => (
              <option key={n} value={n}>{formatNumber(n)}</option>
            ))}
          </select>
        </label>
      </div>

      {query.isLoading ? (
        <p className="py-10 text-center text-stone-600">{t.common.loading}</p>
      ) : query.isError ? (
        <div className="rounded-lg border-2 border-dashed border-rose-200 bg-rose-50/50 px-4 py-10 text-center">
          <p className="font-semibold text-rose-700">{c.detailsError}</p>
          <button
            type="button"
            onClick={() => void query.refetch()}
            className="mt-3 rounded-lg bg-emerald-700 px-4 py-1.5 text-sm font-bold text-white"
          >
            {c.retry}
          </button>
        </div>
      ) : activeTotal === 0 ? (
        <p className="rounded-lg border-2 border-dashed border-emerald-200 bg-emerald-50/50 px-4 py-10 text-center font-semibold text-stone-700">
          {c.myAccountNoData}
        </p>
      ) : tab === "businesses" ? (
        <ul className="space-y-2">
          {pageBusinesses.map((biz) => (
            <li
              key={biz.id}
              tabIndex={0}
              role="button"
              onClick={() => router.push(routes.dashboardDetails("myAccount", biz.id))}
              onKeyDown={(e) => {
                if (e.key === "Enter") router.push(routes.dashboardDetails("myAccount", biz.id));
              }}
              className="flex cursor-pointer flex-wrap items-center gap-3 rounded-lg border border-emerald-900/10 bg-white p-3 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:bg-emerald-50/60 hover:shadow-md active:scale-[0.99]"
            >
              {biz.businessImageUrl ? (
                <Image
                  src={biz.businessImageUrl}
                  alt={biz.businessName}
                  width={44}
                  height={44}
                  className="h-11 w-11 rounded-lg object-cover"
                />
              ) : (
                <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-600 to-teal-500 text-lg font-extrabold text-white">
                  {biz.businessName.charAt(0)}
                </span>
              )}
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold text-stone-900">{biz.businessName}</span>
                <span className="block text-xs text-stone-600">
                  {biz.businessLocation ? `${biz.businessLocation} · ` : ""}
                  {c.myAccountOrdersCount}: {formatNumber(biz.orderCount)} · {c.myAccountSpent}: ৳{formatNumber(biz.totalSpent)}
                </span>
              </span>
              <span className="text-right text-sm font-extrabold">
                {biz.dueToShop > 0 ? (
                  <span className="rounded-md bg-rose-50 px-2.5 py-1 text-rose-700">
                    {c.myAccountDueToShops}: ৳{formatNumber(biz.dueToShop)}
                  </span>
                ) : biz.receivableFromShop > 0 ? (
                  <span className="rounded-md bg-emerald-50 px-2.5 py-1 text-emerald-700">
                    {c.myAccountReceivable}: ৳{formatNumber(biz.receivableFromShop)}
                  </span>
                ) : (
                  <span className="rounded-md bg-stone-100 px-2.5 py-1 text-stone-600">
                    {c.myAccountSettled}
                  </span>
                )}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <ul className="space-y-2">
          {pageOrders.map((order) => (
            <li
              key={order.id}
              tabIndex={0}
              role="button"
              onClick={() => router.push(routes.dashboardDetails("myAccount", `order-${order.id}`))}
              onKeyDown={(e) => {
                if (e.key === "Enter") router.push(routes.dashboardDetails("myAccount", `order-${order.id}`));
              }}
              className="flex cursor-pointer flex-wrap items-center gap-3 rounded-lg border border-emerald-900/10 bg-white p-3 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:bg-emerald-50/60 hover:shadow-md active:scale-[0.99]"
            >
              {order.productImageUrl ? (
                <Image
                  src={order.productImageUrl}
                  alt={order.productName}
                  width={44}
                  height={44}
                  className="h-11 w-11 rounded-lg object-cover"
                />
              ) : (
                <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-gradient-to-br from-amber-500 to-emerald-600 text-lg font-extrabold text-white">
                  {order.productName.charAt(0)}
                </span>
              )}
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold text-stone-900">{order.productName}</span>
                <span className="block text-xs text-stone-600">
                  {order.businessName} · {formatNumber(order.quantity)} × ৳{formatNumber(order.unitPrice)}
                  {order.listPrice !== order.unitPrice ? ` (${c.myAccountListPrice}: ৳${formatNumber(order.listPrice)})` : ""}
                  {" · "}
                  {new Date(order.createdAt).toLocaleDateString(language === "bn" ? "bn-BD" : "en-GB")}
                </span>
              </span>
              <span className="text-right">
                <span className="block text-base font-extrabold text-emerald-800">৳{formatNumber(order.totalPrice)}</span>
                <span className="block text-xs font-semibold text-stone-500">{order.status}</span>
              </span>
            </li>
          ))}
        </ul>
      )}

      {activeTotal > 0 ? (
        <div className="flex items-center justify-center gap-2 text-sm">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage(page - 1)}
            className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 font-semibold disabled:opacity-40"
          >
            ‹
          </button>
          <span>{formatNumber(page)} / {formatNumber(Math.max(1, Math.ceil(activeTotal / perPage)))}</span>
          <button
            type="button"
            disabled={page * perPage >= activeTotal}
            onClick={() => setPage(page + 1)}
            className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 font-semibold disabled:opacity-40"
          >
            ›
          </button>
        </div>
      ) : null}
    </div>
  );
}
