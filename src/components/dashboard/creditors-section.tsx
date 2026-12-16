"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { CentreModal } from "@/components/ui/centre-modal";
import { Calculator } from "@/components/ui/calculator";
import { creditorService } from "@/lib/api/project-api";
import { useLanguage } from "@/lib/i18n/language-context";
import { cn } from "@/lib/utils/cn";

/**
 * পাওনাদার page (user rule, 2026-12-16): dates everywhere
 * (due date, settlement date, every entry date+time, bn
 * numerals), reason, call button, calculator, no messaging.
 */
export function CreditorsSection() {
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
  const [form, setForm] = useState({
    name: "", phone: "", location: "", reason: "", amount: "",
    dueDate: new Date().toISOString().slice(0, 10), settlementDate: "", description: "",
  });
  const [entry, setEntry] = useState({ type: "payment" as "due" | "payment", amount: "", description: "" });

  const query = useQuery({
    queryKey: ["creditors", page, perPage, search, filter],
    queryFn: () => creditorService.list({ page, perPage, search, filter }),
    retry: false,
  });
  const detailsQuery = useQuery({
    queryKey: ["creditor-details", selectedId],
    queryFn: () => creditorService.details(selectedId as string),
    enabled: Boolean(selectedId), retry: false,
  });
  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ["creditors"] });
    void queryClient.invalidateQueries({ queryKey: ["creditor-details"] });
  };
  const create = useMutation({
    mutationFn: () => creditorService.create({
      name: form.name, phone: form.phone || undefined, location: form.location || undefined,
      reason: form.reason, amount: Number(form.amount) || 0,
      dueDate: form.dueDate || undefined, settlementDate: form.settlementDate || undefined,
      description: form.description || undefined,
    }),
    onSuccess: () => { setShowForm(false); setNotice(c.saved); invalidate(); },
    onError: (error) => setNotice(error instanceof Error ? error.message : c.saved),
  });
  const addEntry = useMutation({
    mutationFn: () => creditorService.addEntry(selectedId as string, {
      type: entry.type, amount: Number(entry.amount) || 0,
      description: entry.description || undefined,
    }),
    onSuccess: () => { setEntry({ type: "payment", amount: "", description: "" }); invalidate(); },
    onError: (error) => setNotice(error instanceof Error ? error.message : c.saved),
  });
  const details = detailsQuery.data;
  const inputClass = "w-full rounded-lg border border-stone-300 bg-white px-2 py-2 text-sm";
  const fmtDate = (value: string | null) => value
    ? new Date(`${value}T00:00:00`).toLocaleDateString(language === "bn" ? "bn-BD" : "en-GB")
    : "—";
  const fmtDateTime = (value: string) =>
    new Date(value).toLocaleString(language === "bn" ? "bn-BD" : "en-GB");

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <Calculator />
        <button type="button" onClick={() => setShowForm(!showForm)}
          className="ml-auto rounded-lg bg-gradient-to-r from-purple-700 via-fuchsia-600 to-amber-600 px-5 py-2.5 text-sm font-bold text-white shadow transition hover:-translate-y-0.5 hover:shadow-lg active:scale-95 sm:text-base">
          + {c.addCreditor}
        </button>
      </div>

      {showForm ? (
        <section className="grid gap-2 rounded-lg border border-purple-100 bg-purple-50/60 p-3 sm:grid-cols-3 sm:p-4">
          <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder={c.buyerLabel} className={inputClass} />
          <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder={c.buyerPhone} className={inputClass} />
          <input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })}
            placeholder={c.location} className={inputClass} />
          <input value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })}
            placeholder={c.reason} className={inputClass} />
          <input type="number" min={0} value={form.amount} placeholder={c.expenseAmount}
            onChange={(e) => setForm({ ...form, amount: e.target.value })} className={inputClass} />
          <label className="text-xs font-semibold text-stone-600">{c.dueDate}
            <input type="date" value={form.dueDate}
              onChange={(e) => setForm({ ...form, dueDate: e.target.value })} className={inputClass} />
          </label>
          <label className="text-xs font-semibold text-stone-600">{c.settlementDate}
            <input type="date" value={form.settlementDate}
              onChange={(e) => setForm({ ...form, settlementDate: e.target.value })} className={inputClass} />
          </label>
          <input value={form.description} placeholder={c.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })} className={inputClass} />
          <button type="button" disabled={create.isPending || !form.name || !form.reason || !form.amount}
            onClick={() => create.mutate()}
            className="rounded-lg bg-gradient-to-r from-purple-700 via-fuchsia-600 to-amber-600 px-6 py-2.5 font-bold text-white shadow transition hover:-translate-y-0.5 disabled:opacity-50 sm:col-span-3">
            + {c.addCreditor}
          </button>
        </section>
      ) : null}

      {query.data?.summary ? (
        <div className="grid grid-cols-3 gap-2">
          {[[c.creditorCount, formatNumber(query.data.summary.creditorCount), "bg-purple-50 text-purple-800"],
            [c.totalPayable, `৳${formatNumber(query.data.summary.totalBalance)}`, "bg-fuchsia-50 text-fuchsia-800"],
            [c.settlingSoon, formatNumber(query.data.summary.settlingSoon), "bg-amber-50 text-amber-800"]].map(([label, value, cls]) => (
            <span key={label} className={cn("rounded-lg px-3 py-3 text-center", cls)}>
              <span className="block text-xs font-bold">{label}</span>
              <span className="block text-xl font-extrabold">{value}</span>
            </span>
          ))}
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
        <p className="rounded-lg border-2 border-dashed border-purple-200 bg-purple-50/50 px-4 py-10 text-center font-semibold text-stone-700">{c.noCreditors}</p>
      ) : (
        <ul className="space-y-2">
          {query.data?.items.map((creditor) => (
            <li key={creditor.id} tabIndex={0} role="button" onClick={() => setSelectedId(creditor.id)}
              onKeyDown={(e) => { if (e.key === "Enter") setSelectedId(creditor.id); }}
              className="flex cursor-pointer flex-wrap items-center gap-3 rounded-lg border border-purple-900/10 bg-white p-3 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:bg-purple-50/70 hover:shadow-md active:scale-[0.99]">
              <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-gradient-to-br from-purple-600 to-amber-500 text-lg font-extrabold text-white">
                {creditor.name.charAt(0)}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold text-stone-900">{creditor.name}</span>
                <span className="block text-xs text-stone-600">
                  {creditor.reason}
                  {creditor.phone ? ` · ${creditor.phone}` : ""}
                  {" · "}{c.dueDate}: {fmtDate(creditor.dueDate)}
                  {" · "}{c.settlementDate}: {fmtDate(creditor.settlementDate)}
                </span>
                <span className="block text-xs text-stone-500">
                  {c.paidSoFar}: ৳{formatNumber(creditor.totalPaid)}
                  {creditor.lastTransactionAt ? ` · ${fmtDateTime(creditor.lastTransactionAt)}` : ""}
                </span>
              </span>
              {creditor.phone ? (
                <a href={`tel:${creditor.phone}`} onClick={(e) => e.stopPropagation()}
                  className="rounded-lg bg-gradient-to-r from-emerald-700 to-teal-600 px-3 py-1.5 text-xs font-bold text-white transition hover:-translate-y-0.5">
                  📞 {c.call}
                </a>
              ) : null}
              <span className={cn("font-extrabold", creditor.balance > 0 ? "text-rose-700" : "text-emerald-700")}>
                ৳{formatNumber(creditor.balance)}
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
        <section className="rounded-lg border border-purple-100 bg-purple-50/50 p-3 sm:p-4">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base font-extrabold text-stone-900">{details.name}</h3>
            <span className="text-sm text-stone-600">
              {details.reason} · {c.dueDate}: {fmtDate(details.dueDate)} · {c.settlementDate}: {fmtDate(details.settlementDate)}
            </span>
            {details.phone ? (
              <a href={`tel:${details.phone}`}
                className="rounded-lg bg-gradient-to-r from-emerald-700 to-teal-600 px-3 py-1.5 text-xs font-bold text-white">📞 {c.call}</a>
            ) : null}
            <span className="ml-auto font-extrabold text-purple-800">{c.balance}: ৳{formatNumber(details.balance)}</span>
            <button type="button" onClick={() => setSelectedId(null)}
              className="rounded-lg border border-stone-300 bg-white px-2 py-1 text-sm font-bold">✕</button>
          </div>
          <div className="mt-3 grid gap-2 sm:grid-cols-4">
            <select value={entry.type} onChange={(e) => setEntry({ ...entry, type: e.target.value as "due" | "payment" })} className={inputClass}>
              <option value="payment">{c.addCreditorPayment}</option>
              <option value="due">{c.addDue}</option>
            </select>
            <input type="number" min={0} value={entry.amount} placeholder={c.expenseAmount}
              onChange={(e) => setEntry({ ...entry, amount: e.target.value })} className={inputClass} />
            <input value={entry.description} placeholder={c.description}
              onChange={(e) => setEntry({ ...entry, description: e.target.value })} className={inputClass} />
            <button type="button" disabled={addEntry.isPending || !entry.amount}
              onClick={() => addEntry.mutate()}
              className="rounded-lg bg-gradient-to-r from-emerald-700 to-teal-600 px-4 py-2 text-sm font-bold text-white transition hover:-translate-y-0.5 disabled:opacity-50">
              + {entry.type === "payment" ? c.addCreditorPayment : c.addDue}
            </button>
          </div>
          <ul className="mt-3 space-y-1.5">
            {details.entries.map((e) => (
              <li key={e.id} className="flex flex-wrap items-center gap-2 rounded-lg bg-white px-3 py-2 text-sm shadow-sm transition hover:bg-purple-50/70">
                <span className={cn("rounded-lg px-2 py-0.5 text-xs font-bold",
                  e.type === "payment" ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800")}>
                  {e.type === "payment" ? c.addCreditorPayment : c.addDue}
                </span>
                <span className="font-bold">৳{formatNumber(e.amount)}</span>
                {e.description ? <span className="text-stone-600">{e.description}</span> : null}
                <span className="ml-auto text-xs text-stone-500">
                  {fmtDateTime(e.createdAt)} · {c.balance}: ৳{formatNumber(e.balanceAfter)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {notice ? (
        <CentreModal open kind="info" title={c.addCreditor} message={notice}
          onClose={() => setNotice(null)}
          actions={[{ label: t.createForms.modalOk, primary: true, onClick: () => setNotice(null) }]} />
      ) : null}
    </div>
  );
}
