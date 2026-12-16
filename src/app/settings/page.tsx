import type { Metadata } from "next";

import { noIndexMetadata } from "@/lib/config/seo";

import { SiteFooter } from "@/components/landing/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { PersonalSettingsPage } from "@/components/settings/personal-settings";

export const metadata: Metadata = noIndexMetadata("সেটিংস");

export default function SettingsPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-7xl px-3 py-4 sm:px-4"><PersonalSettingsPage /></main>
      <SiteFooter />
    </>
  );
}
