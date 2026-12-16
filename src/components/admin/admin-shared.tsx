"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

import { CentreModal, type CentreModalKind } from "@/components/ui/centre-modal";
import { isBackendNotReady, serverErrorMessage } from "@/lib/api/project-api";
import { useLanguage } from "@/lib/i18n/language-context";
import { cn } from "@/lib/utils/cn";

/**
 * Shared pieces for the admin full-control screens (user rules,
 * 2026-12-14): status badges, date formatting, and the centre-modal
 * confirm/result flow every destructive/status admin action uses —
 * confirmation before, success/error big centre modal after, never
 * a corner toast. Admin screens render only inside the admin
 * dashboard; the backend must still enforce the admin guard
 * server-side (src/types/admin.ts).
 */

export function formatAdminTime(value: string, language: "bn" | "en"): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString(language === "bn" ? "bn-BD" : "en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

const badgeStyles: Record<string, string> = {
  active: "bg-emerald-100 text-emerald-900",
  approved: "bg-emerald-100 text-emerald-900",
  pending: "bg-amber-100 text-amber-900",
  suspended: "bg-orange-100 text-orange-900",
  banned: "bg-rose-100 text-rose-900",
  rejected: "bg-rose-100 text-rose-900",
  deleted: "bg-stone-200 text-stone-700",
};

export function StatusBadge({ status, label }: { status: string; label: string }) {
  return (
    <span
      className={cn(
        "rounded-full px-2.5 py-1 text-xs font-semibold",
        badgeStyles[status] ?? "bg-stone-100 text-stone-700",
      )}
    >
      {label}
    </span>
  );
}

export const adminCardClass =
  "rounded-lg border border-emerald-900/10 bg-white p-3 shadow-sm sm:p-4";

export const adminActionClass =
  "rounded-lg border border-emerald-900/15 bg-white px-3 py-1.5 text-xs font-semibold text-stone-800 transition hover:border-emerald-300 hover:text-emerald-800 disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm";

export const adminPrimaryActionClass =
  "rounded-lg bg-gradient-to-r from-emerald-700 via-teal-600 to-amber-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm";

export const adminDangerActionClass =
  "rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm";

interface ConfirmState {
  message: string;
  action: () => Promise<unknown>;
  successMessage: string;
  onDone?: () => void | Promise<void>;
}

interface ResultState {
  kind: CentreModalKind;
  title: string;
  message: string;
}

/**
 * Confirm-then-run flow: ask() opens the big centre confirmation
 * modal; confirming runs the API call and shows the success/error
 * centre modal (honest backend-not-ready copy when the endpoint is
 * not live yet — never fake success).
 */
export function useAdminConfirm() {
  const { t } = useLanguage();
  const [confirm, setConfirm] = useState<ConfirmState | null>(null);
  const [result, setResult] = useState<ResultState | null>(null);
  const [running, setRunning] = useState(false);

  const showError = (error: unknown) =>
    setResult({
      kind: "error",
      title: t.createForms.modalErrorTitle,
      message: isBackendNotReady(error)
        ? t.adminManage.backendNotReady
        : (serverErrorMessage(error) ?? t.adminManage.actionFailed),
    });

  const showSuccess = (message: string) =>
    setResult({ kind: "success", title: t.createForms.modalSuccessTitle, message });

  const runConfirmed = async () => {
    if (!confirm) return;
    setRunning(true);
    try {
      await confirm.action();
      const { successMessage, onDone } = confirm;
      setConfirm(null);
      // Empty successMessage = caller shows its own result modal
      // (e.g. per-channel complaint message results).
      if (successMessage) showSuccess(successMessage);
      await onDone?.();
    } catch (error) {
      setConfirm(null);
      showError(error);
    } finally {
      setRunning(false);
    }
  };

  const modals: ReactNode = (
    <>
      {confirm ? (
        <CentreModal
          open
          kind="info"
          title={t.adminManage.confirmTitle}
          message={confirm.message}
          onClose={() => setConfirm(null)}
          actions={[
            {
              label: running ? t.common.loading : t.adminManage.confirmTitle,
              primary: true,
              onClick: () => void runConfirmed(),
            },
          ]}
        />
      ) : null}
      {result ? (
        <CentreModal
          open
          kind={result.kind}
          title={result.title}
          message={result.message}
          onClose={() => setResult(null)}
          actions={[
            {
              label: t.createForms.modalOk,
              primary: true,
              onClick: () => setResult(null),
            },
          ]}
        />
      ) : null}
    </>
  );

  return { ask: setConfirm, showSuccess, showError, modals };
}

/** Honest empty / backend-not-ready state for admin lists. */
export function AdminListState({
  isLoading,
  isError,
  error,
  isEmpty,
  emptyLabel,
  children,
}: {
  isLoading: boolean;
  isError: boolean;
  error: unknown;
  isEmpty: boolean;
  emptyLabel: string;
  children: ReactNode;
}) {
  const { t } = useLanguage();
  if (isLoading) {
    return <p className="py-8 text-center text-sm text-stone-500">{t.common.loading}</p>;
  }
  if (isError) {
    return (
      <p className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-center text-sm leading-relaxed text-amber-900">
        {isBackendNotReady(error)
          ? t.adminManage.backendNotReady
          : (serverErrorMessage(error) ?? t.adminManage.actionFailed)}
      </p>
    );
  }
  if (isEmpty) {
    return (
      <p className="rounded-lg border border-stone-200 bg-white p-4 text-center text-sm text-stone-600">
        {emptyLabel}
      </p>
    );
  }
  return <>{children}</>;
}

/**
 * Colour system for admin/dashboard lists (user rule, 2026-12-14:
 * pages must not look plain black-and-white). One consistent light
 * palette — emerald/teal/amber/blue gradients and soft tints — via
 * these shared classes/components so every list page inherits the
 * same colour language: gradient header panels, tinted table
 * headers, coloured badges/stat boxes, gradient primary buttons,
 * row hover tint, coloured active pagination. Light backgrounds
 * only, no black, readable dark text (never white-on-light).
 */
export const adminHeaderPanelClass =
  "relative overflow-hidden rounded-lg border border-emerald-900/10 bg-gradient-to-r from-emerald-50 via-teal-50 to-amber-50 p-3 shadow-sm sm:p-4 before:absolute before:inset-y-0 before:left-0 before:w-1.5 before:bg-gradient-to-b before:from-emerald-600 before:via-teal-500 before:to-amber-500";

export const adminGreenButtonClass =
  "inline-flex min-h-11 max-w-full items-center justify-center gap-1 whitespace-normal rounded-lg bg-gradient-to-r from-emerald-600 sm:min-h-10 via-teal-600 to-emerald-500 px-3.5 py-2 text-center text-xs font-semibold leading-snug text-white shadow-sm transition hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm";

export const adminBlueButtonClass =
  "inline-flex min-h-11 max-w-full items-center justify-center gap-1 whitespace-normal rounded-lg bg-gradient-to-r from-blue-700 sm:min-h-10 via-sky-600 to-teal-600 px-3.5 py-2 text-center text-xs font-semibold leading-snug text-white shadow-sm transition hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm";

/** Soft coloured square holding a gradient icon (header panels/rows). */
export function AdminIconSquare({
  children,
  tone = "emerald",
}: {
  children: ReactNode;
  tone?: "emerald" | "blue" | "amber" | "teal";
}) {
  const tones = {
    emerald: "bg-emerald-100/80 ring-emerald-200/70",
    blue: "bg-blue-100/80 ring-blue-200/70",
    amber: "bg-amber-100/80 ring-amber-200/70",
    teal: "bg-teal-100/80 ring-teal-200/70",
  } as const;
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ring-1 sm:h-11 sm:w-11",
        tones[tone],
      )}
    >
      {children}
    </span>
  );
}

