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
        "rounded-lg border-2 border-dashed border-emerald-200 bg-gradient-to-br from-emerald-50/80 via-teal-50/50 to-amber-50/60 px-4 py-6 text-center shadow-sm sm:px-6 sm:py-8",
        className,
      )}
    >
      <p className="text-lg font-semibold text-stone-800">{title ?? t.dashboards.emptyTitle}</p>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-stone-600">{description}</p>
    </div>
  );
}
