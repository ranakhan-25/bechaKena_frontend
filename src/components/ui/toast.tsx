"use client";

import { useLanguage } from "@/lib/i18n/language-context";
import { cn } from "@/lib/utils/cn";
import type { ToastKind, ToastMessage } from "@/types/toast";

const kindStyles: Record<ToastKind, { border: string; iconBg: string }> = {
  success: { border: "border-emerald-200", iconBg: "from-emerald-500 to-teal-500" },
  error: { border: "border-red-200", iconBg: "from-red-500 to-rose-500" },
  warning: { border: "border-amber-200", iconBg: "from-amber-500 to-orange-500" },
  info: { border: "border-teal-200", iconBg: "from-teal-500 to-emerald-500" },
};

function ToastIcon({ kind }: { kind: ToastKind }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gradient-to-br text-white shadow-sm",
        kindStyles[kind].iconBg,
      )}
    >
      <svg viewBox="0 0 20 20" fill="none" className="h-3.5 w-3.5">
        {kind === "success" ? (
          <path
            d="m4.5 10.5 3.5 3.5 7.5-8"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ) : kind === "error" ? (
          <path
            d="m6 6 8 8M14 6l-8 8"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        ) : (
          <>
            <path d="M10 9v5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="10" cy="5.5" r="1.3" fill="currentColor" />
          </>
        )}
      </svg>
    </span>
  );
}

/**
 * Popup message stack: full-width at the top on mobile, top corner on
 * desktop. Rendered once by ToastProvider — pages only call useToast().
 */
export function ToastViewport({
  toasts,
  onDismiss,
}: {
  toasts: ToastMessage[];
  onDismiss: (id: number) => void;
}) {
  const { t } = useLanguage();
  if (toasts.length === 0) return null;

  return (
    <div
      aria-label={t.common.messages}
      className="pointer-events-none fixed inset-x-4 top-4 z-50 flex flex-col gap-2 sm:inset-x-auto sm:right-6 sm:top-6 sm:w-96"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role={toast.kind === "error" ? "alert" : "status"}
          aria-live={toast.kind === "error" ? "assertive" : "polite"}
          className={cn(
            "animate-toast-in pointer-events-auto flex items-start gap-3 rounded-xl border bg-white/95 p-3.5 shadow-lg shadow-emerald-900/10 backdrop-blur",
            kindStyles[toast.kind].border,
          )}
        >
          <ToastIcon kind={toast.kind} />
          <p className="flex-1 text-sm leading-relaxed text-stone-800">{toast.message}</p>
          <button
            type="button"
            onClick={() => onDismiss(toast.id)}
            aria-label={t.common.close}
            className="shrink-0 rounded-md p-1 text-stone-400 transition hover:bg-stone-100 hover:text-stone-700"
          >
            <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4 w-4">
              <path
                d="m5 5 10 10M15 5L5 15"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>
      ))}
    </div>
  );
}
