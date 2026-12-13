import type { Metadata } from "next";

import { pageMetadata } from "@/lib/config/seo";

import { AboutJourneySection } from "@/components/about/about-journey-section";
import { SiteFooter } from "@/components/landing/site-footer";
import { SiteHeader } from "@/components/layout/site-header";

export const metadata: Metadata = pageMetadata("about");

/**
 * About — navbar menu page (own route, user rule 2026-12-13).
 * Banner removed (user instruction, 2026-12-13): the page is the
 * journey story section (5 alternating image/text rows). The
 * landing page's own About section is a separate component and is
 * unchanged.
 */
export default function AboutPage() {
  return (
    <>
      <SiteHeader />
      <main>
        <AboutJourneySection />
      </main>
      <SiteFooter />
    </>
  );
}
