import type { ReactNode } from "react";

import { sectionBackground, type LandingSectionKey } from "@/lib/config/section-theme";
import { cn } from "@/lib/utils/cn";

/** Shared landing container: one width everywhere, matching the navbar. */
export const landingContainerClass = "mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8";

/**
 * Shared landing section wrapper. Vertical padding rule (user,
 * 2026-12-13): at most py-10 (40px) top/bottom — now py-5 mobile /
 * py-8 desktop after the user said spacing was far too much.
 * Internal gaps (heading, lists, cards) are likewise compact.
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
      className={cn("scroll-mt-20 py-5 sm:py-8", className)}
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
  titleAs: TitleTag = "h2",
}: {
  title: string;
  description?: string;
  align?: "center" | "left";
  /** "h1" when the section is a standalone page (navbar menu routes). */
  titleAs?: "h1" | "h2";
}) {
  return (
    <div className={cn("max-w-2xl", align === "center" && "mx-auto text-center")}>
      <TitleTag className="bk-title pb-1 text-2xl font-extrabold leading-[1.25] sm:text-4xl">
        {title}
      </TitleTag>
      {description ? (
        <p className="mt-1.5 text-[15px] leading-[1.55] text-stone-600 sm:mt-2 sm:text-lg">{description}</p>
      ) : null}
    </div>
  );
}
