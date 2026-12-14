"use client";

import { AudienceSection } from "@/components/landing/audience-section";
import {
  useBusinessContent,
  useCustomerContent,
  useGrowthContent,
} from "@/lib/config/landing-settings";
import { useLanguage } from "@/lib/i18n/language-context";

/** Customer section (image left, benefits right) — admin CMS via Settings. */
export function CustomerSection() {
  const { language } = useLanguage();
  const { content, backgroundColor } = useCustomerContent(language);
  return (
    <AudienceSection
      id="customers"
      sectionKey="customer"
      content={content}
      backgroundColor={backgroundColor}
    />
  );
}

/** Seller/business section (benefits left, image right) — admin CMS via Settings. */
export function BusinessSection() {
  const { language } = useLanguage();
  const { content, backgroundColor } = useBusinessContent(language);
  return (
    <AudienceSection
      id="business"
      sectionKey="business"
      content={content}
      backgroundColor={backgroundColor}
      reverse
    />
  );
}

/** Business-growth section (image left, steps right) — admin CMS via Settings. */
export function GrowthSection() {
  const { language } = useLanguage();
  const { content, backgroundColor } = useGrowthContent(language);
  return (
    <AudienceSection
      id="growth"
      sectionKey="growth"
      content={content}
      backgroundColor={backgroundColor}
    />
  );
}
