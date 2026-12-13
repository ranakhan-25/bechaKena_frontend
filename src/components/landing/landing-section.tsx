import type { ReactNode } from "react";

import { sectionBackground, type LandingSectionKey } from "@/lib/config/section-theme";
import { cn } from "@/lib/utils/cn";

/** Shared landing container: one width everywhere, matching the navbar. */
export const landingContainerClass = "mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8";

/**
 * Shared landing section wrapper. Vertical padding rule (user,
 * 2026-12-13): at most py-10 (40px) top/bottom on desktop, less on
 * mobile (py-6) — sections must not take excess space above/below.
 * Sections not using this wrapper (hero, slider, showcase, category,
 * footer) follow the same cap.
 */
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
      className={cn("scroll-mt-20 py-6 sm:py-10", className)}
      style={
        sectionKey ? { background: sectionBackground(sectionKey, backgroundColor) } : undefined
      }
    >
      <div className={landingContainerClass}>{children}</div>
    </section>
  );
}

/**
 * Section title + description only — no small badge/kicker text
 * above titles in any section (user rule, 2026-12-13).
 */
export function SectionHeading({
  title,
  description,
  align = "center",
}: {
  title: string;
  description?: string;
  align?: "center" | "left";
}) {
  return (
    <div className={cn("max-w-2xl", align === "center" && "mx-auto text-center")}>
      <h2 className="bk-title pb-1 text-2xl font-extrabold leading-snug sm:text-4xl">
        {title}
      </h2>
      {description ? (
        <p className="mt-2.5 text-[15px] leading-relaxed text-stone-600 sm:mt-3 sm:text-lg">{description}</p>
      ) : null}
    </div>
  );
}
