"use client";

import { AudienceSection } from "@/components/landing/audience-section";
import { landingContentByLanguage } from "@/components/landing/landing-content";
import { useLanguage } from "@/lib/i18n/language-context";

/** Customer section (image left, benefits right). */
export function CustomerSection() {
  const { language } = useLanguage();
  return (
    <AudienceSection
      id="customers"
      sectionKey="customer"
      content={landingContentByLanguage[language].customer}
    />
  );
}

/** Seller/business section (benefits left, image right — alternating). */
export function BusinessSection() {
  const { language } = useLanguage();
  return (
    <AudienceSection
      id="business"
      sectionKey="business"
      content={landingContentByLanguage[language].business}
      reverse
    />
  );
}

/** Business-growth section (image left, gradual-growth story right). */
export function GrowthSection() {
  const { language } = useLanguage();
  return (
    <AudienceSection
      id="growth"
      sectionKey="growth"
      content={landingContentByLanguage[language].growth}
    />
  );
}
