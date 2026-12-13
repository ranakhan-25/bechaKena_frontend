import type { Metadata } from "next";

import { SiteFooter } from "@/components/landing/site-footer";
import { SiteHeader } from "@/components/landing/site-header";
import { landingContainerClass } from "@/components/landing/landing-section";
import { NotificationsList } from "@/components/notifications/notifications-list";
import { cn } from "@/lib/utils/cn";

export const metadata: Metadata = { title: "নোটিফিকেশন" };

/** Notifications section: all of the user's notifications in one place. */
export default function NotificationsPage() {
  return (
    <>
      <SiteHeader />
      <main className="bg-stone-50">
        <div className={cn(landingContainerClass, "max-w-3xl py-12 sm:py-16")}>
          <h1 className="text-3xl font-bold text-stone-900">নোটিফিকেশন</h1>
          <p className="mt-2 leading-relaxed text-stone-600">
            আপনার সব নোটিফিকেশন এখানে দেখা যাবে।
          </p>
          <div className="mt-8">
            <NotificationsList />
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
