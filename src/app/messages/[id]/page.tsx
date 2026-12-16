import type { Metadata } from "next";
import { SiteFooter } from "@/components/landing/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { ChatPage } from "@/components/messages/message-pages";

export const metadata: Metadata = { title: "মেসেজ | বেচাকেনা", robots: { index: false } };

export default async function MessageThreadPage({
  params,
}: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-7xl">
        <ChatPage conversationId={id} />
      </main>
      <SiteFooter />
    </>
  );
}
