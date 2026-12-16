"use client";

import Link from "next/link";
import type { ReactNode } from "react";

import { Card } from "@/components/ui/card";
import { routes } from "@/lib/constants/routes";
import { useLanguage } from "@/lib/i18n/language-context";
import { cn } from "@/lib/utils/cn";

/**
 * Shared card + heading for every auth page (no per-page duplication).
 * Includes the way back to the landing page (user rule, 2026-12-13) —
 * login, register, forgot-password and verify-otp all get it here.
 */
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
  const { t } = useLanguage();
  return (
    <Card
      className={cn(
        "mx-auto w-full border-emerald-900/10 p-4 shadow-lg shadow-emerald-900/5 sm:p-6",
        className ?? "max-w-md",
      )}
    >
      <Link
        href={routes.home}
        className="group mb-3 inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 transition hover:text-emerald-900"
      >
        <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4 w-4">
          <defs>
            <linearGradient id="back-home-arrow-gradient" x1="0" y1="0" x2="20" y2="20">
              <stop offset="0%" stopColor="#059669" />
              <stop offset="100%" stopColor="#d97706" />
            </linearGradient>
          </defs>
          <path
            d="M12.5 4.5 7 10l5.5 5.5"
            stroke="url(#back-home-arrow-gradient)"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="transition-transform group-hover:-translate-x-0.5"
          />
        </svg>
        {t.common.backToHome}
      </Link>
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
