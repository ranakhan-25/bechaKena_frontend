import type { Metadata } from "next";

import { AboutSection } from "@/components/landing/about-section";
import { ContactSection } from "@/components/landing/contact-section";
import { ContentSection } from "@/components/landing/content-section";
import { HeroSection } from "@/components/landing/hero-section";
import { MarketSection } from "@/components/landing/market-section";
import { PricingSection } from "@/components/landing/pricing-section";
import { SiteFooter } from "@/components/landing/site-footer";
import { SiteHeader } from "@/components/landing/site-header";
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
 */
export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main>
        <HeroSection />
        <SliderSection />
        <ContentSection />
        <MarketSection />
        <AboutSection />
        <PricingSection />
        <ContactSection />
      </main>
      <SiteFooter />
    </>
  );
}
