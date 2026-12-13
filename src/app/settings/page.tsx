import type { Metadata } from "next";

import { noIndexMetadata } from "@/lib/config/seo";

import { SiteFooter } from "@/components/landing/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { SettingsPageContent } from "@/components/settings/settings-page-content";

export const metadata: Metadata = noIndexMetadata("সেটিংস");

export default function SettingsPage() {
  return (
    <>
      <SiteHeader />
      <SettingsPageContent />
      <SiteFooter />
    </>
  );
}
