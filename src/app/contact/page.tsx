import type { Metadata } from "next";

import { pageMetadata } from "@/lib/config/seo";

import { PageBanner } from "@/components/banners/page-banner";
import { ContactSection } from "@/components/landing/contact-section";
import { SiteFooter } from "@/components/landing/site-footer";
import { SiteHeader } from "@/components/layout/site-header";

export const metadata: Metadata = pageMetadata("contact");

/**
 * Contact — navbar menu page (own route, user rule 2026-12-13):
 * contact banner section + contact content section (shared landing
 * section component; honest placeholder until admin-manageable
 * contact details exist — no invented phone/email/address).
 */
export default function ContactPage() {
  return (
    <>
      <SiteHeader />
      <main>
        <PageBanner page="contact" />
        <ContactSection />
      </main>
      <SiteFooter />
    </>
  );
}
