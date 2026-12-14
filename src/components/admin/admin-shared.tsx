"use client";

import { useState, type ReactNode } from "react";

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
      showSuccess(successMessage);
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
