import type { ReactNode } from "react";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils/cn";

/** Shared landing container: one width everywhere, matching the navbar. */
export const landingContainerClass = "mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8";

export function LandingSection({
  id,
  className,
  children,
}: {
  id?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className={cn("scroll-mt-20 py-14 sm:py-20", className)}>
      <div className={landingContainerClass}>{children}</div>
    </section>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
}: {
  eyebrow: string;
  title: string;
  description?: string;
  align?: "center" | "left";
}) {
  return (
    <div className={cn("max-w-2xl", align === "center" && "mx-auto text-center")}>
      <Badge className="bg-emerald-100 text-emerald-900">{eyebrow}</Badge>
      <h2 className="mt-4 text-3xl font-bold tracking-tight text-stone-900 sm:text-4xl">{title}</h2>
      {description ? <p className="mt-3 text-base leading-relaxed text-stone-600 sm:text-lg">{description}</p> : null}
    </div>
  );
}
