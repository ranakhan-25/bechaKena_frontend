import type { Metadata } from "next";
import { SiteFooter } from "@/components/landing/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { InboxPage } from "@/components/messages/message-pages";

export const metadata: Metadata = { title: "মেসেজ | বেচাকেনা", robots: { index: false } };

export default function MessagesPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-7xl">
        <InboxPage />
      </main>
      <SiteFooter />
    </>
  );
}
