"use client";

import { AuthGuard } from "@/components/auth/auth-guard";
import { landingContainerClass } from "@/components/landing/landing-section";
import { useLanguage } from "@/lib/i18n/language-context";
import { cn } from "@/lib/utils/cn";

/** Settings placeholder until account settings are built (no fake data). */
export function SettingsPageContent() {
  const { t } = useLanguage();
  return (
    <main className="bg-stone-50">
      <AuthGuard>
        <div className={cn(landingContainerClass, "max-w-3xl py-12 sm:py-16")}>
          <h1 className="text-3xl font-bold text-stone-900">{t.settingsPage.title}</h1>
          <div className="mt-8 rounded-2xl border-2 border-dashed border-emerald-200 bg-emerald-50/50 px-6 py-14 text-center">
            <p className="text-lg font-semibold text-stone-800">{t.settingsPage.comingSoon}</p>
            <p className="mt-2 text-sm leading-relaxed text-stone-500">
              {t.settingsPage.description}
            </p>
          </div>
        </div>
      </AuthGuard>
    </main>
  );
}
