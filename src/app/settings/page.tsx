import type { Metadata } from "next";

import { SiteFooter } from "@/components/landing/site-footer";
import { SiteHeader } from "@/components/landing/site-header";
import { SettingsPageContent } from "@/components/settings/settings-page-content";

export const metadata: Metadata = { title: "সেটিংস" };

export default function SettingsPage() {
  return (
    <>
      <SiteHeader />
      <SettingsPageContent />
      <SiteFooter />
    </>
  );
}
