import { LandingSection, SectionHeading } from "@/components/landing/landing-section";
import { JoinCta } from "@/components/landing/join-cta";
import type { LandingSectionKey } from "@/lib/config/section-theme";

/**
 * Honest empty-state block for sections whose real data does not exist
 * yet (market businesses, pricing plans, contact details). When the dynamic
 * CMS/data wiring lands, these sections swap this block for real content
 * instead of ever showing invented listings, prices or contact info.
 */
export function PlaceholderSection({
  id,
  sectionKey,
  backgroundColor,
  className,
  heading,
  headingAs,
  placeholderTitle,
  placeholderDescription,
  cta,
  ctaLoggedIn,
}: {
  id: string;
  sectionKey: LandingSectionKey;
  backgroundColor?: string;
  className?: string;
  heading: { title: string; description: string };
  /** "h1" when rendered as a standalone page (navbar menu routes). */
  headingAs?: "h1" | "h2";
  placeholderTitle: string;
  placeholderDescription: string;
  cta: { label: string; href: string };
  ctaLoggedIn: { label: string; href: string };
}) {
  return (
    <LandingSection
      id={id}
      sectionKey={sectionKey}
      backgroundColor={backgroundColor}
      className={className}
    >
      <SectionHeading {...heading} titleAs={headingAs} />
      <div className="mx-auto mt-5 max-w-2xl rounded-lg border-2 border-dashed border-emerald-200 bg-emerald-50/50 px-4 py-6 text-center sm:mt-5 sm:px-6 sm:py-8">
        <span
          aria-hidden="true"
          className="mx-auto flex h-12 w-12 items-center justify-center rounded-lg bg-white text-emerald-700 shadow-sm"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-6 w-6"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v5l3 3" />
          </svg>
        </span>
        <h3 className="mt-3 text-lg font-semibold text-emerald-900 sm:mt-4 sm:text-xl">{placeholderTitle}</h3>
        <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-stone-600 sm:text-base">
          {placeholderDescription}
        </p>
        <div className="mt-4 sm:mt-5">
          <JoinCta cta={cta} ctaLoggedIn={ctaLoggedIn} className="px-6 py-2.5" />
        </div>
      </div>
    </LandingSection>
  );
}
