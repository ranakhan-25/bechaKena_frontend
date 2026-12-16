import type { Metadata } from "next";

import { pageMetadata } from "@/lib/config/seo";

import { ContactPageContent } from "@/components/contact/contact-page-content";
import { SiteFooter } from "@/components/landing/site-footer";
import { SiteHeader } from "@/components/layout/site-header";

export const metadata: Metadata = pageMetadata("contact");

/**
 * Contact — navbar menu page (own route, user rule 2026-12-13).
 * Example-style page (user instruction, 2026-12-13): photo banner
 * with wave edge + message form + find-out-more cards. No invented
 * phone/email/address/socials. Landing contact section unchanged.
 */
export default function ContactPage() {
  return (
    <>
      <SiteHeader />
      <main>
        <ContactPageContent />
      </main>
      <SiteFooter />
    </>
  );
}
