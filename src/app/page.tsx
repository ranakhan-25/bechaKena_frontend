import type { Metadata } from "next";
import dynamic from "next/dynamic";

import { pageMetadata } from "@/lib/config/seo";

const AboutSection = dynamic(() =>
  import("@/components/landing/about-section").then((m) => m.AboutSection),
);
const ContactSection = dynamic(() =>
  import("@/components/landing/contact-section").then((m) => m.ContactSection),
);
const CustomerSection = dynamic(() =>
  import("@/components/landing/audience-sections").then((m) => m.CustomerSection),
);
const BusinessSection = dynamic(() =>
  import("@/components/landing/audience-sections").then((m) => m.BusinessSection),
);
const GrowthSection = dynamic(() =>
  import("@/components/landing/audience-sections").then((m) => m.GrowthSection),
);
const CollectionsSection = dynamic(() =>
  import("@/components/landing/collections-section").then((m) => m.CollectionsSection),
);
const CustomerBenefitsSection = dynamic(() =>
  import("@/components/landing/customer-benefits-section").then(
    (m) => m.CustomerBenefitsSection,
  ),
);
import { HeroSection } from "@/components/landing/hero-section";
const MarketSection = dynamic(() =>
  import("@/components/landing/market-section").then((m) => m.MarketSection),
);
const PricingSection = dynamic(() =>
  import("@/components/landing/pricing-section").then((m) => m.PricingSection),
);
const CategoryArchSection = dynamic(() =>
  import("@/components/landing/category-arch-section").then((m) => m.CategoryArchSection),
);
const ShowcaseSection = dynamic(() =>
  import("@/components/landing/showcase-section").then((m) => m.ShowcaseSection),
);
const TestimonialsSection = dynamic(() =>
  import("@/components/landing/testimonials-section").then((m) => m.TestimonialsSection),
);
const TrustSection = dynamic(() =>
  import("@/components/landing/trust-section").then((m) => m.TrustSection),
);
import { SiteFooter } from "@/components/landing/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
const SliderSection = dynamic(() =>
  import("@/components/landing/slider-section").then((m) => m.SliderSection),
);

export const metadata: Metadata = pageMetadata("home");

/**
 * Below-the-fold sections are dynamic-imported (performance): their JS
 * loads in lazy chunks after the hero, while SSR still renders their
 * HTML so search engines see the full content.
 *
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
<<<<<<< HEAD
        <CategoryArchSection />
=======
>>>>>>> 5d1869ac7d91f5d625f3082c2e4af1ad27d9396f
        <CustomerSection />
        <BusinessSection />
        <GrowthSection />
        <CustomerBenefitsSection />
        <CollectionsSection />
        <ShowcaseSection />
<<<<<<< HEAD
=======
        <CategoryArchSection />
>>>>>>> 5d1869ac7d91f5d625f3082c2e4af1ad27d9396f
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
