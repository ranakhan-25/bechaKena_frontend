"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Image from "next/image";
import { useState } from "react";

import { CentreModal } from "@/components/ui/centre-modal";
import { Calculator } from "@/components/ui/calculator";
import { publicService, saleService, type SaleRow } from "@/lib/api/project-api";
import { useLanguage } from "@/lib/i18n/language-context";
import { cn } from "@/lib/utils/cn";

/**
 * বিক্রি page (user rule, 2026-12-16): today/month/year summary,
 * counter + delivered-online sales in one list, "+ নতুন বিক্রি"
 * counter entry form, calculator.
 */
export function SalesSection() {
  const { t, language, formatNumber } = useLanguage();
  const c = t.compareBuy;
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(5);
  const [search, setSearch] = useState("");
  const [payment, setPayment] = useState("");
  const [period, setPeriod] = useState("");
  const [detail, setDetail] = useState<SaleRow | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [items, setItems] = useState<Array<{ productId: string; quantity: number }>>([{ productId: "", quantity: 1 }]);
  const [buyerName, setBuyerName] = useState("");
  const [buyerPhone, setBuyerPhone] = useState("");
  const [payMethod, setPayMethod] = useState<"cash" | "bkash" | "nagad" | "baki">("cash");

  const salesQuery = useQuery({
    queryKey: ["my-sales", page, perPage, search, payment, period],
    queryFn: () => saleService.list({ page, perPage, search, payment, period }),
    retry: false,
  });
  const productsQuery = useQuery({
    queryKey: ["my-products-for-sale"],
    queryFn: () => publicService.myProducts({ page: 1, perPage: 50 }),
    enabled: showForm, retry: false,
  });
  const createSale = useMutation({
    mutationFn: () => saleService.create({
      items: items.filter((i) => i.productId),
      buyerName: buyerName || undefined, buyerPhone: buyerPhone || undefined,
      paymentMethod: payMethod,
    }),
    onSuccess: () => {
      setShowForm(false); setNotice(c.saved);
      setItems([{ productId: "", quantity: 1 }]);
      void queryClient.invalidateQueries({ queryKey: ["my-sales"] });
    },
    onError: (error) => setNotice(error instanceof Error ? error.message : c.saved),
  });
  const summary = salesQuery.data?.summary;
  const payLabel = (method: string) =>
    method === "cash" ? c.cash : method === "baki" ? c.baki
    : method === "bkash" ? "bKash" : "Nagad";
  const inputClass = "w-full rounded-lg border border-stone-300 bg-white px-2 py-2 text-sm";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <Calculator />
        <button type="button" onClick={() => setShowForm(!showForm)}
          className="ml-auto rounded-lg bg-gradient-to-r from-emerald-700 via-teal-600 to-amber-600 px-5 py-2.5 text-sm font-bold text-white shadow transition hover:-translate-y-0.5 hover:shadow-lg active:scale-95 sm:text-base">
          + {c.addSale}
        </button>
      </div>

      {showForm ? (
        <section className="rounded-lg border border-emerald-100 bg-emerald-50/60 p-3 sm:p-4">
          {items.map((item, index) => (
            <div key={index} className="mb-2 grid grid-cols-[1fr_90px] gap-2">
              <select value={item.productId} className={inputClass} aria-label={c.selectProduct}
                onChange={(e) => setItems(items.map((it, i) => i === index ? { ...it, productId: e.target.value } : it))}>
                <option value="">{c.selectProduct}</option>
                {((productsQuery.data?.items ?? []) as Array<{ id: string; name: string; retailPrice: number }>).map((p) => (
                  <option key={p.id} value={p.id}>{p.name} — ৳{formatNumber(p.retailPrice)}</option>
                ))}
              </select>
              <input type="number" min={1} value={item.quantity} className={inputClass} aria-label={c.quantity}
                onChange={(e) => setItems(items.map((it, i) => i === index ? { ...it, quantity: Math.max(1, Number(e.target.value) || 1) } : it))} />
            </div>
          ))}
          <button type="button" onClick={() => setItems([...items, { productId: "", quantity: 1 }])}
            className="text-sm font-bold text-teal-700">+ {c.addItem}</button>
          <div className="mt-3 grid gap-2 sm:grid-cols-3">
            <input value={buyerName} onChange={(e) => setBuyerName(e.target.value)} placeholder={c.buyerName} className={inputClass} />
            <input value={buyerPhone} onChange={(e) => setBuyerPhone(e.target.value)} placeholder={c.buyerPhone} className={inputClass} />
            <select value={payMethod} onChange={(e) => setPayMethod(e.target.value as typeof payMethod)} className={inputClass}>
              <option value="cash">{c.cash}</option>
              <option value="bkash">bKash</option>
              <option value="nagad">Nagad</option>
              <option value="baki">{c.baki}</option>
            </select>
          </div>
          <button type="button" disabled={createSale.isPending || !items.some((i) => i.productId)}
            onClick={() => createSale.mutate()}
            className="mt-3 rounded-lg bg-gradient-to-r from-emerald-700 via-teal-600 to-amber-600 px-6 py-2.5 font-bold text-white shadow transition hover:-translate-y-0.5 disabled:opacity-50">
            + {c.addSale}
          </button>
        </section>
      ) : null}

      {summary ? (
        <div className="grid grid-cols-3 gap-2">
          {[[c.today, summary.today, "bg-teal-50 text-teal-800"],
            [c.thisMonth, summary.month, "bg-emerald-50 text-emerald-800"],
            [c.thisYear, summary.year, "bg-amber-50 text-amber-800"]].map(([label, value, cls]) => {
            const v = value as { products: number; amount: number };
            return (
              <span key={label as string} className={cn("rounded-lg px-3 py-3 text-center", cls as string)}>
                <span className="block text-xs font-bold">{label as string}</span>
                <span className="block text-lg font-extrabold sm:text-xl">৳{formatNumber(v.amount)}</span>
                <span className="block text-[11px] font-semibold">{formatNumber(v.products)} {c.soldProducts}</span>
              </span>
            );
          })}
        </div>
      ) : null}

      <div className="flex flex-wrap gap-2">
        <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          placeholder={c.searchOrder} className={cn(inputClass, "min-w-40 flex-1")} />
        <select value={period} onChange={(e) => { setPeriod(e.target.value); setPage(1); }} className={cn(inputClass, "w-auto")}>
          <option value="">{c.thisYear}</option>
          <option value="today">{c.today}</option>
          <option value="month">{c.thisMonth}</option>
          <option value="year">{c.thisYear}</option>
        </select>
        <select value={payment} onChange={(e) => { setPayment(e.target.value); setPage(1); }} className={cn(inputClass, "w-auto")}>
          <option value="">{c.cash} / bKash / Nagad / {c.baki}</option>
          <option value="cash">{c.cash}</option>
          <option value="bkash">bKash</option>
          <option value="nagad">Nagad</option>
          <option value="baki">{c.baki}</option>
        </select>
        <label className="flex items-center gap-1 text-sm text-stone-600">{c.perPage}
          <select value={perPage} onChange={(e) => { setPerPage(Number(e.target.value)); setPage(1); }} className={cn(inputClass, "w-auto")}>
            {[5, 10, 20, 50].map((n) => <option key={n} value={n}>{formatNumber(n)}</option>)}
          </select>
        </label>
      </div>

      {salesQuery.isLoading ? <p className="py-10 text-center text-stone-600">{t.common.loading}</p>
      : (salesQuery.data?.items.length ?? 0) === 0 ? (
        <p className="rounded-lg border-2 border-dashed border-emerald-200 bg-emerald-50/50 px-4 py-10 text-center font-semibold text-stone-700">{c.noSales}</p>
      ) : (
        <ul className="space-y-2">
          {salesQuery.data?.items.map((sale) => (
            <li key={`${sale.source}-${sale.id}`} tabIndex={0} role="button" onClick={() => setDetail(sale)}
              onKeyDown={(e) => { if (e.key === "Enter") setDetail(sale); }}
              className="flex cursor-pointer flex-wrap items-center gap-3 rounded-lg border border-emerald-900/10 bg-white p-3 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:bg-emerald-50/70 hover:shadow-md active:scale-[0.99]">
              {sale.productImage ? <Image src={sale.productImage} alt="" width={48} height={48} unoptimized className="h-11 w-11 rounded-lg object-cover" /> : null}
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold text-stone-900">
                  {sale.productName} <span className="text-stone-500">× {formatNumber(sale.quantity)}</span>
                </span>
                <span className="block text-xs text-stone-600">
                  {sale.source === "counter" ? c.counter : c.online}
                  {sale.buyerName ? ` · ${sale.buyerName}` : ""}
                  {sale.location ? ` · ${sale.location}` : ""}
                  {" · "}{new Date(sale.createdAt).toLocaleString(language === "bn" ? "bn-BD" : "en-GB")}
                </span>
              </span>
              <span className="rounded-lg bg-teal-50 px-2 py-0.5 text-xs font-bold text-teal-800">{payLabel(sale.paymentMethod)}</span>
              <span className="font-extrabold text-emerald-800">৳{formatNumber(sale.totalPrice)}</span>
            </li>
          ))}
        </ul>
      )}

      {(salesQuery.data?.total ?? 0) > 0 ? (
        <div className="flex items-center justify-center gap-2 text-sm">
          <button type="button" disabled={page <= 1} onClick={() => setPage(page - 1)} className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 font-semibold disabled:opacity-40">‹</button>
          <span>{formatNumber(page)} / {formatNumber(Math.max(1, Math.ceil((salesQuery.data?.total ?? 0) / perPage)))}</span>
          <button type="button" disabled={page * perPage >= (salesQuery.data?.total ?? 0)} onClick={() => setPage(page + 1)} className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 font-semibold disabled:opacity-40">›</button>
        </div>
      ) : null}

      {detail ? (
        <CentreModal open kind="info" title={detail.productName}
          message={[
            `${detail.source === "counter" ? c.counter : c.online} · ${payLabel(detail.paymentMethod)}${detail.paymentTrxId ? ` · TrxID: ${detail.paymentTrxId}` : ""}`,
            `${c.quantity}: ${formatNumber(detail.quantity)} · ${c.total}: ৳${formatNumber(detail.totalPrice)}`,
            detail.buyerName ?? "", detail.location ?? "",
            new Date(detail.createdAt).toLocaleString(language === "bn" ? "bn-BD" : "en-GB"),
          ].filter(Boolean).join("\n")}
          onClose={() => setDetail(null)}
          actions={[{ label: t.createForms.modalOk, primary: true, onClick: () => setDetail(null) }]} />
      ) : null}
      {notice ? (
        <CentreModal open kind="info" title={c.addSale} message={notice}
          onClose={() => setNotice(null)}
          actions={[{ label: t.createForms.modalOk, primary: true, onClick: () => setNotice(null) }]} />
      ) : null}
    </div>
  );
}
