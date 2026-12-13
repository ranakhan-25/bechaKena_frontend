"use client";

import Link from "next/link";

import { buttonClassName } from "@/components/ui/button";
import { useAuth } from "@/lib/auth/auth-context";
import { cn } from "@/lib/utils/cn";

/**
 * The one join/dashboard CTA (hero + audience sections reuse it).
 * User rule (2026-12-13): logged out -> "আজই যোগ দিন / Join today"
 * to the login page; already logged in -> "ড্যাশবোর্ড / Dashboard"
 * to /dashboard. While the session loads, an invisible same-size
 * placeholder holds the space so neither label flashes wrongly.
 */
export function JoinCta({
  cta,
  ctaLoggedIn,
  className,
}: {
  cta: { label: string; href: string };
  ctaLoggedIn: { label: string; href: string };
  className?: string;
}) {
  const { user, isLoading } = useAuth();
  const active = user ? ctaLoggedIn : cta;
  const classes = buttonClassName(
    "primary",
    cn("min-w-36 px-5 py-2.5 text-[15px] shadow-sm sm:min-w-40 sm:px-6 sm:py-3 sm:text-base", className),
  );
  if (isLoading) {
    return (
      <span aria-hidden="true" className={cn(classes, "opacity-0")}>
        {cta.label}
      </span>
    );
  }
  return (
    <Link href={active.href} className={classes}>
      {active.label}
    </Link>
  );
}
