import type { Metadata } from "next";

import { AboutSection } from "@/components/landing/about-section";
import { ContactSection } from "@/components/landing/contact-section";
import {
  BusinessSection,
  CustomerSection,
  GrowthSection,
} from "@/components/landing/audience-sections";
import { CollectionsSection } from "@/components/landing/collections-section";
import { CustomerBenefitsSection } from "@/components/landing/customer-benefits-section";
import { HeroSection } from "@/components/landing/hero-section";
import { MarketSection } from "@/components/landing/market-section";
import { PricingSection } from "@/components/landing/pricing-section";
import { CategoryArchSection } from "@/components/landing/category-arch-section";
import { ShowcaseSection } from "@/components/landing/showcase-section";
import { TestimonialsSection } from "@/components/landing/testimonials-section";
import { TrustSection } from "@/components/landing/trust-section";
import { SiteFooter } from "@/components/landing/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { SliderSection } from "@/components/landing/slider-section";
import { siteConfig } from "@/lib/config/site";

export const metadata: Metadata = {
  title: "বেচাকেনা — ব্যবসা ও হিসাব, একসাথে",
  description: siteConfig.description,
};

/**
 * Landing page — STATIC for now (UI will change later; admin-manageable
 * CMS wiring comes after). All copy lives in
 * src/components/landing/landing-content.ts.
 * Order (user design, 2026-12-13): hero (search + location input +
 * stat cards) -> infinite image slider -> customer section ->
 * seller/business section -> business-growth section ->
 * customer-benefits section -> collections section ->
 * showcase collage section -> category arch + banner section ->
 * trust section -> testimonials slider -> market/about/pricing/
 * contact. The old
 * generic features section was merged into the customer/business
 * sections so benefits are not repeated.
 */
export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main>
        <HeroSection />
        <SliderSection />
        <CategoryArchSection />
        <CategoryArchSection />
        <CustomerSection />
        <BusinessSection />
        <GrowthSection />
        <CustomerBenefitsSection />
        <CollectionsSection />
        <ShowcaseSection />
        
        <TrustSection />
        <TestimonialsSection />
        <MarketSection />
        <AboutSection />
        <PricingSection />
        <ContactSection />
      </main>
      <SiteFooter />
    </>
  );
}
