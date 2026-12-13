"use client";

import { useRouter } from "next/navigation";
import { useId, useState, type FormEvent } from "react";

import { landingContentByLanguage } from "@/components/landing/landing-content";
import { GradientDefs } from "@/components/ui/gradient-defs";
import { routes } from "@/lib/constants/routes";
import { useLanguage } from "@/lib/i18n/language-context";
import { useToast } from "@/lib/toast/toast-context";
import { cn } from "@/lib/utils/cn";

/**
 * The one product search bar (hero + /search page reuse it — never
 * duplicate). User design (2026-12-13): interactive unique UI with a
 * gradient search icon, plus a location filter as a free-text INPUT
 * (explicitly NOT a dropdown — filtering depends on what the user
 * types). Submitting navigates to
 * /search?q=<product>&location=<typed location>; either field may be
 * filled alone, both empty shows a popup hint.
 */
export function ProductSearchBar({
  initialQuery = "",
  initialLocation = "",
  className,
}: {
  initialQuery?: string;
  initialLocation?: string;
  className?: string;
}) {
  const { language } = useLanguage();
  const { search } = landingContentByLanguage[language].hero;
  const router = useRouter();
  const toast = useToast();
  const inputId = useId();
  const locationId = useId();
  const gradientId = useId().replace(/:/g, "");
  const [query, setQuery] = useState(initialQuery);
  const [location, setLocation] = useState(initialLocation);

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = query.trim();
    const trimmedLocation = location.trim();
    if (!trimmed && !trimmedLocation) {
      toast.info(search.emptyQueryMessage);
      return;
    }
    router.push(routes.searchQuery(trimmed, trimmedLocation));
  };

  return (
    <form
      role="search"
      onSubmit={onSubmit}
      className={cn(
        "group flex flex-col gap-1 rounded-3xl border border-emerald-900/10 bg-white/95 p-2 shadow-md shadow-emerald-900/10 backdrop-blur transition duration-300 sm:flex-row sm:items-center sm:gap-2 sm:rounded-full sm:p-1.5",
        "hover:shadow-lg hover:shadow-emerald-900/15 focus-within:border-emerald-500 focus-within:shadow-lg focus-within:shadow-emerald-600/20 focus-within:ring-4 focus-within:ring-emerald-500/20",
        "motion-reduce:transition-none",
        className,
      )}
    >
      <div className="flex min-w-0 flex-1 items-center gap-2 px-1">
        <label htmlFor={inputId} className="sr-only">
          {search.label}
        </label>
        <span
          aria-hidden="true"
          className="ml-2 shrink-0 transition duration-300 group-focus-within:scale-110 motion-reduce:transition-none"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-5 w-5"
            fill="none"
            stroke={`url(#${gradientId})`}
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <GradientDefs id={gradientId} />
            <circle cx="11" cy="11" r="7" />
            <path d="m21 21-4.3-4.3" />
          </svg>
        </span>
        <input
          id={inputId}
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={search.placeholder}
          autoComplete="off"
          className="min-w-0 flex-1 bg-transparent py-1.5 text-base text-stone-900 outline-none placeholder:text-stone-500 [&::-webkit-search-cancel-button]:hidden"
        />
      </div>
      <div className="flex min-w-0 items-center gap-2 border-t border-stone-200 px-1 pt-1 sm:w-44 sm:shrink-0 sm:border-l sm:border-t-0 sm:pl-3 sm:pt-0">
        <label htmlFor={locationId} className="sr-only">
          {search.locationLabel}
        </label>
        <span
          aria-hidden="true"
          className="shrink-0 transition duration-300 group-focus-within:scale-110 motion-reduce:transition-none"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-5 w-5"
            fill="none"
            stroke={`url(#${gradientId}-pin)`}
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <GradientDefs id={`${gradientId}-pin`} />
            <path d="M12 21s-6.5-5.1-6.5-10A6.5 6.5 0 0 1 12 4.5 6.5 6.5 0 0 1 18.5 11c0 4.9-6.5 10-6.5 10Z" />
            <circle cx="12" cy="11" r="2.5" />
          </svg>
        </span>
        <input
          id={locationId}
          type="text"
          value={location}
          onChange={(event) => setLocation(event.target.value)}
          placeholder={search.locationPlaceholder}
          autoComplete="off"
          className="min-w-0 flex-1 bg-transparent py-1.5 text-base text-stone-900 outline-none placeholder:text-stone-500"
        />
      </div>
      <button
        type="submit"
        aria-label={search.buttonLabel}
        className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-emerald-700 via-teal-600 to-amber-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition duration-300 hover:scale-[1.03] hover:shadow-md hover:shadow-emerald-700/30 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/40 active:scale-95 motion-reduce:transition-none motion-reduce:hover:scale-100"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="h-4 w-4"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m21 21-4.3-4.3" />
        </svg>
        <span className="hidden sm:inline">{search.buttonLabel}</span>
      </button>
    </form>
  );
}
