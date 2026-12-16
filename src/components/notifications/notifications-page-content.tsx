"use client";

import { AuthGuard } from "@/components/auth/auth-guard";
import { landingContainerClass } from "@/components/landing/landing-section";
import { NotificationsList } from "@/components/notifications/notifications-list";
import { useLanguage } from "@/lib/i18n/language-context";
import { cn } from "@/lib/utils/cn";

export function NotificationsPageContent() {
  const { t } = useLanguage();
  return (
    <main className="bg-stone-50">
      <AuthGuard>
        <div className={cn(landingContainerClass, "max-w-3xl py-8 sm:py-16")}>
          <h1 className="text-2xl font-bold text-stone-900 sm:text-3xl">{t.notificationsPage.title}</h1>
          <p className="mt-2 leading-relaxed text-stone-600">{t.notificationsPage.description}</p>
          <div className="mt-8">
            <NotificationsList />
          </div>
        </div>
      </AuthGuard>
    </main>
  );
}
