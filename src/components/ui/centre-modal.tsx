"use client";

import Link from "next/link";
import { useEffect, useRef, type ReactNode } from "react";

import { useLanguage } from "@/lib/i18n/language-context";
import { cn } from "@/lib/utils/cn";

export type CentreModalKind = "success" | "error" | "info";

export interface CentreModalAction {
  label: string;
  /** Link action (navigation). */
  href?: string;
  /** Button action. */
  onClick?: () => void;
  /** Primary gradient button; secondary actions are outlined. */
  primary?: boolean;
}

const kindStyles: Record<CentreModalKind, string> = {
  success: "from-emerald-500 via-teal-500 to-amber-500",
  error: "from-red-500 via-rose-500 to-amber-500",
  info: "from-teal-500 via-emerald-500 to-amber-500",
};

function ModalIcon({ kind }: { kind: CentreModalKind }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br text-white shadow-md sm:h-16 sm:w-16",
        kindStyles[kind],
      )}
    >
      <svg viewBox="0 0 24 24" fill="none" className="h-8 w-8">
        {kind === "success" ? (
          <path
            d="m5 12.5 4.5 4.5L19 7.5"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ) : kind === "error" ? (
          <path
            d="M7 7l10 10M17 7L7 17"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        ) : (
          <>
            <path d="M12 11v6" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="12" cy="7.5" r="1.5" fill="currentColor" />
          </>
        )}
      </svg>
    </span>
  );
}

/**
 * THE big centre modal popup (user rule, 2026-12-14): success,
 * error, permission/login and approval-waiting messages show as a
 * BIG modal in the CENTRE of the screen — dimmed overlay, centred
 * light card, large readable text, gradient icon, clear actions.
 * Never a corner toast for these messages. Field-level validation
 * errors stay inline under their fields instead.
 *
 * One shared component for every such message (create gate, form
 * submit results, admin decisions) so they can never drift apart.
 * Escape closes (when onClose is given), focus moves into the card
 * on open, motion respects prefers-reduced-motion via the shared
 * animate-toast-in keyframe rules in globals.css.
 */
export function CentreModal({
  open,
  kind = "info",
  title,
  message,
  actions,
  onClose,
  children,
}: {
  open: boolean;
  kind?: CentreModalKind;
  title: string;
  message: string;
  actions?: CentreModalAction[];
  onClose?: () => void;
  children?: ReactNode;
}) {
  const { t } = useLanguage();
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    cardRef.current?.focus({ preventScroll: true });
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose?.();
    };
    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  const actionClass = (primary?: boolean) =>
    cn(
      "inline-flex items-center justify-center rounded-lg px-5 py-2.5 text-sm font-semibold shadow-sm transition duration-300 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/40 active:scale-95 motion-reduce:transition-none sm:text-base",
      primary
        ? "bg-gradient-to-r from-emerald-700 via-teal-600 to-amber-600 text-white hover:scale-[1.03] hover:shadow-md motion-reduce:hover:scale-100"
        : "border border-emerald-900/15 bg-white text-stone-800 hover:border-emerald-300 hover:text-emerald-800",
    );

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-stone-900/55 p-3 backdrop-blur-[2px] sm:p-4"
      onClick={onClose}
    >
      <div
        ref={cardRef}
        role="alertdialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        onClick={(event) => event.stopPropagation()}
        className="animate-toast-in max-h-[94dvh] w-full max-w-md overflow-y-auto rounded-lg border-2 border-emerald-100 bg-white p-4 text-center shadow-2xl shadow-emerald-900/25 outline-none sm:max-w-lg sm:p-7"
      >
        <ModalIcon kind={kind} />
        <h2 className="bk-title mt-4 pb-1 text-xl font-extrabold leading-[1.3] sm:text-2xl">
          {title}
        </h2>
        <p className="mt-2 text-[15px] leading-relaxed text-stone-700 sm:text-lg">{message}</p>
        {children}
        <div className="mt-5 flex flex-col justify-center gap-2.5 sm:flex-row sm:flex-wrap">
          {(actions ?? []).map((action) =>
            action.href ? (
              <Link key={action.label} href={action.href} className={actionClass(action.primary)}>
                {action.label}
              </Link>
            ) : (
              <button
                key={action.label}
                type="button"
                onClick={action.onClick}
                className={actionClass(action.primary)}
              >
                {action.label}
              </button>
            ),
          )}
          {onClose ? (
            <button type="button" onClick={onClose} className={actionClass(false)}>
              {t.common.close}
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
