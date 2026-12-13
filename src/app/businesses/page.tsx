import type { Metadata } from "next";

import { SiteFooter } from "@/components/landing/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { ShopListPageContent } from "@/components/shop/shop-list-page-content";

export const metadata: Metadata = { title: "সব ব্যবসা" };

/** All businesses — navbar Shop dropdown destination, shared navbar/footer. */
export default function BusinessesPage() {
  return (
    <>
      <SiteHeader />
      <ShopListPageContent kind="businesses" />
      <SiteFooter />
    </>
  );
}
