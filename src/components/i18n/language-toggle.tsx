"use client";

import { useLanguage } from "@/lib/i18n/language-context";
import type { Language } from "@/types/i18n";
import { cn } from "@/lib/utils/cn";

const options: Array<{ value: Language; label: string; ariaLabel: string }> = [
  { value: "bn", label: "বাংলা", ariaLabel: "বাংলা ভাষা" },
  { value: "en", label: "EN", ariaLabel: "English language" },
];

/**
 * Navbar language toggle: segmented বাংলা | EN control.
 * Visible in the navbar bar on desktop and mobile.
 */
export function LanguageToggle({ className }: { className?: string }) {
  const { language, setLanguage, t } = useLanguage();

  return (
    <div
      role="group"
      aria-label={t.common.language}
      className={cn(
        "inline-flex shrink-0 items-center rounded-full border border-emerald-900/15 bg-white p-0.5 shadow-sm",
        className,
      )}
    >
      {options.map((option) => {
        const active = language === option.value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            aria-label={option.ariaLabel}
            onClick={() => setLanguage(option.value)}
            className={cn(
              "rounded-full px-2.5 py-1 text-xs font-semibold leading-5 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-1 sm:px-3 sm:text-sm",
              active
                ? "bg-emerald-700 text-white"
                : "text-stone-600 hover:bg-emerald-50 hover:text-emerald-800",
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
