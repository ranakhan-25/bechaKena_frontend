"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Image from "next/image";
import { useState } from "react";

import { CentreModal } from "@/components/ui/centre-modal";
import { publicService } from "@/lib/api/project-api";
import { useLanguage, localizeNumber } from "@/lib/i18n/language-context";
import { cn } from "@/lib/utils/cn";

/** স্টক page (user rule, 2026-12-16): summary, list, stock-in/adjust. */
export function StockSection() {
  const { language, t } = useLanguage();
  const c = t.compareBuy;
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(5);
  const [search, setSearch] = useState("");
  const [stock, setStock] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const [deltas, setDeltas] = useState<Record<string, string>>({});

  const { data, isLoading } = useQuery({
    queryKey: ["my-stock", page, perPage, search, stock],
    queryFn: () => publicService.myStock({ page, perPage, search, stock }),
    retry: false,
  });
  const adjust = useMutation({
    mutationFn: ({ id, delta }: { id: string; delta: number }) => publicService.adjustStock(id, delta),
    onSuccess: () => {
      setNotice(c.saved);
      void queryClient.invalidateQueries({ queryKey: ["my-stock"] });
    },
    onError: () => setNotice(t.common.serverUnreachable),
  });
  const summary = data?.summary;
  const pages = Math.max(1, Math.ceil((data?.total ?? 0) / perPage));
  const selectClass = "rounded-lg border border-stone-300 bg-white px-2 py-2 text-sm";
  const badge = (qty: number) => qty <= 0
    ? <span className="rounded-lg bg-rose-100 px-2 py-0.5 text-xs font-bold text-rose-700">{c.stockOut}</span>
    : qty <= 5
      ? <span className="rounded-lg bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-800">{c.lowStock}</span>
      : <span className="rounded-lg bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-800">{c.inStock}</span>;

  return (
    <div>
      {summary ? (
        <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[[c.totalProducts, summary.totalProducts, "bg-teal-50 text-teal-800"],
            [c.inStock, summary.inStock, "bg-emerald-50 text-emerald-800"],
            [c.lowStock, summary.lowStock, "bg-amber-50 text-amber-800"],
            [c.stockOut, summary.stockOut, "bg-rose-50 text-rose-800"]].map(([label, value, cls]) => (
            <span key={label as string} className={cn("rounded-lg px-3 py-3 text-center", cls as string)}>
              <span className="block text-xl font-extrabold">{localizeNumber(value as number, language)}</span>
              <span className="block text-xs font-semibold">{label}</span>
            </span>
          ))}
        </div>
      ) : null}
      <div className="flex flex-wrap gap-2">
        <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          placeholder={c.searchStock} className={cn(selectClass, "min-w-40 flex-1")} />
        <select value={stock} onChange={(e) => { setStock(e.target.value); setPage(1); }} className={selectClass}>
          <option value="">{c.allStock}</option>
          <option value="in">{c.inStock}</option>
          <option value="low">{c.lowStock}</option>
          <option value="out">{c.stockOut}</option>
        </select>
        <label className="flex shrink-0 items-center gap-1 whitespace-nowrap text-sm text-stone-600">{c.perPage}
          <select value={perPage} onChange={(e) => { setPerPage(Number(e.target.value)); setPage(1); }} className={selectClass}>
            {[5, 10, 20, 50].map((n) => <option key={n} value={n}>{localizeNumber(n, language)}</option>)}
          </select>
        </label>
      </div>
      {isLoading ? <p className="py-10 text-center text-stone-600">{t.common.loading}</p>
      : (data?.items.length ?? 0) === 0 ? (
        <p className="mt-4 rounded-lg border-2 border-dashed border-teal-200 bg-teal-50/50 px-4 py-10 text-center font-semibold text-stone-700">{c.noStock}</p>
      ) : (
        <ul className="mt-4 space-y-2">
          {data?.items.map((item) => (
            <li key={item.id} className="flex flex-wrap items-center gap-3 rounded-lg border border-teal-900/10 bg-white p-3 shadow-sm transition duration-300 hover:bg-teal-50/70 hover:shadow-md">
              {item.image ? <Image src={item.image} alt="" width={56} height={56} unoptimized className="h-12 w-12 rounded-lg object-cover" /> : null}
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold text-stone-900">{item.name}</span>
                <span className="block text-xs text-stone-600">
                  {item.category}
                  {item.variants.length ? ` · ${item.variants.map((v) => [v.size, v.colour].filter(Boolean).join("/")).join(", ")}` : ""}
                </span>
              </span>
              {badge(item.stockQuantity)}
              <span className="text-sm font-bold">{c.stock}: {localizeNumber(item.stockQuantity, language)}</span>
              <span className="flex items-center gap-1">
                <input type="number" value={deltas[item.id] ?? ""} placeholder="+/-"
                  onChange={(e) => setDeltas({ ...deltas, [item.id]: e.target.value })}
                  className="w-20 rounded-lg border border-stone-300 px-2 py-1.5 text-sm" aria-label={c.adjust} />
                <button type="button" disabled={adjust.isPending}
                  onClick={() => adjust.mutate({ id: item.id, delta: Number(deltas[item.id] || 0) })}
                  className="rounded-lg bg-gradient-to-r from-teal-700 to-emerald-600 px-3 py-1.5 text-sm font-bold text-white transition hover:-translate-y-0.5 disabled:opacity-50">
                  {c.stockIn}
                </button>
              </span>
            </li>
          ))}
        </ul>
      )}
      {(data?.total ?? 0) > 0 ? (
        <div className="mt-4 flex items-center justify-center gap-2 text-sm">
          <button type="button" disabled={page <= 1} onClick={() => setPage(page - 1)} className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 font-semibold disabled:opacity-40">‹</button>
          <span>{localizeNumber(page, language)} / {localizeNumber(pages, language)}</span>
          <button type="button" disabled={page >= pages} onClick={() => setPage(page + 1)} className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 font-semibold disabled:opacity-40">›</button>
        </div>
      ) : null}
      {notice ? (
        <CentreModal open kind="info" onClose={() => setNotice(null)} title={c.saved}
          message={notice}
          actions={[{ label: t.createForms.modalOk, primary: true, onClick: () => setNotice(null) }]} />
      ) : null}
    </div>
  );
}
