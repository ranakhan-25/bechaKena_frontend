import Link from "next/link";

import { landingContainerClass } from "@/components/landing/landing-section";
import { landingContent } from "@/components/landing/landing-content";
import { Badge } from "@/components/ui/badge";
import { buttonClassName } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { sectionBackground } from "@/lib/config/section-theme";
import { cn } from "@/lib/utils/cn";

export function HeroSection() {
  const { hero } = landingContent;

  return (
    <section
      className="relative overflow-hidden"
      style={{ background: sectionBackground("hero") }}
    >
      <div aria-hidden="true" className="bg-bk-dots pointer-events-none absolute inset-0 opacity-60" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-emerald-200/40 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 bottom-0 h-80 w-80 rounded-full bg-amber-200/40 blur-3xl"
      />
      <div
        className={cn(
          landingContainerClass,
          "relative grid items-center gap-10 py-14 sm:py-20 lg:grid-cols-2 lg:gap-14",
        )}
      >
        <div className="animate-fade-up">
          <Badge className="bg-emerald-100 px-3 py-1 text-sm text-emerald-900">{hero.badge}</Badge>
          <h1 className="mt-5 text-4xl font-bold leading-snug text-stone-900 sm:text-5xl">
            {hero.title}
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-stone-600">{hero.description}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={hero.primaryCta.href} className={buttonClassName("primary", "px-6 py-3 text-base shadow-sm")}>
              {hero.primaryCta.label}
            </Link>
            <a href={hero.secondaryCta.href} className={buttonClassName("secondary", "px-6 py-3 text-base")}>
              {hero.secondaryCta.label}
            </a>
          </div>
          <ul className="mt-8 grid max-w-xl grid-cols-1 gap-2.5 text-sm font-medium text-stone-700 sm:grid-cols-2">
            {hero.highlights.map((item) => (
              <li key={item} className="flex items-center gap-2">
                <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 shrink-0 text-emerald-700" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 6L9 17l-5-5" />
                </svg>
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="animate-fade-up [animation-delay:120ms]">
          <Card className="border-emerald-900/10 p-6 shadow-lg shadow-emerald-900/5 sm:p-8">
            <h2 className="text-lg font-semibold text-emerald-900">{hero.panelTitle}</h2>
            <ul className="mt-5 space-y-3">
              {hero.panelItems.map((item) => (
                <li
                  key={item}
                  className="flex items-center justify-between gap-3 rounded-lg bg-emerald-50/70 px-4 py-3 text-sm font-medium text-stone-800"
                >
                  {item}
                  <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-emerald-600" />
                </li>
              ))}
            </ul>
            <p className="mt-5 text-sm leading-relaxed text-stone-500">
              বিক্রি, স্টক আর হিসাব — সব তথ্য এক ড্যাশবোর্ডে, দোকানদার ও কর্মচারী প্রত্যেকে নিজের
              পারমিশন অনুযায়ী দেখবেন।
            </p>
          </Card>
        </div>
      </div>
    </section>
  );
}
