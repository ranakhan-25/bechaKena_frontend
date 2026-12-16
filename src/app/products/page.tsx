import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { pageMetadata } from "@/lib/config/seo";
import { routes } from "@/lib/constants/routes";

import { PageBanner } from "@/components/banners/page-banner";
import { SiteFooter } from "@/components/landing/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { ShopListPageContent } from "@/components/shop/shop-list-page-content";

export const metadata: Metadata = pageMetadata("products");

/** All products — navbar Shop dropdown destination, shared navbar/footer. */
export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string | string[]; offer?: string }>;
}) {
  // Old share links /products?id=<id> go to the details route.
  const { id, offer } = await searchParams;
  if (typeof id === "string" && id)
    redirect(routes.shopDetails("products", encodeURIComponent(id)));
  return (
    <>
      <SiteHeader />
      <main>
        <PageBanner page="products" />
        <ShopListPageContent kind="products" initialOffer={offer === "1"} />
      </main>
      <SiteFooter />
    </>
  );
}
