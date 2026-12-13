import type { Metadata } from "next";

import { pageMetadata } from "@/lib/config/seo";

import { PageBanner } from "@/components/banners/page-banner";
import { SiteFooter } from "@/components/landing/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { ShopListPageContent } from "@/components/shop/shop-list-page-content";

export const metadata: Metadata = pageMetadata("businesses");

/** All businesses — navbar Shop dropdown destination, shared navbar/footer. */
export default function BusinessesPage() {
  return (
    <>
      <SiteHeader />
      <main>
        <PageBanner page="businesses" />
        <ShopListPageContent kind="businesses" />
      </main>
      <SiteFooter />
    </>
  );
}
