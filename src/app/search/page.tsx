import type { Metadata } from "next";
import { Suspense } from "react";

import { SiteFooter } from "@/components/landing/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { SearchPageContent } from "@/components/search/search-page-content";

export const metadata: Metadata = { title: "পণ্য খুঁজুন" };

/** Product search results — same shared navbar/footer as other pages. */
export default function SearchPage() {
  return (
    <>
      <SiteHeader />
      <Suspense>
        <SearchPageContent />
      </Suspense>
      <SiteFooter />
    </>
  );
}
