"use client";

import Image from "next/image";
import Link from "next/link";
import {
  createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode,
} from "react";

import { CentreModal } from "@/components/ui/centre-modal";
import { GradientDefs } from "@/components/ui/gradient-defs";
import { routes } from "@/lib/constants/routes";
import { useLanguage } from "@/lib/i18n/language-context";
import { cn } from "@/lib/utils/cn";

/**
 * Compare system (user rule, 2026-12-16): every পণ্য/ব্যবসা/market
 * card has a compare icon beside share; same kind only, max 4,
 * sticky tray from 2 selected, side-by-side compare modal with
 * real fields only (no fake quality score), lowest price
 * highlighted. Selection persists in localStorage, no login.
 */
export type CompareKind = "products" | "businesses" | "markets";
export interface CompareItem {
  kind: CompareKind;
  id: string;
  name: string;
  imageUrl?: string;
  price?: number;
  wholesalePrice?: number;
  category?: string;
  businessName?: string;
  location?: string;
  stockQuantity?: number;
  description?: string;
  businessCount?: number;
}

const STORAGE_KEY = "bechakena.compare.v1";
const MAX_COMPARE = 4;

interface CompareState {
  items: CompareItem[];
  toggle: (item: CompareItem) => void;
  isSelected: (kind: CompareKind, id: string) => boolean;
  clear: () => void;
  remove: (id: string) => void;
}
const CompareContext = createContext<CompareState | null>(null);

export function useCompare(): CompareState {
  const ctx = useContext(CompareContext);
  if (!ctx) throw new Error("useCompare outside CompareProvider");
  return ctx;
}

