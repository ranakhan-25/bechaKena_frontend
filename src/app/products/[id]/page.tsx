import type { Metadata } from "next";

import { SiteFooter } from "@/components/landing/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { ProductDetailsPage } from "@/components/shop/details-pages";
import { productMeta } from "@/lib/api/server-details";
import { itemMetadata, noIndexMetadata } from "@/lib/config/seo";
import { routes } from "@/lib/constants/routes";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const item = await productMeta(id);
  if (!item) return noIndexMetadata("পণ্যের বিস্তারিত");
  return itemMetadata({
    title: item.name,
    description: item.description,
    path: routes.productDetails(id),
    imageUrl: item.imageUrl,
  });
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <>
      <SiteHeader />
      <ProductDetailsPage id={id} />
      <SiteFooter />
    </>
  );
}
