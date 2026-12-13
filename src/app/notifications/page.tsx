import type { Metadata } from "next";

import { SiteFooter } from "@/components/landing/site-footer";
import { SiteHeader } from "@/components/landing/site-header";
import { NotificationsPageContent } from "@/components/notifications/notifications-page-content";

export const metadata: Metadata = { title: "নোটিফিকেশন" };

/** Notifications section: all of the user's notifications in one place. */
export default function NotificationsPage() {
  return (
    <>
      <SiteHeader />
      <NotificationsPageContent />
      <SiteFooter />
    </>
  );
}