/** Coloured stat box (users page totals etc.), real counts only. */
export function AdminStatBox({
  label,
  value,
  tone = "emerald",
}: {
  label: string;
  value: ReactNode;
  tone?: "emerald" | "blue" | "amber";
}) {
  const tones = {
    emerald: "from-emerald-50 to-teal-50 border-emerald-200/70 text-emerald-800",
    blue: "from-blue-50 to-sky-50 border-blue-200/70 text-blue-800",
    amber: "from-amber-50 to-orange-50 border-amber-200/70 text-amber-800",
  } as const;
  return (
    <div className={cn("rounded-lg border bg-gradient-to-br p-3 shadow-sm", tones[tone])}>
      <p className="text-[11px] font-semibold uppercase tracking-wide text-stone-500">{label}</p>
      <p
        className={cn(
          "mt-0.5 text-lg font-bold leading-tight sm:text-xl",
          tones[tone].split(" ").pop(),
        )}
      >
        {value}
      </p>
    </div>
  );
}

/** Coloured role/permission/location badge. */
export function AdminBadge({
  children,
  tone = "teal",
}: {
  children: ReactNode;
  tone?: "teal" | "blue" | "amber" | "emerald" | "rose" | "violet";
}) {
  const tones = {
    teal: "bg-teal-100 text-teal-900",
    blue: "bg-blue-100 text-blue-900",
    amber: "bg-amber-100 text-amber-900",
    emerald: "bg-emerald-100 text-emerald-900",
    rose: "bg-rose-100 text-rose-900",
    violet: "bg-violet-100 text-violet-900",
  } as const;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold",
        tones[tone],
      )}
    >
      {children}
    </span>
  );
}

