import type { Metadata } from "next";

import { pageMetadata } from "@/lib/config/seo";

import { PageBanner } from "@/components/banners/page-banner";
import { SiteFooter } from "@/components/landing/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { ShopListPageContent } from "@/components/shop/shop-list-page-content";

export const metadata: Metadata = pageMetadata("products");

/** All products — navbar Shop dropdown destination, shared navbar/footer. */
export default function ProductsPage() {
  return (
    <>
      <SiteHeader />
      <main>
        <PageBanner page="products" />
        <ShopListPageContent kind="products" />
      </main>
      <SiteFooter />
    </>
  );
}
