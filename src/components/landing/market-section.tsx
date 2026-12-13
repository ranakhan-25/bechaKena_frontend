"use client";

import { landingContentByLanguage } from "@/components/landing/landing-content";
import { PlaceholderSection } from "@/components/landing/placeholder-section";
import { useLanguage } from "@/lib/i18n/language-context";

export function MarketSection() {
  const { language } = useLanguage();
  return (
    <PlaceholderSection
      id="market"
      sectionKey="market"
      {...landingContentByLanguage[language].market}
    />
  );
}
