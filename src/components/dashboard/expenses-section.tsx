"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Image from "next/image";
import { useState } from "react";

import { CentreModal } from "@/components/ui/centre-modal";
import { Calculator } from "@/components/ui/calculator";
import { expenseService, publicService, type ExpenseRow } from "@/lib/api/project-api";
import { useLanguage } from "@/lib/i18n/language-context";
import { cn } from "@/lib/utils/cn";

const CATEGORIES = ["product_purchase", "rent", "salary", "transport", "electricity", "other"] as const;

/** খরচ page (user rule, 2026-12-16) + shared calculator reuse. */
export function ExpensesSection() {
  const { t, language, formatNumber } = useLanguage();
  const c = t.compareBuy;
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(5);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [period, setPeriod] = useState("");
  const [detail, setDetail] = useState<ExpenseRow | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    category: "other", amount: "", expenseDate: new Date().toISOString().slice(0, 10),
    description: "", productId: "", paymentMethod: "cash",
  });

  const query = useQuery({
    queryKey: ["my-expenses", page, perPage, search, category, period],
    queryFn: () => expenseService.list({ page, perPage, search, category, period }),
    retry: false,
  });
  const productsQuery = useQuery({
    queryKey: ["my-products-for-expense"],
    queryFn: () => publicService.myProducts({ page: 1, perPage: 50 }),
    enabled: showForm, retry: false,
  });
  const invalidate = () => void queryClient.invalidateQueries({ queryKey: ["my-expenses"] });
  const create = useMutation({
    mutationFn: () => expenseService.create({
      category: form.category, amount: Number(form.amount) || 0,
      expenseDate: form.expenseDate, description: form.description || undefined,
      productId: form.productId || undefined, paymentMethod: form.paymentMethod,
    }),
    onSuccess: () => { setShowForm(false); setNotice(c.saved); invalidate(); },
    onError: (error) => setNotice(error instanceof Error ? error.message : c.saved),
  });
  const remove = useMutation({
    mutationFn: (id: string) => expenseService.remove(id),
    onSuccess: () => { setDetail(null); invalidate(); },
    onError: (error) => setNotice(error instanceof Error ? error.message : c.saved),
  });
  const catLabel = (key: string) => ({
    product_purchase: c.expProductPurchase, rent: c.expRent, salary: c.expSalary,
    transport: c.expTransport, electricity: c.expElectricity, other: c.expOther,
  } as Record<string, string>)[key] ?? key;
  const summary = query.data?.summary;
  const inputClass = "w-full rounded-lg border border-stone-300 bg-white px-2 py-2 text-sm";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <Calculator />
        <button type="button" onClick={() => setShowForm(!showForm)}
          className="ml-auto rounded-lg bg-gradient-to-r from-rose-700 via-orange-600 to-amber-600 px-5 py-2.5 text-sm font-bold text-white shadow transition hover:-translate-y-0.5 hover:shadow-lg active:scale-95 sm:text-base">
          + {c.addExpense}
        </button>
      </div>

      {showForm ? (
        <section className="grid gap-2 rounded-lg border border-rose-100 bg-rose-50/60 p-3 sm:grid-cols-3 sm:p-4">
          <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className={inputClass}>
            {CATEGORIES.map((key) => <option key={key} value={key}>{catLabel(key)}</option>)}
          </select>
          <input type="number" min={0} value={form.amount} placeholder={c.expenseAmount}
            onChange={(e) => setForm({ ...form, amount: e.target.value })} className={inputClass} />
          <input type="date" value={form.expenseDate}
            onChange={(e) => setForm({ ...form, expenseDate: e.target.value })} className={inputClass} />
          <input value={form.description} placeholder={c.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })} className={inputClass} />
          <select value={form.productId} onChange={(e) => setForm({ ...form, productId: e.target.value })} className={inputClass}>
            <option value="">{c.selectProduct} ({language === "bn" ? "ঐচ্ছিক" : "optional"})</option>
            {((productsQuery.data?.items ?? []) as Array<{ id: string; name: string }>).map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
          <select value={form.paymentMethod} onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })} className={inputClass}>
            <option value="cash">{c.cash}</option>
            <option value="bkash">bKash</option>
            <option value="nagad">Nagad</option>
            <option value="baki">{c.baki}</option>
          </select>
          <button type="button" disabled={create.isPending || !form.amount}
            onClick={() => create.mutate()}
            className="rounded-lg bg-gradient-to-r from-rose-700 via-orange-600 to-amber-600 px-6 py-2.5 font-bold text-white shadow transition hover:-translate-y-0.5 disabled:opacity-50 sm:col-span-3">
            + {c.addExpense}
          </button>
        </section>
      ) : null}

      {summary ? (
        <>
          <div className="grid grid-cols-3 gap-2">
            {[[c.today, summary.today, "bg-rose-50 text-rose-800"],
              [c.thisMonth, summary.month, "bg-orange-50 text-orange-800"],
              [c.thisYear, summary.year, "bg-amber-50 text-amber-800"]].map(([label, value, cls]) => (
              <span key={label as string} className={cn("rounded-lg px-3 py-3 text-center", cls as string)}>
                <span className="block text-xs font-bold">{label as string}</span>
                <span className="block text-lg font-extrabold sm:text-xl">৳{formatNumber(value as number)}</span>
              </span>
            ))}
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            <section className="rounded-lg border border-orange-100 bg-orange-50/50 p-3">
              <h3 className="text-sm font-bold text-stone-800">{c.byCategory}</h3>
              {Object.entries(summary.byCategory).length === 0
                ? <p className="mt-1 text-sm text-stone-500">৳{formatNumber(0)}</p>
                : Object.entries(summary.byCategory).map(([key, value]) => (
                  <p key={key} className="mt-1 flex justify-between text-sm">
                    <span>{catLabel(key)}</span><span className="font-bold">৳{formatNumber(value)}</span>
                  </p>))}
            </section>
            <section className="rounded-lg border border-teal-100 bg-teal-50/50 p-3">
              <h3 className="text-sm font-bold text-stone-800">{c.byProduct}</h3>
              {Object.entries(summary.byProduct).length === 0
                ? <p className="mt-1 text-sm text-stone-500">৳{formatNumber(0)}</p>
                : Object.entries(summary.byProduct).map(([name, value]) => (
                  <p key={name} className="mt-1 flex justify-between text-sm">
                    <span className="truncate">{name}</span><span className="font-bold">৳{formatNumber(value)}</span>
                  </p>))}
            </section>
          </div>
        </>
      ) : null}

      <div className="flex flex-wrap gap-2">
        <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          placeholder={c.searchOrder} className={cn(inputClass, "min-w-40 flex-1")} />
        <select value={category} onChange={(e) => { setCategory(e.target.value); setPage(1); }} className={cn(inputClass, "w-auto")}>
          <option value="">{c.allCategories}</option>
          {CATEGORIES.map((key) => <option key={key} value={key}>{catLabel(key)}</option>)}
        </select>
        <select value={period} onChange={(e) => { setPeriod(e.target.value); setPage(1); }} className={cn(inputClass, "w-auto")}>
          <option value="">{c.thisYear}</option>
          <option value="today">{c.today}</option>
          <option value="month">{c.thisMonth}</option>
          <option value="year">{c.thisYear}</option>
        </select>
        <label className="flex items-center gap-1 text-sm text-stone-600">{c.perPage}
          <select value={perPage} onChange={(e) => { setPerPage(Number(e.target.value)); setPage(1); }} className={cn(inputClass, "w-auto")}>
            {[5, 10, 20, 50].map((n) => <option key={n} value={n}>{formatNumber(n)}</option>)}
          </select>
        </label>
      </div>

      {query.isLoading ? <p className="py-10 text-center text-stone-600">{t.common.loading}</p>
      : (query.data?.items.length ?? 0) === 0 ? (
        <p className="rounded-lg border-2 border-dashed border-rose-200 bg-rose-50/50 px-4 py-10 text-center font-semibold text-stone-700">{c.noExpenses}</p>
      ) : (
        <ul className="space-y-2">
          {query.data?.items.map((expense) => (
            <li key={expense.id} tabIndex={0} role="button" onClick={() => setDetail(expense)}
              onKeyDown={(e) => { if (e.key === "Enter") setDetail(expense); }}
              className="flex cursor-pointer flex-wrap items-center gap-3 rounded-lg border border-rose-900/10 bg-white p-3 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:bg-rose-50/70 hover:shadow-md active:scale-[0.99]">
              {expense.productImage ? <Image src={expense.productImage} alt="" width={48} height={48} unoptimized className="h-11 w-11 rounded-lg object-cover" /> : null}
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold text-stone-900">
                  {catLabel(expense.category)}{expense.productName ? ` · ${expense.productName}` : ""}
                </span>
                <span className="block text-xs text-stone-600">
                  {expense.expenseDate}{expense.description ? ` · ${expense.description}` : ""} · {expense.paymentMethod}
                </span>
              </span>
              <span className="font-extrabold text-rose-800">৳{formatNumber(expense.amount)}</span>
            </li>
          ))}
        </ul>
      )}

      {(query.data?.total ?? 0) > 0 ? (
        <div className="flex items-center justify-center gap-2 text-sm">
          <button type="button" disabled={page <= 1} onClick={() => setPage(page - 1)} className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 font-semibold disabled:opacity-40">‹</button>
          <span>{formatNumber(page)} / {formatNumber(Math.max(1, Math.ceil((query.data?.total ?? 0) / perPage)))}</span>
          <button type="button" disabled={page * perPage >= (query.data?.total ?? 0)} onClick={() => setPage(page + 1)} className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 font-semibold disabled:opacity-40">›</button>
        </div>
      ) : null}

      {detail ? (
        <CentreModal open kind="info" title={catLabel(detail.category)}
          message={[
            `৳${formatNumber(detail.amount)} · ${detail.expenseDate} · ${detail.paymentMethod}`,
            detail.productName ?? "", detail.description ?? "",
          ].filter(Boolean).join("\n")}
          onClose={() => setDetail(null)}
          actions={[
            { label: language === "bn" ? "মুছে ফেলুন" : "Delete", onClick: () => remove.mutate(detail.id) },
            { label: t.createForms.modalOk, primary: true, onClick: () => setDetail(null) },
          ]} />
      ) : null}
      {notice ? (
        <CentreModal open kind="info" title={c.addExpense} message={notice}
          onClose={() => setNotice(null)}
          actions={[{ label: t.createForms.modalOk, primary: true, onClick: () => setNotice(null) }]} />
      ) : null}
    </div>
  );
}
