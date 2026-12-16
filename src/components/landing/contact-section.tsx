"use client";

import { landingContentByLanguage } from "@/components/landing/landing-content";
import { PlaceholderSection } from "@/components/landing/placeholder-section";
import { useLanguage } from "@/lib/i18n/language-context";

/**
 * No fake contact form / invented phone-email-address: static placeholder
 * until admin-manageable contact details exist (CMS phase).
 */
export function ContactSection() {
  const { language } = useLanguage();
  return (
    <PlaceholderSection
      id="contact"
      sectionKey="contact"
      {...landingContentByLanguage[language].contact}
    />
  );
}