export function CompareProvider({ children }: { children: ReactNode }) {
  const { t } = useLanguage();
  const c = t.compareBuy;
  const [items, setItems] = useState<CompareItem[]>(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as CompareItem[]) : [];
    } catch { return []; }
  });
  const [notice, setNotice] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items)); } catch { /* private mode */ }
  }, [items]);

  const toggle = useCallback((item: CompareItem) => {
    setItems((prev) => {
      if (prev.some((i) => i.id === item.id && i.kind === item.kind))
        return prev.filter((i) => !(i.id === item.id && i.kind === item.kind));
      if (prev.length && prev[0].kind !== item.kind) {
        setNotice(c.sameKindOnly);
        return prev;
      }
      if (prev.length >= MAX_COMPARE) {
        setNotice(c.maxFour);
        return prev;
      }
      return [...prev, item];
    });
  }, [c.maxFour, c.sameKindOnly]);

  const value = useMemo<CompareState>(() => ({
    items,
    toggle,
    isSelected: (kind, id) => items.some((i) => i.kind === kind && i.id === id),
    clear: () => setItems([]),
    remove: (id) => setItems((prev) => prev.filter((i) => i.id !== id)),
  }), [items, toggle]);

  const lowest = items.reduce<number | null>(
    (min, i) => (i.price != null && (min == null || i.price < min) ? i.price : min), null);

  const rows: Array<{ label: string; get: (i: CompareItem) => string; highlight?: (i: CompareItem) => boolean }> = [
    { label: c.price, get: (i: CompareItem) => (i.price != null ? `৳${i.price}` : "—"),
      highlight: (i: CompareItem) => i.price != null && i.price === lowest },
    { label: c.category, get: (i: CompareItem) => i.category ?? "—" },
    { label: c.business, get: (i: CompareItem) => i.businessName ?? "—" },
    { label: c.location, get: (i: CompareItem) => i.location ?? "—" },
    { label: c.stock, get: (i: CompareItem) => (i.stockQuantity == null ? "—" : i.stockQuantity > 0 ? `${c.inStock} (${i.stockQuantity})` : c.outOfStock) },
    { label: c.businessCount, get: (i: CompareItem) => (i.businessCount != null ? String(i.businessCount) : "—") },
    { label: c.description, get: (i: CompareItem) => i.description ?? "—" },
  ].filter((row) => items.some((i) => row.get(i) !== "—"));

  return (
    <CompareContext.Provider value={value}>
      {children}
      {items.length >= 2 ? (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-emerald-900/10 bg-white/95 shadow-lg backdrop-blur">
          <div className="mx-auto flex max-w-7xl items-center gap-2 overflow-x-auto px-3 py-2 sm:px-4">
            <span className="shrink-0 text-xs font-bold text-stone-700 sm:text-sm">
              {c.selected(String(items.length))}
            </span>
            {items.map((item) => (
              <span key={item.id} className="flex shrink-0 items-center gap-1.5 rounded-lg bg-emerald-50 px-2 py-1 text-xs font-semibold text-stone-800">
                {item.imageUrl ? (
                  <Image src={item.imageUrl} alt="" width={24} height={24} unoptimized className="h-6 w-6 rounded-lg object-cover" />
                ) : null}
                <Link href={routes.shopDetails(item.kind, item.id)}
                  className="max-w-24 truncate font-bold text-emerald-800 underline decoration-emerald-300 underline-offset-2">
                  {item.name}
                </Link>
                <button type="button" aria-label={`${c.remove}: ${item.name}`}
                  onClick={() => value.remove(item.id)} className="font-bold text-red-700">×</button>
              </span>
            ))}
            <button type="button" onClick={() => setOpen(true)}
              className="ml-auto shrink-0 rounded-lg bg-gradient-to-r from-emerald-700 via-teal-600 to-amber-600 px-4 py-2 text-sm font-bold text-white shadow">
              {c.compareNow}
            </button>
            <button type="button" onClick={value.clear}
              className="shrink-0 rounded-lg border border-stone-300 px-3 py-2 text-sm font-semibold text-stone-700">
              {c.clearAll}
            </button>
          </div>
        </div>
      ) : null}
      {notice ? (
        <CentreModal open kind="info" title={c.compare} message={notice}
          onClose={() => setNotice(null)}
          actions={[{ label: t.createForms.modalOk, primary: true, onClick: () => setNotice(null) }]} />
      ) : null}
      {open && items.length >= 2 ? (
        <CentreModal open kind="info" title={c.compare} message={c.selected(String(items.length))}
          onClose={() => setOpen(false)}
          actions={[{ label: t.createForms.modalOk, primary: true, onClick: () => setOpen(false) }]}>
          <div className="mt-4 overflow-x-auto text-left">
            <table className="w-full min-w-[520px] border-collapse text-xs sm:text-sm">
              <thead>
                <tr>
                  <th className="p-2" />
                  {items.map((item) => (
                    <th key={item.id} className="min-w-32 p-2 align-top">
                      {item.imageUrl ? (
                        <Image src={item.imageUrl} alt="" width={160} height={110} unoptimized
                          className="mb-1.5 h-20 w-full rounded-lg object-cover" />
                      ) : null}
                      <Link href={routes.shopDetails(item.kind, item.id)}
                        onClick={() => setOpen(false)}
                        className="block font-bold text-emerald-800 underline decoration-emerald-300 underline-offset-2">
                        {item.name}
                      </Link>
                      <button type="button" onClick={() => value.remove(item.id)}
                        className="mt-1 text-xs font-semibold text-red-700">{c.remove}</button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.label} className="border-t border-stone-200">
                    <td className="p-2 font-semibold text-stone-500">{row.label}</td>
                    {items.map((item) => (
                      <td key={item.id} className={cn("p-2 text-stone-800",
                        row.highlight?.(item) ? "rounded-lg bg-emerald-100 font-bold text-emerald-900" : null)}>
                        {row.get(item)}
                        {row.highlight?.(item) ? <span className="block text-[11px]">{c.lowestPrice}</span> : null}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CentreModal>
      ) : null}
    </CompareContext.Provider>
  );
}

export function CompareIconButton({ item }: { item: CompareItem }) {
  const { t } = useLanguage();
  const { toggle, isSelected } = useCompare();
  const selected = isSelected(item.kind, item.id);
  const label = selected ? t.compareBuy.removeCompare : t.compareBuy.addCompare;
  return (
    <button type="button" aria-label={`${label}: ${item.name}`} aria-pressed={selected} title={label}
      onClick={(event) => { event.stopPropagation(); toggle(item); }}
      className={cn(
        "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border shadow-sm transition active:scale-95 motion-reduce:transition-none",
        selected
          ? "border-transparent bg-gradient-to-br from-emerald-700 via-teal-600 to-amber-600 text-white"
          : "border-emerald-900/15 bg-white hover:border-emerald-300",
      )}>
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" strokeWidth="2"
        strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5"
        stroke={selected ? "currentColor" : "url(#compare-icon-gradient)"}>
        <GradientDefs id="compare-icon-gradient" />
        <path d="M8 3v18M16 3v18M8 7l-3 3 3 3M16 11l3 3-3 3" />
      </svg>
    </button>
  );
}
