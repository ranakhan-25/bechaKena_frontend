import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { pageMetadata } from "@/lib/config/seo";
import { routes } from "@/lib/constants/routes";

import { PageBanner } from "@/components/banners/page-banner";
import { SiteFooter } from "@/components/landing/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { ShopListPageContent } from "@/components/shop/shop-list-page-content";

export const metadata: Metadata = pageMetadata("businesses");

/** All businesses — navbar Shop dropdown destination, shared navbar/footer. */
export default async function BusinessesPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string | string[] }>;
}) {
  // Old share links /businesses?id=<id> go to the details route.
  const { id } = await searchParams;
  if (typeof id === "string" && id)
    redirect(routes.shopDetails("businesses", encodeURIComponent(id)));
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
