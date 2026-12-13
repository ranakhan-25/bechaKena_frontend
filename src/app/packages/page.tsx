import type { Metadata } from "next";

import { pageMetadata } from "@/lib/config/seo";

import { PageBanner } from "@/components/banners/page-banner";
import { PricingSection } from "@/components/landing/pricing-section";
import { SiteFooter } from "@/components/landing/site-footer";
import { SiteHeader } from "@/components/layout/site-header";

export const metadata: Metadata = pageMetadata("packages");

/**
 * Packages — navbar menu page (own route /packages, matching the
 * visible menu label; internal section name stays pricing): packages
 * banner section + packages content section (shared landing section
 * component, honest placeholder until real plans exist — no fake
 * prices).
 */
export default function PackagesPage() {
  return (
    <>
      <SiteHeader />
      <main>
        <PageBanner page="packages" />
        <PricingSection />
      </main>
      <SiteFooter />
    </>
  );
}
