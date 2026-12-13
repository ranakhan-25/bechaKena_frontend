"use client";

import { useLanguage } from "@/lib/i18n/language-context";
import { cn } from "@/lib/utils/cn";

/**
 * Shared honest empty state for dashboard areas with no real data yet.
 * Never shows demo/dummy content (project rule).
 */
export function DashboardEmptyState({
  title,
  description,
  className,
}: {
  title?: string;
  description: string;
  className?: string;
}) {
  const { t } = useLanguage();
  return (
    <div
      className={cn(
        "rounded-2xl border-2 border-dashed border-emerald-200 bg-emerald-50/50 px-4 py-7 text-center sm:px-6 sm:py-10",
        className,
      )}
    >
      <p className="text-lg font-semibold text-stone-800">{title ?? t.dashboards.emptyTitle}</p>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-stone-600">{description}</p>
    </div>
  );
}
