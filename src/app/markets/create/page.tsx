import type { Metadata } from "next";

import { noIndexMetadata } from "@/lib/config/seo";

import { MarketRequestForm } from "@/components/create/create-forms";
import { SiteFooter } from "@/components/landing/site-footer";
import { SiteHeader } from "@/components/layout/site-header";

export const metadata: Metadata = noIndexMetadata("মার্কেট তৈরির অনুরোধ");

/**
 * Market creation REQUEST form (user rule, 2026-12-14): a ব্যবসায়ী
 * requests, admin approves — the market goes live only after
 * approval. Reached from the /markets hero button.
 */
export default function MarketCreatePage() {
  return (
    <>
      <SiteHeader />
      <main>
        <MarketRequestForm />
      </main>
      <SiteFooter />
    </>
  );
}