/**
 * Three-dot (⋮) action menu (user rules, 2026-12-14): ALL row
 * actions live inside this dropdown on the row's side — never
 * spread out as separate buttons. The button itself is ONLY the
 * three dots — no card-like border/gradient/shadow square (user
 * feedback with screenshot); the invisible hit area stays large
 * enough to tap, hover/focus only tint the dots.
 *
 * The dropdown renders in a portal with fixed positioning so it
 * is never clipped by overflow-hidden table/list/card containers
 * and never falls below the screen: it flips upward when there
 * is not enough space below (e.g. a list with a single row, or
 * the last row of a page — where the delete item at the bottom
 * of the menu used to be cut off and invisible), clamps inside
 * the viewport, and scrolls internally only if the action list
 * itself is taller than the viewport. Closes on outside click,
 * Escape, or choosing an item. Items use adminMenuItemClass /
 * adminMenuDangerItemClass (full-width menu rows).
 */
export const adminMenuItemClass =
  "flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm font-medium text-stone-800 transition hover:bg-emerald-50 hover:text-emerald-900 disabled:cursor-not-allowed disabled:opacity-50";

export const adminMenuDangerItemClass =
  "flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm font-medium text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50";

const MENU_WIDTH = 224; // w-56
const MENU_GAP = 6;
const VIEWPORT_MARGIN = 8;

