import type { ReactNode } from "react";

/**
 * Page title + subtitle header. An optional action (Add/Create
 * button) sits ONLY on the right of this header row on desktop
 * (user rule, 2026-12-14). On mobile the title block takes the
 * full width and the action sits below it full-width, so the
 * subtitle never gets squeezed beside the button.
 */
export function PageHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-col gap-3 sm:mb-6 sm:flex-row sm:items-start">
      <div className="w-full min-w-0 sm:flex-1">
        <h1 className="break-words text-xl font-bold leading-snug text-stone-900 sm:text-2xl">
          {title}
        </h1>
        {description ? (
          <p className="mt-1 break-words text-sm leading-relaxed text-stone-600 sm:text-base">
            {description}
          </p>
        ) : null}
      </div>
      {action ? (
        <div className="w-full shrink-0 sm:ml-auto sm:w-auto [&>a]:w-full [&>button]:w-full sm:[&>a]:w-auto sm:[&>button]:w-auto">
          {action}
        </div>
      ) : null}
    </div>
  );
}
