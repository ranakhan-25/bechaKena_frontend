"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import Image from "next/image";
import { useState } from "react";

import { CentreModal } from "@/components/ui/centre-modal";
import { orderService, type OrderItem } from "@/lib/api/project-api";
import { useAuth } from "@/lib/auth/auth-context";
import { useLanguage } from "@/lib/i18n/language-context";

/**
 * Orders dashboard section (user rule, 2026-12-16): customer sees
 * own orders; seller/employee sees own-shop orders and verifies
 * bKash/Nagad TrxID (confirm/reject); owner sets payment numbers.
 */
export function OrdersSection() {
  const { t, language, formatNumber } = useLanguage();
  const c = t.compareBuy;
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [notice, setNotice] = useState<string | null>(null);
  const [bkash, setBkash] = useState("");
  const [nagad, setNagad] = useState("");

  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(5);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [payment, setPayment] = useState("");
  const [detail, setDetail] = useState<OrderItem | null>(null);
  const ordersQuery = useQuery({
    queryKey: ["my-orders", page, perPage, search, status, payment],
    queryFn: () => orderService.mine({ page, perPage, search, status, payment }),
    retry: false,
  });
  const businessesQuery = useQuery({
    queryKey: ["my-businesses"], queryFn: () => orderService.myBusinesses(),
    enabled: user?.role === "SHOPKEEPER", retry: false,
  });
  const orders = ordersQuery.data?.items ?? [];
  const isSellerSide = user?.role === "SHOPKEEPER" || user?.role === "EMPLOYEE";

  const changeStatus = async (order: OrderItem, next: "packed" | "delivered" | "cancelled") => {
    try {
      await orderService.setStatus(order.id, next);
      setDetail(null);
      await queryClient.invalidateQueries({ queryKey: ["my-orders"] });
    } catch (error) {
      setNotice(error instanceof Error ? error.message : c.orders);
    }
  };

  const act = async (order: OrderItem, decision: "confirm" | "reject") => {
    try {
      await (decision === "confirm" ? orderService.confirm(order.id) : orderService.reject(order.id));
      await queryClient.invalidateQueries({ queryKey: ["my-orders"] });
    } catch (error) {
      setNotice(error instanceof Error ? error.message : c.orders);
    }
  };

  const saveNumbers = async () => {
    const business = businessesQuery.data?.items[0];
    if (!business) return;
    try {
      await orderService.setPaymentNumbers(business.id, {
        bkashNumber: bkash || undefined, nagadNumber: nagad || undefined,
      });
      setNotice(c.saved);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : c.saved);
    }
  };

  const inputClass = "w-full rounded-lg border border-stone-300 px-3 py-2 text-sm outline-none focus:border-emerald-600";

  return (
    <div className="space-y-4">
      {user?.role === "SHOPKEEPER" ? (
        <section className="rounded-lg border border-emerald-100 bg-emerald-50/60 p-3 sm:p-4">
          <h3 className="text-sm font-bold text-stone-900 sm:text-base">{c.paymentNumbers}</h3>
          <div className="mt-2 grid gap-2 sm:grid-cols-3">
            <input value={bkash} onChange={(e) => setBkash(e.target.value)}
              placeholder="bKash 01XXXXXXXXX" className={inputClass} />
            <input value={nagad} onChange={(e) => setNagad(e.target.value)}
              placeholder="Nagad 01XXXXXXXXX" className={inputClass} />
            <button type="button" onClick={() => void saveNumbers()}
              className="rounded-lg bg-gradient-to-r from-emerald-700 via-teal-600 to-amber-600 px-4 py-2 text-sm font-bold text-white">
              {c.save}
            </button>
          </div>
        </section>
      ) : null}
      <div className="flex flex-wrap gap-2">
        <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          placeholder={c.searchOrder} className="min-w-40 flex-1 rounded-lg border border-stone-300 bg-white px-2 py-2 text-sm" />
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}
          className="rounded-lg border border-stone-300 bg-white px-2 py-2 text-sm">
          <option value="">{c.allStatus}</option>
          {["pending_payment", "pending_verification", "confirmed", "packed", "delivered", "rejected", "cancelled"]
            .map((st) => <option key={st} value={st}>{st}</option>)}
        </select>
        <select value={payment} onChange={(e) => { setPayment(e.target.value); setPage(1); }}
          className="rounded-lg border border-stone-300 bg-white px-2 py-2 text-sm">
          <option value="">bKash / Nagad</option>
          <option value="bkash">bKash</option>
          <option value="nagad">Nagad</option>
        </select>
        <label className="flex items-center gap-1 text-sm text-stone-600">{c.perPage}
          <select value={perPage} onChange={(e) => { setPerPage(Number(e.target.value)); setPage(1); }}
            className="rounded-lg border border-stone-300 bg-white px-2 py-2 text-sm">
            {[5, 10, 20, 50].map((n) => <option key={n} value={n}>{formatNumber(n)}</option>)}
          </select>
        </label>
      </div>
      {ordersQuery.isLoading ? (
        <p className="py-8 text-center text-stone-600">{t.common.loading}</p>
      ) : orders.length === 0 ? (
        <p className="rounded-lg border-2 border-dashed border-emerald-200 bg-emerald-50/50 px-4 py-10 text-center text-sm font-semibold text-stone-700">
          {c.noOrders}
        </p>
      ) : (
        <ul className="space-y-2">
          {orders.map((order) => (
            <li key={order.id} tabIndex={0} role="button" onClick={() => setDetail(order)}
              onKeyDown={(e) => { if (e.key === "Enter") setDetail(order); }}
              className="cursor-pointer rounded-lg border border-emerald-900/10 bg-white p-3 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:bg-emerald-50/70 hover:shadow-md active:scale-[0.99] sm:p-4">
              <div className="flex flex-wrap items-center gap-2">
                {order.productImage ? (
                  <Image src={order.productImage} alt="" width={48} height={48} unoptimized className="h-11 w-11 rounded-lg object-cover" />
                ) : null}
                <span className="font-bold text-stone-900">{order.productName}</span>
                {order.customerName ? <span className="text-sm text-stone-600">{c.buyerLabel}: {order.customerName}</span> : null}
                {order.deliveryLocation ? <span className="text-sm text-stone-600">{order.deliveryLocation}</span> : null}
                <span className="text-sm text-stone-600">× {formatNumber(order.quantity)}</span>
                <span className="ml-auto font-bold text-emerald-800">৳{formatNumber(order.totalPrice)}</span>
              </div>
              <p className="mt-1 text-xs text-stone-600 sm:text-sm">
                {order.paymentMethod === "bkash" ? "bKash" : "Nagad"}
                {order.paymentTrxId ? ` · TrxID: ${order.paymentTrxId}` : ""}
                {order.paymentSenderNumber ? ` · ${order.paymentSenderNumber}` : ""}
                {" · "}{c.status}: {order.status}
                {" · "}{new Date(order.createdAt).toLocaleDateString(language === "bn" ? "bn-BD" : "en-GB")}
              </p>
              {isSellerSide && (order.status === "pending_verification" || order.status === "pending_payment") ? (
                <div className="mt-2 flex gap-2">
                  <button type="button" onClick={() => void act(order, "confirm")}
                    className="rounded-lg bg-gradient-to-r from-emerald-700 to-teal-600 px-3 py-1.5 text-xs font-bold text-white sm:text-sm">
                    {c.verifyConfirm}
                  </button>
                  <button type="button" onClick={() => void act(order, "reject")}
                    className="rounded-lg border border-red-300 bg-white px-3 py-1.5 text-xs font-bold text-red-700 sm:text-sm">
                    {c.reject}
                  </button>
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      )}
      {(ordersQuery.data?.total ?? 0) > 0 ? (
        <div className="flex items-center justify-center gap-2 text-sm">
          <button type="button" disabled={page <= 1} onClick={() => setPage(page - 1)}
            className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 font-semibold disabled:opacity-40">‹</button>
          <span>{formatNumber(page)} / {formatNumber(Math.max(1, Math.ceil((ordersQuery.data?.total ?? 0) / perPage)))}</span>
          <button type="button" disabled={page * perPage >= (ordersQuery.data?.total ?? 0)}
            onClick={() => setPage(page + 1)}
            className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 font-semibold disabled:opacity-40">›</button>
        </div>
      ) : null}
      {detail ? (
        <CentreModal open kind="info" title={`${c.orderNo}: ${detail.productName}`}
          message={[
            detail.customerName ? `${c.buyerLabel}: ${detail.customerName}` : "",
            `${c.quantity}: ${formatNumber(detail.quantity)}`,
            [detail.variantColour, detail.variantSize].filter(Boolean).join(" / "),
            `${c.total}: ৳${formatNumber(detail.totalPrice)}`,
            `${detail.paymentMethod === "bkash" ? "bKash" : "Nagad"}${detail.paymentTrxId ? ` · TrxID: ${detail.paymentTrxId}` : ""}${detail.paymentSenderNumber ? ` · ${detail.paymentSenderNumber}` : ""}`,
            detail.deliveryLocation ?? "", detail.phone,
            `${c.status}: ${detail.status}`,
            new Date(detail.createdAt).toLocaleString(language === "bn" ? "bn-BD" : "en-GB"),
          ].filter(Boolean).join("\n")}
          onClose={() => setDetail(null)}
          actions={[
            ...(isSellerSide && detail.status === "confirmed"
              ? [{ label: c.pack, primary: true, onClick: () => void changeStatus(detail, "packed") }] : []),
            ...(isSellerSide && detail.status === "packed"
              ? [{ label: c.delivered, primary: true, onClick: () => void changeStatus(detail, "delivered") }] : []),
            ...(isSellerSide && !["delivered", "rejected", "cancelled"].includes(detail.status)
              ? [{ label: c.cancelOrder, onClick: () => void changeStatus(detail, "cancelled") }] : []),
            { label: t.createForms.modalOk, onClick: () => setDetail(null) },
          ]} />
      ) : null}
      {notice ? (
        <CentreModal open kind="info" title={c.orders} message={notice}
          onClose={() => setNotice(null)}
          actions={[{ label: t.createForms.modalOk, primary: true, onClick: () => setNotice(null) }]} />
      ) : null}
    </div>
  );
}
