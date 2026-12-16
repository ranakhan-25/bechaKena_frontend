"use client";

import Link from "next/link";
import type { ReactNode } from "react";

import { LanguageToggle } from "@/components/i18n/language-toggle";
import { routes } from "@/lib/constants/routes";
import { useLanguage } from "@/lib/i18n/language-context";

/** Shared shell for login / register / forgot-password / verify-otp. */
export default function AuthLayout({ children }: { children: ReactNode }) {
  const { t } = useLanguage();
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-gradient-to-b from-emerald-50 via-[#fbf8f1] to-stone-50">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-emerald-200/40 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 bottom-0 h-80 w-80 rounded-full bg-amber-200/40 blur-3xl"
      />
      <header className="relative mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-5 sm:px-6 lg:px-8">
        <Link
          href={routes.home}
          className="flex items-center gap-2.5"
          aria-label={`${t.common.brand} — ${t.common.home}`}
        >
          <span
            aria-hidden="true"
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-700 text-lg font-bold text-white shadow-sm"
          >
            {t.common.brandShort}
          </span>
          <span className="leading-tight">
            <span className="block text-lg font-bold text-emerald-900">{t.common.brand}</span>
            <span className="block text-xs text-stone-500">{t.common.brandTagline}</span>
          </span>
        </Link>
        <LanguageToggle />
      </header>
      <main className="relative mx-auto flex w-full max-w-2xl flex-1 items-start px-4 pb-10 pt-2 sm:items-center sm:pt-0">
        <div className="animate-fade-up w-full">{children}</div>
      </main>
    </div>
  );
}
