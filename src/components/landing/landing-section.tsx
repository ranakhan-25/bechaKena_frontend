import type { ReactNode } from "react";

import { Badge } from "@/components/ui/badge";
import { sectionBackground, type LandingSectionKey } from "@/lib/config/section-theme";
import { cn } from "@/lib/utils/cn";

/** Shared landing container: one width everywhere, matching the navbar. */
export const landingContainerClass = "mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8";

export function LandingSection({
  id,
  sectionKey,
  backgroundColor,
  className,
  children,
}: {
  id?: string;
  /** Key into the central section-theme config (admin-settable later). */
  sectionKey?: LandingSectionKey;
  /** Explicit background override; future admin CMS value feeds this. */
  backgroundColor?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      className={cn("scroll-mt-20 py-14 sm:py-20", className)}
      style={
        sectionKey ? { background: sectionBackground(sectionKey, backgroundColor) } : undefined
      }
    >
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
      <h2 className="bk-title mt-4 pb-1 text-3xl font-extrabold leading-snug sm:text-4xl">
        {title}
      </h2>
      {description ? (
        <p className="mt-3 text-base leading-relaxed text-stone-600 sm:text-lg">{description}</p>
      ) : null}
    </div>
  );
}
