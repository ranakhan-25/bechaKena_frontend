import type { Metadata } from "next";
import { SiteFooter } from "@/components/landing/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { FollowedBusinessesPage } from "@/components/shop/followed-page";

export const metadata: Metadata = { title: "ফলো করা ব্যবসা | বেচাকেনা", robots: { index: false } };

export default function FollowedPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-7xl">
        <FollowedBusinessesPage />
      </main>
      <SiteFooter />
    </>
  );
}
