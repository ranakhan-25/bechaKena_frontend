import type { Metadata } from "next";

import { pageMetadata } from "@/lib/config/seo";

import { PageBanner } from "@/components/banners/page-banner";
import { AboutSection } from "@/components/landing/about-section";
import { SiteFooter } from "@/components/landing/site-footer";
import { SiteHeader } from "@/components/layout/site-header";

export const metadata: Metadata = pageMetadata("about");

/**
 * About — navbar menu page (own route, user rule 2026-12-13):
 * about banner section + about content section (the same shared
 * section component the landing page uses; no duplicated copy/code).
 */
export default function AboutPage() {
  return (
    <>
      <SiteHeader />
      <main>
        <PageBanner page="about" />
        <AboutSection />
      </main>
      <SiteFooter />
    </>
  );
}
