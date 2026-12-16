import type { Metadata } from "next";

import { SiteFooter } from "@/components/landing/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { BusinessDetailsPage } from "@/components/shop/details-pages";
import { businessMeta } from "@/lib/api/server-details";
import { itemMetadata, noIndexMetadata } from "@/lib/config/seo";
import { routes } from "@/lib/constants/routes";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const item = await businessMeta(id);
  if (!item) return noIndexMetadata("ব্যবসার বিস্তারিত");
  return itemMetadata({
    title: item.name,
    description: item.description,
    path: routes.businessDetails(id),
    imageUrl: item.imageUrl,
  });
}

export default async function BusinessPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <>
      <SiteHeader />
      <BusinessDetailsPage id={id} />
      <SiteFooter />
    </>
  );
}
