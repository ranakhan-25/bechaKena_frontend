"use client";

import { landingContentByLanguage } from "@/components/landing/landing-content";
import { PlaceholderSection } from "@/components/landing/placeholder-section";
import { useLanguage } from "@/lib/i18n/language-context";

export function PricingSection() {
  const { language } = useLanguage();
  return (
    <PlaceholderSection
      id="pricing"
      sectionKey="pricing"
      {...landingContentByLanguage[language].pricing}
    />
  );
}
