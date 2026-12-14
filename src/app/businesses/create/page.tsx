import type { Metadata } from "next";

import { noIndexMetadata } from "@/lib/config/seo";

import { BusinessCreateForm } from "@/components/create/create-forms";
import { SiteFooter } from "@/components/landing/site-footer";
import { SiteHeader } from "@/components/layout/site-header";

export const metadata: Metadata = noIndexMetadata("নতুন ব্যবসা তৈরি করুন");

/**
 * Business create form (user rule, 2026-12-14): reached from the
 * /businesses hero button. ব্যবসায়ী-only, guarded in the form;
 * reuses the registration ব্যবসার তথ্য fields.
 */
export default function BusinessCreatePage() {
  return (
    <>
      <SiteHeader />
      <main>
        <BusinessCreateForm />
      </main>
      <SiteFooter />
    </>
  );
}
