import type { Metadata } from "next";
import dynamic from "next/dynamic";

import { pageMetadata } from "@/lib/config/seo";

const AboutSection = dynamic(() =>
  import("@/components/landing/about-section").then((m) => m.AboutSection),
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
const LandingPricingSection = dynamic(() =>
  import("@/components/landing/pricing-section").then((m) => m.LandingPricingSection),
);
const CollectionsSection = dynamic(() =>
  import("@/components/landing/collections-section").then((m) => m.CollectionsSection),
);
const CustomerBenefitsSection = dynamic(() =>
  import("@/components/landing/customer-benefits-section").then((m) => m.CustomerBenefitsSection),
);
import { HeroSection } from "@/components/landing/hero-section";
const CategoryArchSection = dynamic(() =>
  import("@/components/landing/category-arch-section").then((m) => m.CategoryArchSection),
);
const LandingProductsSection = dynamic(() =>
  import("@/components/landing/products-section").then((m) => m.LandingProductsSection),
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
 * stat cards) -> infinite image slider ->
 * category arch + banner section -> customer section ->
 * seller/business section -> business-growth section ->
 * customer-benefits section -> collections section ->
 * showcase collage section ->
 * trust section -> testimonials slider -> about.
 * Market/contact landing sections removed 2026-12-13 at the user's
 * request. Pricing returned 2026-12-14 as dynamic subscription
 * plans: the section renders only when admin ticked at least one
 * active plan for the landing page, otherwise it stays hidden.
 * Standalone pages /markets, /packages, /contact stay. The old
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
        <LandingProductsSection />
        <CustomerSection />
        <BusinessSection />
        <GrowthSection />
        <CustomerBenefitsSection />
        {/* Packages: renders only when admin ticked >=1 active plan
            for the landing page (user rule, 2026-12-14). */}
        <LandingPricingSection />
        <CollectionsSection />
        <ShowcaseSection />
        <TrustSection />
        <TestimonialsSection />
        <AboutSection />
      </main>
      <SiteFooter />
    </>
  );
}
