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
    cn("min-w-40 px-6 py-3 text-base shadow-sm", className),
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
