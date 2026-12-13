import type { ReactNode } from "react";

import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils/cn";

/** Shared card + heading for every auth page (no per-page duplication). */
export function AuthCard({
  title,
  description,
  children,
  footer,
  className,
}: {
  title: string;
  description: string;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
}) {
  return (
    <Card
      className={cn(
        "mx-auto w-full border-emerald-900/10 p-5 shadow-lg shadow-emerald-900/5 sm:p-6",
        className ?? "max-w-md",
      )}
    >
      <h1 className="bg-gradient-to-r from-emerald-800 to-teal-600 bg-clip-text text-xl font-bold text-transparent sm:text-2xl">
        {title}
      </h1>
      <p className="mt-1 text-sm leading-relaxed text-stone-600">{description}</p>
      <div className="mt-4">{children}</div>
      {footer ? (
        <div className="mt-4 border-t border-stone-100 pt-3 text-center text-sm text-stone-600">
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
