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
  placeholderTitle,
  placeholderDescription,
  cta,
  ctaLoggedIn,
}: {
  id: string;
  sectionKey: LandingSectionKey;
  backgroundColor?: string;
  className?: string;
  heading: { eyebrow: string; title: string; description: string };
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
      <SectionHeading {...heading} />
      <div className="mx-auto mt-10 max-w-2xl rounded-2xl border-2 border-dashed border-emerald-200 bg-emerald-50/50 px-6 py-12 text-center">
        <span
          aria-hidden="true"
          className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-white text-emerald-700 shadow-sm"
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
        <h3 className="mt-4 text-xl font-semibold text-emerald-900">{placeholderTitle}</h3>
        <p className="mx-auto mt-2 max-w-md leading-relaxed text-stone-600">
          {placeholderDescription}
        </p>
        <div className="mt-6">
          <JoinCta cta={cta} ctaLoggedIn={ctaLoggedIn} className="px-6 py-2.5" />
        </div>
      </div>
    </LandingSection>
  );
}