export function ActionMenu({
  label,
  children,
}: {
  /** Accessible name, e.g. "অ্যাকশন মেনু: <name>". */
  label: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState<{ top: number; left: number; maxHeight: number } | null>(
    null,
  );
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const place = useCallback(() => {
    const button = buttonRef.current;
    const menu = menuRef.current;
    if (!button || !menu) return;
    const rect = button.getBoundingClientRect();
    const menuHeight = menu.scrollHeight;
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const maxHeight = Math.max(120, viewportHeight - VIEWPORT_MARGIN * 2);
    const height = Math.min(menuHeight, maxHeight);
    const spaceBelow = viewportHeight - rect.bottom - MENU_GAP - VIEWPORT_MARGIN;
    const spaceAbove = rect.top - MENU_GAP - VIEWPORT_MARGIN;
    // Prefer below; flip above when below cannot fit the menu and
    // above has more room (single-row / last-row lists).
    const openAbove = spaceBelow < height && spaceAbove > spaceBelow;
    const top = openAbove
      ? Math.max(VIEWPORT_MARGIN, rect.top - MENU_GAP - height)
      : Math.min(rect.bottom + MENU_GAP, viewportHeight - VIEWPORT_MARGIN - height);
    const left = Math.min(
      Math.max(VIEWPORT_MARGIN, rect.right - MENU_WIDTH),
      Math.max(VIEWPORT_MARGIN, viewportWidth - VIEWPORT_MARGIN - MENU_WIDTH),
    );
    setPosition({ top: Math.max(VIEWPORT_MARGIN, top), left, maxHeight });
  }, []);

  // Measure + place before paint so the menu never flashes clipped.
  useLayoutEffect(() => {
    if (open) place();
  }, [open, place]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (buttonRef.current?.contains(target) || menuRef.current?.contains(target)) return;
      setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus({ preventScroll: true });
      }
    };
    const onReposition = () => place();
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onReposition);
    window.addEventListener("scroll", onReposition, true);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onReposition);
      window.removeEventListener("scroll", onReposition, true);
    };
  }, [open, place]);

  return (
    <div className="relative shrink-0">
      <button
        ref={buttonRef}
        type="button"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => {
          setPosition(null);
          setOpen((value) => !value);
        }}
        className="flex h-9 w-7 items-center justify-center bg-transparent text-xl font-bold leading-none text-stone-600 transition hover:text-emerald-700 focus-visible:rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600/50"
      >
        <span aria-hidden="true">⋮</span>
      </button>
      {open
        ? createPortal(
            <div
              ref={menuRef}
              role="menu"
              aria-label={label}
              onClick={() => setOpen(false)}
              style={{
                top: position?.top ?? 0,
                left: position?.left ?? 0,
                maxHeight: position?.maxHeight,
                visibility: position ? "visible" : "hidden",
              }}
              className="fixed z-[80] w-56 overflow-y-auto rounded-lg border border-emerald-900/10 bg-white p-1.5 shadow-lg ring-1 ring-emerald-900/5"
            >
              {children}
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}

export const ADMIN_PAGE_SIZE_OPTIONS = [5, 10, 20, 50] as const;

export interface AdminPaginationState<T> {
  pageItems: T[];
  page: number;
  pageCount: number;
  pageSize: number;
  total: number;
  from: number;
  to: number;
  setPage: (page: number) => void;
  setPageSize: (size: number) => void;
}

/**
 * Shared list pagination (user rules, 2026-12-14): default 5 per
 * page with a 5/10/20/50 dropdown; changing search/filter (pass
 * them as resetDeps) or page size returns to page 1; an
 * out-of-range page is clamped. Works together with the caller's
 * already-filtered items.
 */
export function useAdminPagination<T>(
  items: T[],
  resetDeps: unknown[] = [],
): AdminPaginationState<T> {
  const [page, setPageState] = useState(1);
  const [pageSize, setPageSizeState] = useState<number>(5);
  const resetKey = JSON.stringify(resetDeps);
  const lastResetKey = useRef(resetKey);
  useEffect(() => {
    if (lastResetKey.current !== resetKey) {
      lastResetKey.current = resetKey;
      setPageState(1);
    }
  }, [resetKey]);

  const total = items.length;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const clampedPage = Math.min(Math.max(1, page), pageCount);
  const from = total === 0 ? 0 : (clampedPage - 1) * pageSize + 1;
  const to = Math.min(total, clampedPage * pageSize);

  return {
    pageItems: items.slice(from === 0 ? 0 : from - 1, to),
    page: clampedPage,
    pageCount,
    pageSize,
    total,
    from,
    to,
    setPage: (next) => setPageState(Math.min(Math.max(1, next), pageCount)),
    setPageSize: (size) => {
      setPageSizeState(size);
      setPageState(1);
    },
  };
}

/**
 * Pagination footer — ALWAYS rendered on every admin list, even
 * with few/zero items (user rule, 2026-12-14): showing-range text,
 * per-page dropdown, Previous / page numbers / Next with a
 * coloured gradient active page.
 */
export function AdminPagination<T>({ pagination }: { pagination: AdminPaginationState<T> }) {
  const { t, formatNumber } = useLanguage();
  const { page, pageCount, pageSize, total, from, to, setPage, setPageSize } = pagination;
  // No items -> no numbered page button at all (an active "1"
  // next to ০–০/মোট ০ read as a bug, user feedback 2026-12-14).
  const pages = (total === 0 ? [] : Array.from({ length: pageCount }, (_, index) => index + 1)).filter(
    (value) => value === 1 || value === pageCount || Math.abs(value - page) <= 2,
  );
  const pageButtonClass = (active: boolean) =>
    cn(
      "min-w-8 rounded-lg px-2 py-1.5 text-xs font-semibold transition sm:text-sm",
      active
        ? "bg-gradient-to-r from-emerald-700 via-teal-600 to-amber-600 text-white shadow-sm"
        : "border border-emerald-900/10 bg-white text-stone-700 hover:bg-emerald-50 hover:text-emerald-900",
    );
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-900/10 bg-gradient-to-r from-emerald-50/70 via-white to-amber-50/70 px-3 py-2 shadow-sm">
      <p className="text-xs text-stone-600 sm:text-sm">
        {t.adminList.showing(formatNumber(from), formatNumber(to), formatNumber(total))}
      </p>
      <div className="flex flex-wrap items-center gap-1.5">
        <label className="flex shrink-0 items-center gap-1.5 whitespace-nowrap text-xs text-stone-600 sm:text-sm">
          {t.adminList.perPage}
          <select
            value={pageSize}
            onChange={(event) => setPageSize(Number(event.target.value))}
            aria-label={t.adminList.perPage}
            className="rounded-lg border border-emerald-900/15 bg-white px-2 py-1.5 text-xs font-semibold text-stone-800 outline-none focus:border-emerald-600 sm:text-sm"
          >
            {ADMIN_PAGE_SIZE_OPTIONS.map((size) => (
              <option key={size} value={size}>
                {formatNumber(size)}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => setPage(page - 1)}
          className={cn(pageButtonClass(false), "disabled:cursor-not-allowed disabled:opacity-40")}
        >
          {t.adminList.previous}
        </button>
        {pages.map((value, index) => (
          <span key={value} className="flex items-center gap-1.5">
            {index > 0 && value - pages[index - 1] > 1 ? (
              <span aria-hidden="true" className="text-stone-400">
                …
              </span>
            ) : null}
            <button
              type="button"
              aria-label={t.adminList.page(formatNumber(value))}
              aria-current={value === page ? "page" : undefined}
              onClick={() => setPage(value)}
              className={pageButtonClass(value === page)}
            >
              {formatNumber(value)}
            </button>
          </span>
        ))}
        <button
          type="button"
          disabled={page >= pageCount}
          onClick={() => setPage(page + 1)}
          className={cn(pageButtonClass(false), "disabled:cursor-not-allowed disabled:opacity-40")}
        >
          {t.adminList.next}
        </button>
      </div>
    </div>
  );
}

/**
 * Admin list shell (user rules, 2026-12-14): DESKTOP (md+) a
 * row/table list with a tinted header row — never cards/grid;
 * MOBILE each item is one small compact card (AdminRow). Same
 * data/search/filter/pagination on both. `gridClass` is the
 * md:grid-cols-[...] template shared by header + rows.
 */
export function AdminTable({
  columns,
  gridClass,
  children,
}: {
  columns: string[];
  gridClass: string;
  children: ReactNode;
}) {
  return (
    <div className="overflow-visible rounded-lg border border-emerald-900/10 bg-white shadow-sm md:overflow-hidden">
      <div
        aria-hidden="true"
        className={cn(
          "hidden items-center gap-3 border-b border-emerald-900/10 bg-gradient-to-r from-emerald-50 via-teal-50 to-amber-50 px-4 py-2.5 text-[11px] font-bold uppercase tracking-wide text-emerald-900 md:grid",
          gridClass,
        )}
      >
        {columns.map((column, index) => (
          <span
            key={`${column}-${index}`}
            className={index === columns.length - 1 ? "text-right" : ""}
          >
            {column}
          </span>
        ))}
      </div>
      <div className="space-y-2 p-2 md:space-y-0 md:divide-y md:divide-emerald-900/5 md:p-0">
        {children}
      </div>
    </div>
  );
}

/**
 * One list item: small compact card on mobile, table row on md+.
 * Secondary cells should use `hidden md:block`; the primary cell
 * carries the key info + status for mobile, three-dot at the side.
 */
export function AdminRow({
  gridClass,
  children,
  className,
}: {
  gridClass: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <article
      className={cn(
        "flex items-start gap-2.5 rounded-lg border border-emerald-900/10 bg-gradient-to-br from-white to-emerald-50/40 p-2.5 shadow-sm transition hover:from-emerald-50/70 hover:to-amber-50/50 md:grid md:items-center md:gap-3 md:rounded-none md:border-0 md:bg-none md:px-4 md:py-3 md:shadow-none md:hover:bg-emerald-50/60",
        gridClass,
        className,
      )}
    >
      {children}
    </article>
  );
}

/** Gradient header/title panel with icon square + optional action. */
export function AdminHeaderPanel({
  icon,
  title,
  subtitle,
  action,
}: {
  icon?: ReactNode;
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div
      className={cn(
        adminHeaderPanelClass,
        "flex flex-col gap-3 pl-5 sm:flex-row sm:items-center sm:pl-6",
      )}
    >
      <div className="flex w-full min-w-0 items-start gap-3 sm:flex-1 sm:items-center">
        {icon}
        <div className="min-w-0 flex-1">
          <h2 className="break-words text-base font-bold leading-snug text-stone-900 sm:text-xl">
            {title}
          </h2>
          {subtitle ? (
            <p className="mt-0.5 break-words text-xs leading-relaxed text-stone-600 sm:text-sm">
              {subtitle}
            </p>
          ) : null}
        </div>
      </div>
      {/* Add/Create actions sit ONLY on the right of the title/
          subtitle header row on desktop (user rule, 2026-12-14).
          On mobile the title block takes the full width first and
          the action sits below it, so the subtitle never gets
          squeezed into a narrow column beside the button. */}
      {action ? (
        <div className="w-full shrink-0 sm:ml-auto sm:w-auto [&>a]:w-full [&>button]:w-full sm:[&>a]:w-auto sm:[&>button]:w-auto">
          {action}
        </div>
      ) : null}
    </div>
  );
}
