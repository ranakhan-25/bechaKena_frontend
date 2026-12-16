"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { CentreModal } from "@/components/ui/centre-modal";
import { Calculator } from "@/components/ui/calculator";
import { bakiService } from "@/lib/api/project-api";
import { useLanguage } from "@/lib/i18n/language-context";
import { cn } from "@/lib/utils/cn";

/**
 * ক্রেতার বাকির খাতা (user rule, 2026-12-16): all customers,
 * default 5 per page + pagination/search/filter, details with
 * append-only ledger, calculator. Details update only when
 * admin ticked baki.customer.update (default off).
 */
export function BakiSection() {
  const { t, language, formatNumber } = useLanguage();
  const c = t.compareBuy;
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(5);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "", location: "" });
  const [entry, setEntry] = useState({ type: "due" as "due" | "payment", amount: "", description: "" });
  const [edit, setEdit] = useState({ name: "", phone: "", location: "" });

  const query = useQuery({
    queryKey: ["baki-customers", page, perPage, search, filter],
    queryFn: () => bakiService.customers({ page, perPage, search, filter }),
    retry: false,
  });
  const detailsQuery = useQuery({
    queryKey: ["baki-details", selectedId],
    queryFn: () => bakiService.details(selectedId as string),
    enabled: Boolean(selectedId), retry: false,
  });
  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ["baki-customers"] });
    void queryClient.invalidateQueries({ queryKey: ["baki-details"] });
  };
  const createCustomer = useMutation({
    mutationFn: () => bakiService.createCustomer({
      name: form.name, phone: form.phone || undefined, location: form.location || undefined,
    }),
    onSuccess: () => { setShowForm(false); setNotice(c.saved); invalidate(); },
    onError: (error) => setNotice(error instanceof Error ? error.message : c.saved),
  });
  const addEntry = useMutation({
    mutationFn: () => bakiService.addEntry(selectedId as string, {
      type: entry.type, amount: Number(entry.amount) || 0,
      description: entry.description || undefined,
    }),
    onSuccess: () => { setEntry({ type: "due", amount: "", description: "" }); invalidate(); },
    onError: (error) => setNotice(error instanceof Error ? error.message : c.saved),
  });
  const updateCustomer = useMutation({
    mutationFn: () => bakiService.updateCustomer(selectedId as string, {
      name: edit.name || undefined, phone: edit.phone || undefined,
      location: edit.location || undefined,
    }),
    onSuccess: () => { setNotice(c.saved); invalidate(); },
    onError: (error) => setNotice(error instanceof Error ? error.message : c.noUpdatePermission),
  });
  const details = detailsQuery.data;
  const inputClass = "w-full rounded-lg border border-stone-300 bg-white px-2 py-2 text-sm";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <Calculator />
        <button type="button" onClick={() => setShowForm(!showForm)}
          className="ml-auto rounded-lg bg-gradient-to-r from-indigo-700 via-blue-600 to-teal-600 px-5 py-2.5 text-sm font-bold text-white shadow transition hover:-translate-y-0.5 hover:shadow-lg active:scale-95 sm:text-base">
          + {c.addBakiCustomer}
        </button>
      </div>

      {showForm ? (
        <section className="grid gap-2 rounded-lg border border-indigo-100 bg-indigo-50/60 p-3 sm:grid-cols-3 sm:p-4">
          <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder={c.buyerLabel} className={inputClass} />
          <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder={c.buyerPhone} className={inputClass} />
          <input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })}
            placeholder={c.location} className={inputClass} />
          <button type="button" disabled={createCustomer.isPending || !form.name}
            onClick={() => createCustomer.mutate()}
            className="rounded-lg bg-gradient-to-r from-indigo-700 via-blue-600 to-teal-600 px-6 py-2.5 font-bold text-white shadow transition hover:-translate-y-0.5 disabled:opacity-50 sm:col-span-3">
            + {c.addBakiCustomer}
          </button>
        </section>
      ) : null}

      {query.data?.summary ? (
        <div className="grid grid-cols-2 gap-2">
          <span className="rounded-lg bg-indigo-50 px-3 py-3 text-center text-indigo-800">
            <span className="block text-xs font-bold">{c.totalDue}</span>
            <span className="block text-xl font-extrabold">৳{formatNumber(query.data.summary.totalDue)}</span>
          </span>
          <span className="rounded-lg bg-blue-50 px-3 py-3 text-center text-blue-800">
            <span className="block text-xs font-bold">{c.customersWithDue}</span>
            <span className="block text-xl font-extrabold">{formatNumber(query.data.summary.customersWithDue)}</span>
          </span>
        </div>
      ) : null}

      <div className="flex flex-wrap gap-2">
        <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          placeholder={c.searchOrder} className={cn(inputClass, "min-w-40 flex-1")} />
        <select value={filter} onChange={(e) => { setFilter(e.target.value); setPage(1); }} className={cn(inputClass, "w-auto")}>
          <option value="">{c.allStatus}</option>
          <option value="due">{c.dueFilter}</option>
          <option value="cleared">{c.clearedFilter}</option>
        </select>
        <label className="flex items-center gap-1 text-sm text-stone-600">{c.perPage}
          <select value={perPage} onChange={(e) => { setPerPage(Number(e.target.value)); setPage(1); }} className={cn(inputClass, "w-auto")}>
            {[5, 10, 20, 50].map((n) => <option key={n} value={n}>{formatNumber(n)}</option>)}
          </select>
        </label>
      </div>

      {query.isLoading ? <p className="py-10 text-center text-stone-600">{t.common.loading}</p>
      : (query.data?.items.length ?? 0) === 0 ? (
        <p className="rounded-lg border-2 border-dashed border-indigo-200 bg-indigo-50/50 px-4 py-10 text-center font-semibold text-stone-700">{c.noBakiCustomers}</p>
      ) : (
        <ul className="space-y-2">
          {query.data?.items.map((customer) => (
            <li key={customer.id} tabIndex={0} role="button" onClick={() => setSelectedId(customer.id)}
              onKeyDown={(e) => { if (e.key === "Enter") setSelectedId(customer.id); }}
              className="flex cursor-pointer flex-wrap items-center gap-3 rounded-lg border border-indigo-900/10 bg-white p-3 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:bg-indigo-50/70 hover:shadow-md active:scale-[0.99]">
              <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-600 to-teal-500 text-lg font-extrabold text-white">
                {customer.name.charAt(0)}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold text-stone-900">{customer.name}</span>
                <span className="block text-xs text-stone-600">
                  {[customer.phone, customer.location].filter(Boolean).join(" · ")}
                  {customer.lastTransactionAt
                    ? ` · ${new Date(customer.lastTransactionAt).toLocaleDateString(language === "bn" ? "bn-BD" : "en-GB")}` : ""}
                </span>
              </span>
              <span className={cn("font-extrabold", customer.balance > 0 ? "text-rose-700" : "text-emerald-700")}>
                ৳{formatNumber(customer.balance)}
              </span>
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

      {selectedId && details ? (
        <section className="rounded-lg border border-indigo-100 bg-indigo-50/50 p-3 sm:p-4">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base font-extrabold text-stone-900">{details.name}</h3>
            <span className="text-sm text-stone-600">{[details.phone, details.location].filter(Boolean).join(" · ")}</span>
            <span className="ml-auto font-extrabold text-indigo-800">{c.balance}: ৳{formatNumber(details.balance)}</span>
            <button type="button" onClick={() => setSelectedId(null)}
              className="rounded-lg border border-stone-300 bg-white px-2 py-1 text-sm font-bold">✕</button>
          </div>

          {details.canUpdateDetails ? (
            <div className="mt-3 grid gap-2 sm:grid-cols-4">
              <input value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })}
                placeholder={details.name} className={inputClass} />
              <input value={edit.phone} onChange={(e) => setEdit({ ...edit, phone: e.target.value })}
                placeholder={details.phone ?? c.buyerPhone} className={inputClass} />
              <input value={edit.location} onChange={(e) => setEdit({ ...edit, location: e.target.value })}
                placeholder={details.location ?? c.location} className={inputClass} />
              <button type="button" disabled={updateCustomer.isPending}
                onClick={() => updateCustomer.mutate()}
                className="rounded-lg bg-gradient-to-r from-indigo-700 to-blue-600 px-4 py-2 text-sm font-bold text-white transition hover:-translate-y-0.5 disabled:opacity-50">
                {c.updateDetails}
              </button>
            </div>
          ) : (
            <p className="mt-2 text-xs font-semibold text-stone-500">{c.noUpdatePermission}</p>
          )}

          <div className="mt-3 grid gap-2 sm:grid-cols-4">
            <select value={entry.type} onChange={(e) => setEntry({ ...entry, type: e.target.value as "due" | "payment" })} className={inputClass}>
              <option value="due">{c.addDue}</option>
              <option value="payment">{c.addPayment}</option>
            </select>
            <input type="number" min={0} value={entry.amount} placeholder={c.expenseAmount}
              onChange={(e) => setEntry({ ...entry, amount: e.target.value })} className={inputClass} />
            <input value={entry.description} placeholder={c.description}
              onChange={(e) => setEntry({ ...entry, description: e.target.value })} className={inputClass} />
            <button type="button" disabled={addEntry.isPending || !entry.amount}
              onClick={() => addEntry.mutate()}
              className="rounded-lg bg-gradient-to-r from-emerald-700 to-teal-600 px-4 py-2 text-sm font-bold text-white transition hover:-translate-y-0.5 disabled:opacity-50">
              + {entry.type === "due" ? c.addDue : c.addPayment}
            </button>
          </div>

          <ul className="mt-3 space-y-1.5">
            {details.entries.map((e) => (
              <li key={e.id} className="flex flex-wrap items-center gap-2 rounded-lg bg-white px-3 py-2 text-sm shadow-sm transition hover:bg-indigo-50/70">
                <span className={cn("rounded-lg px-2 py-0.5 text-xs font-bold",
                  e.type === "payment" ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800")}>
                  {e.type === "payment" ? c.addPayment : c.addDue}
                </span>
                <span className="font-bold">৳{formatNumber(e.amount)}</span>
                {e.description ? <span className="text-stone-600">{e.description}</span> : null}
                {e.flagged ? <span className="text-xs font-bold text-amber-700">⚠</span> : null}
                <span className="ml-auto text-xs text-stone-500">
                  {new Date(e.createdAt).toLocaleString(language === "bn" ? "bn-BD" : "en-GB")}
                  {" · "}{c.balance}: ৳{formatNumber(e.balanceAfter)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {notice ? (
        <CentreModal open kind="info" title={c.addBakiCustomer} message={notice}
          onClose={() => setNotice(null)}
          actions={[{ label: t.createForms.modalOk, primary: true, onClick: () => setNotice(null) }]} />
      ) : null}
    </div>
  );
}
