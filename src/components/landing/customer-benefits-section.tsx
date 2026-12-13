"use client";

import Image from "next/image";

import { LandingSection, SectionHeading } from "@/components/landing/landing-section";
import { landingContentByLanguage } from "@/components/landing/landing-content";
import { useLanguage } from "@/lib/i18n/language-context";

/**
 * Customer-benefits section (user design, 2026-12-13): what
 * benefits buyers get and how, as plain text (no cards, no icons,
 * no eyebrow/badge, no CTA button) with a row of small images
 * below. Copy/images from landing-content (admin CMS later);
 * images are brand placeholders, no stock photos, no fake claims.
 */
export function CustomerBenefitsSection() {
  const { language } = useLanguage();
  const { customerBenefits } = landingContentByLanguage[language];

  return (
    <LandingSection id="customer-benefits" sectionKey="customerBenefits">
      <SectionHeading {...customerBenefits.heading} />
      <ul className="mx-auto mt-7 grid max-w-5xl gap-x-10 gap-y-5 text-left sm:mt-10 sm:grid-cols-2 sm:gap-y-7 lg:grid-cols-3">
        {customerBenefits.items.map((item) => (
          <li key={item.title}>
            <h3 className="text-[15px] font-semibold text-stone-900 sm:text-base">{item.title}</h3>
            <p className="mt-1 text-sm leading-relaxed text-stone-600">{item.description}</p>
          </li>
        ))}
      </ul>
      <div className="mx-auto mt-7 grid max-w-5xl grid-cols-2 gap-3 sm:mt-10 sm:grid-cols-4 sm:gap-4">
        {customerBenefits.images.map((image) => (
          <Image
            key={image.src}
            src={image.src}
            alt={image.alt}
            width={320}
            height={240}
            unoptimized
            className="h-24 w-full rounded-2xl sm:h-32 border border-emerald-900/10 object-cover shadow-sm shadow-emerald-900/5"
          />
        ))}
      </div>
    </LandingSection>
  );
}
