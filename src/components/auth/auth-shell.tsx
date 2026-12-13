import type { ReactNode } from "react";

import { Card } from "@/components/ui/card";

/** Shared card + heading for every auth page (no per-page duplication). */
export function AuthCard({
  title,
  description,
  children,
  footer,
}: {
  title: string;
  description: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <Card className="w-full border-emerald-900/10 p-6 shadow-lg shadow-emerald-900/5 sm:p-8">
      <h1 className="text-2xl font-bold text-stone-900">{title}</h1>
      <p className="mt-2 text-sm leading-relaxed text-stone-600">{description}</p>
      <div className="mt-6">{children}</div>
      {footer ? (
        <div className="mt-6 border-t border-stone-100 pt-4 text-center text-sm text-stone-600">
          {footer}
        </div>
      ) : null}
    </Card>
  );
}

/** Honest Bangla error / success banner for auth forms. */
export function AuthAlert({ kind, message }: { kind: "error" | "success"; message: string }) {
  return (
    <div
      role={kind === "error" ? "alert" : "status"}
      className={
        kind === "error"
          ? "rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          : "rounded-md border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
      }
    >
      {message}
    </div>
  );
}
