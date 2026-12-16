"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { api } from "@/lib/api/client";
import { useAuth } from "@/lib/auth/auth-context";
import { routes } from "@/lib/constants/routes";
import { useLanguage } from "@/lib/i18n/language-context";

/**
 * Real dashboard summary (user bug, 2026-12-16): stat cards and
 * charts were hardcoded placeholders. Now every role reads
 * GET /dashboard/summary (own data server-side): real numbers
 * (০ when zero), line/area + pie SVG charts with tooltip/legend,
 * recent orders/notifications, loading vs error+retry separate.
 */
interface Summary {
  role: string;
  stats: Record<string, number>;
  unreadNotifications: number;
  unreadMessages: number;
  series7: Array<{ date: string; amount: number }>;
  series30: Array<{ date: string; amount: number }>;
  expenseSeries30: Array<{ date: string; amount: number }>;
  pie: Array<{ label: string; value: number }>;
  recentOrders: Array<{
    id: string; productName: string; quantity: number;
    totalPrice: number; status: string; createdAt: string;
  }>;
  recentNotifications: Array<{
    id: string; title: string; body: string | null;
    href: string | null; isRead: boolean; createdAt: string;
  }>;
}

const PIE_COLOURS = ["#059669", "#0d9488", "#2563eb", "#d97706", "#e11d48", "#7c3aed", "#0891b2", "#65a30d"];
const CARD_BG = [
  "bg-emerald-50", "bg-teal-50", "bg-sky-50", "bg-amber-50",
  "bg-rose-50", "bg-violet-50", "bg-lime-50", "bg-cyan-50",
];

function LineChart({ series, expense }: {
  series: Summary["series30"]; expense: Summary["expenseSeries30"];
}) {
  const { t, language, formatNumber } = useLanguage();
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(1, ...series.map((p) => p.amount), ...expense.map((p) => p.amount));
  const hasData = series.some((p) => p.amount > 0) || expense.some((p) => p.amount > 0);
  if (!hasData)
    return <p className="py-8 text-center text-sm text-stone-500">{t.compareBuy.noChartData}</p>;
  const W = 560; const H = 200; const PAD = 24;
  const point = (values: Array<{ amount: number }>, i: number) => {
    const x = PAD + (i / Math.max(1, values.length - 1)) * (W - PAD * 2);
    const y = H - PAD - (values[i].amount / max) * (H - PAD * 2);
    return [x, y] as const;
  };
  const line = (values: Array<{ amount: number }>) =>
    values.map((_, i) => point(values, i).join(",")).join(" ");
  const area = `${PAD},${H - PAD} ${line(series)} ${W - PAD},${H - PAD}`;
  const hovered = hover !== null ? series[hover] : null;
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-48 w-full sm:h-56" role="img"
        onMouseLeave={() => setHover(null)}>
        <polygon points={area} fill="#059669" opacity="0.15">
          <animate attributeName="opacity" from="0" to="0.15" dur="0.8s" />
        </polygon>
        <polyline points={line(series)} fill="none" stroke="#059669" strokeWidth="2.5"
          strokeLinejoin="round" strokeLinecap="round" />
        {expense.some((p) => p.amount > 0) ? (
          <polyline points={line(expense)} fill="none" stroke="#e11d48" strokeWidth="2"
            strokeDasharray="5 4" strokeLinejoin="round" />
        ) : null}
        {series.map((p, i) => {
          const [x, y] = point(series, i);
          return (
            <circle key={p.date} cx={x} cy={y} r={hover === i ? 5 : 2.5}
              fill="#059669" className="cursor-pointer"
              onMouseEnter={() => setHover(i)} onClick={() => setHover(i)} />
          );
        })}
      </svg>
      <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-stone-600">
        <span className="text-emerald-700">— {t.compareBuy.salesLine}</span>
        {expense.some((p) => p.amount > 0) ? (
          <span className="text-rose-600">- - {t.compareBuy.expenseLine}</span>
        ) : null}
        {hovered ? (
          <span className="rounded-lg bg-stone-900 px-2 py-1 text-white">
            {new Date(hovered.date).toLocaleDateString(language === "bn" ? "bn-BD" : "en-GB")}
            {" · "}৳{formatNumber(hovered.amount)}
            {expense[hover ?? 0]?.amount
              ? ` · ${t.compareBuy.expenseLine} ৳${formatNumber(expense[hover ?? 0].amount)}` : ""}
          </span>
        ) : null}
      </div>
    </div>
  );
}

