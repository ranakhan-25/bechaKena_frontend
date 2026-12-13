import type { Metadata } from "next";

import { noIndexMetadata } from "@/lib/config/seo";

import { SiteFooter } from "@/components/landing/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { ProfilePageContent } from "@/components/profile/profile-page-content";

export const metadata: Metadata = noIndexMetadata("প্রোফাইল");

/**
 * Profile — own route from the navbar profile dropdown (user rule,
 * 2026-12-13). Shared navbar/footer; content is auth-guarded.
 */
export default function ProfilePage() {
  return (
    <>
      <SiteHeader />
      <ProfilePageContent />
      <SiteFooter />
    </>
  );
}
