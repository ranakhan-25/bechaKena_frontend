import type { Metadata } from "next";

import { noIndexMetadata } from "@/lib/config/seo";

import { ProductCreateForm } from "@/components/create/create-forms";
import { SiteFooter } from "@/components/landing/site-footer";
import { SiteHeader } from "@/components/layout/site-header";

export const metadata: Metadata = noIndexMetadata("নতুন পণ্য যোগ করুন");

/**
 * Product create form (user rule, 2026-12-14): reached from the
 * /products hero button and the ব্যবসায়ী dashboard পণ্য section —
 * the SAME form both ways. ব্যবসায়ী-only, guarded in the form.
 */
export default function ProductCreatePage() {
  return (
    <>
      <SiteHeader />
      <main>
        <ProductCreateForm />
      </main>
      <SiteFooter />
    </>
  );
}
