import type { Metadata } from "next";

import { SiteFooter } from "@/components/landing/site-footer";
import { SiteHeader } from "@/components/landing/site-header";
import { landingContainerClass } from "@/components/landing/landing-section";
import { cn } from "@/lib/utils/cn";

export const metadata: Metadata = { title: "সেটিংস" };

/** Settings placeholder until account settings are built (no fake data). */
export default function SettingsPage() {
  return (
    <>
      <SiteHeader />
      <main className="bg-stone-50">
        <div className={cn(landingContainerClass, "max-w-3xl py-12 sm:py-16")}>
          <h1 className="text-3xl font-bold text-stone-900">সেটিংস</h1>
          <div className="mt-8 rounded-2xl border-2 border-dashed border-emerald-200 bg-emerald-50/50 px-6 py-14 text-center">
            <p className="text-lg font-semibold text-stone-800">
              সেটিংস শীঘ্রই আসছে
            </p>
            <p className="mt-2 text-sm leading-relaxed text-stone-500">
              অ্যাকাউন্টের সেটিংস এখান থেকে বদলানো যাবে।
            </p>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