function PieChart({ pie }: { pie: Summary["pie"] }) {
  const { t, formatNumber } = useLanguage();
  const [hover, setHover] = useState<number | null>(null);
  const total = pie.reduce((s, p) => s + p.value, 0);
  if (!total)
    return <p className="py-8 text-center text-sm text-stone-500">{t.compareBuy.noChartData}</p>;
  const slices = pie.map((slice, i) => {
    const sweep = (slice.value / total) * 360;
    const start = -90 + pie.slice(0, i)
      .reduce((sum, prev) => sum + (prev.value / total) * 360, 0);
    const rad = (deg: number) => (deg * Math.PI) / 180;
    const x1 = 100 + 84 * Math.cos(rad(start)); const y1 = 100 + 84 * Math.sin(rad(start));
    const x2 = 100 + 84 * Math.cos(rad(start + sweep)); const y2 = 100 + 84 * Math.sin(rad(start + sweep));
    const large = sweep > 180 ? 1 : 0;
    return {
      ...slice, i,
      d: sweep >= 359.9
        ? "M100,16 a84,84 0 1,1 -0.01,0 Z"
        : `M100,100 L${x1},${y1} A84,84 0 ${large} 1 ${x2},${y2} Z`,
    };
  });
  return (
    <div className="flex flex-col items-center gap-3 sm:flex-row">
      <svg viewBox="0 0 200 200" className="h-44 w-44 shrink-0" role="img">
        {slices.map((slice) => (
          <path key={slice.label} d={slice.d} fill={PIE_COLOURS[slice.i % PIE_COLOURS.length]}
            opacity={hover === null || hover === slice.i ? 1 : 0.45}
            className="cursor-pointer transition-opacity"
            onMouseEnter={() => setHover(slice.i)} onClick={() => setHover(slice.i)}>
            <animate attributeName="opacity" from="0" to="1" dur="0.6s" />
          </path>
        ))}
      </svg>
      <ul className="min-w-0 flex-1 space-y-1.5 text-xs sm:text-sm">
        {slices.map((slice) => (
          <li key={slice.label}
            className={`flex items-center gap-2 rounded-lg px-2 py-1 ${hover === slice.i ? "bg-stone-100 font-bold" : ""}`}
            onMouseEnter={() => setHover(slice.i)}>
            <span className="h-3 w-3 shrink-0 rounded"
              style={{ background: PIE_COLOURS[slice.i % PIE_COLOURS.length] }} />
            <span className="min-w-0 flex-1 truncate">{slice.label}</span>
            <span className="font-semibold">
              {formatNumber(slice.value)} ({formatNumber(Math.round((slice.value / total) * 100))}%)
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function DashboardSummary() {
  const { t, language, formatNumber } = useLanguage();
  const { user } = useAuth();
  const c = t.compareBuy;
  const query = useQuery({
    queryKey: ["dashboard-summary", user?.id],
    queryFn: () => api.get<Summary>("/dashboard/summary"),
    enabled: Boolean(user), retry: false, staleTime: 30_000,
  });

  if (query.isLoading)
    return (
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-busy="true">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-28 animate-pulse rounded-lg bg-stone-100" />
        ))}
      </div>
    );
  if (query.isError || !query.data)
    return (
      <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-center">
        <p className="text-sm font-semibold text-rose-800">{c.loadFailed}</p>
        <button type="button" onClick={() => query.refetch()}
          className="mt-2 rounded-lg bg-gradient-to-r from-rose-600 to-orange-500 px-4 py-2 text-sm font-bold text-white">
          {c.retry}
        </button>
      </div>
    );

  const data = query.data;
  const s = data.stats;
  const money = (v: number) => `৳${formatNumber(v)}`;
  const num = (v: number) => formatNumber(v);
  const cards: Array<{ label: string; value: string; href: string }> =
    user?.role === "ADMIN" ? [
      { label: c.todaySales, value: money(s.todaySales ?? 0), href: routes.dashboardSection("orders") },
      { label: c.todayOrders, value: num(s.todayOrders ?? 0), href: routes.dashboardSection("orders") },
      { label: c.totalUsers, value: num(s.users ?? 0), href: routes.dashboardSection("users") },
      { label: c.totalBusinesses, value: num(s.businesses ?? 0), href: routes.dashboardSection("businesses") },
      { label: c.totalProductsCount, value: num(s.products ?? 0), href: routes.dashboardSection("products") },
      { label: c.totalMarkets, value: num(s.markets ?? 0), href: routes.dashboardSection("markets") },
      { label: c.pendingBusinesses, value: num(s.pendingBusinesses ?? 0), href: routes.dashboardSection("businesses") },
      { label: c.pendingProducts, value: num(s.pendingProducts ?? 0), href: routes.dashboardSection("products") },
      { label: c.complaintsCount, value: num(s.complaints ?? 0), href: routes.dashboardSection("disputes") },
      { label: c.unreadMessages, value: num(data.unreadMessages), href: routes.messages },
    ] : user?.role === "CUSTOMER" ? [
      { label: c.myOrders, value: num(s.myOrders ?? 0), href: routes.dashboardSection("orders") },
      { label: c.pendingOrders, value: num(s.pendingOrders ?? 0), href: routes.dashboardSection("orders") },
      { label: c.wishlistCount, value: num(s.wishlist ?? 0), href: routes.products },
      { label: c.followedCount, value: num(s.followed ?? 0), href: routes.followedBusinesses },
      { label: c.totalBaki, value: money(s.totalBaki ?? 0), href: routes.dashboardSection("myAccount") },
      { label: c.unreadMessages, value: num(data.unreadMessages), href: routes.messages },
      { label: c.notificationsCount, value: num(data.unreadNotifications), href: routes.notifications },
    ] : user?.role === "SHOPKEEPER" || user?.role === "EMPLOYEE" ? [
      { label: c.todaySales, value: money(s.todaySales ?? 0), href: routes.dashboardSection("sales") },
      { label: c.pendingOrders, value: num(s.pendingOrders ?? 0), href: routes.dashboardSection("orders") },
      { label: c.totalStock, value: num(s.totalStock ?? 0), href: routes.dashboardSection("stock") },
      { label: c.stockOutCount, value: num(s.stockOut ?? 0), href: routes.dashboardSection("stock") },
      { label: c.totalBaki, value: money(s.totalBaki ?? 0), href: routes.dashboardSection("customerLedger") },
      { label: c.todayExpenses, value: money(s.todayExpenses ?? 0), href: routes.dashboardSection("expenses") },
      ...(user.role === "SHOPKEEPER" ? [
        { label: c.totalCreditor, value: money(s.totalCreditor ?? 0), href: routes.dashboardSection("creditors") },
        { label: c.employeesCount, value: num(s.employees ?? 0), href: routes.dashboardSection("employees") },
        { label: c.followersCount, value: num(s.followers ?? 0), href: routes.followedBusinesses },
      ] : [
        { label: c.mySalary, value: money(s.mySalary ?? 0), href: routes.dashboardSection("mySalary") },
      ]),
      { label: c.unreadMessages, value: num(data.unreadMessages), href: routes.messages },
    ] : [
      { label: c.notificationsCount, value: num(data.unreadNotifications), href: routes.notifications },
      { label: c.unreadMessages, value: num(data.unreadMessages), href: routes.messages },
    ];

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {cards.map((card, i) => (
          <Link key={card.label} href={card.href}
            className={`rounded-lg border border-stone-900/5 p-3 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:p-5 ${CARD_BG[i % CARD_BG.length]}`}>
            <p className="truncate text-xs font-semibold text-stone-600 sm:text-sm">{card.label}</p>
            <p className="mt-1 truncate text-xl font-extrabold text-stone-900 sm:text-3xl">{card.value}</p>
          </Link>
        ))}
      </div>

      <div className="grid items-start gap-4 sm:gap-6 xl:grid-cols-2">
        <section className="min-w-0 rounded-lg border border-emerald-900/10 bg-white p-4 shadow-sm sm:p-5">
          <h2 className="text-base font-extrabold text-stone-900 sm:text-lg">📈 {c.salesChart}</h2>
          <LineChart series={data.series30} expense={data.expenseSeries30 ?? []} />
        </section>
        <section className="min-w-0 rounded-lg border border-emerald-900/10 bg-white p-4 shadow-sm sm:p-5">
          <h2 className="text-base font-extrabold text-stone-900 sm:text-lg">🥧 {c.categoryPie}</h2>
          <PieChart pie={data.pie ?? []} />
        </section>
      </div>

      <div className="grid items-start gap-4 sm:gap-6 xl:grid-cols-2">
        <section className="min-w-0 rounded-lg border border-emerald-900/10 bg-white p-4 shadow-sm sm:p-5">
          <h2 className="text-base font-extrabold text-stone-900">🧾 {c.recentOrders}</h2>
          {data.recentOrders.length === 0 ? (
            <p className="py-4 text-sm text-stone-500">{c.noChartData}</p>
          ) : (
            <ul className="mt-2 space-y-1.5 text-sm">
              {data.recentOrders.map((order) => (
                <li key={order.id}>
                  <Link href={routes.dashboardDetails("orders", order.id)}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-stone-50 px-3 py-2 transition hover:bg-emerald-50">
                    <span className="min-w-0 truncate font-semibold">{order.productName}</span>
                    <span className="text-xs text-stone-500">
                      {new Date(order.createdAt).toLocaleDateString(language === "bn" ? "bn-BD" : "en-GB")}
                    </span>
                    <span className="font-bold">৳{formatNumber(order.totalPrice)}</span>
                    <span className="rounded-lg bg-amber-100 px-1.5 py-0.5 text-[11px] font-bold text-amber-800">{order.status}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="min-w-0 rounded-lg border border-emerald-900/10 bg-white p-4 shadow-sm sm:p-5">
          <h2 className="text-base font-extrabold text-stone-900">🔔 {c.recentNotifications}</h2>
          {data.recentNotifications.length === 0 ? (
            <p className="py-4 text-sm text-stone-500">{c.noChartData}</p>
          ) : (
            <ul className="mt-2 space-y-1.5 text-sm">
              {data.recentNotifications.map((n) => (
                <li key={n.id}>
                  <Link href={n.href ?? routes.notifications}
                    className="block rounded-lg bg-stone-50 px-3 py-2 transition hover:bg-emerald-50">
                    <span className={n.isRead ? "font-medium" : "font-bold"}>{n.title}</span>
                    {n.body ? <span className="block truncate text-xs text-stone-500">{n.body}</span> : null}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
