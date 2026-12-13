"use client";

import { LandingSection, SectionHeading } from "@/components/landing/landing-section";
import {
  landingContentByLanguage,
  type LandingFeatureIcon,
} from "@/components/landing/landing-content";
import { useLanguage } from "@/lib/i18n/language-context";
import { Card } from "@/components/ui/card";

/** Inline stroke icons (no icon dependency); keyed by landing-content. */
const featureIconPaths: Record<LandingFeatureIcon, string[]> = {
  cart: ["M3 4h2l2.4 12.2a1.5 1.5 0 0 0 1.5 1.2h8.9a1.5 1.5 0 0 0 1.5-1.2L21 8H6", "M9 21a1 1 0 1 0 0-2 1 1 0 0 0 0 2ZM18 21a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z"],
  box: ["M21 8l-9-5-9 5v8l9 5 9-5V8Z", "M3 8l9 5 9-5", "M12 13v8"],
  book: ["M4 19.5A2.5 2.5 0 0 1 6.5 17H20V4H6.5A2.5 2.5 0 0 0 4 6.5v13Z", "M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"],
  calendar: ["M5 5h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z", "M4 10h16", "M8 3v4M16 3v4"],
  chart: ["M4 20V10", "M10 20V4", "M16 20v-7", "M22 20H2"],
  wallet: ["M3 7a2 2 0 0 1 2-2h13a1 1 0 0 1 1 1v2", "M3 7v10a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1H5a2 2 0 0 1-2-2Z", "M16.5 14h.01"],
  tag: ["M12 2H2v10l9.3 9.3a1 1 0 0 0 1.4 0l8.6-8.6a1 1 0 0 0 0-1.4L12 2Z", "M7 7h.01"],
  users: ["M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2", "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z", "M22 21v-2a4 4 0 0 0-3-3.9", "M16 3.1a4 4 0 0 1 0 7.8"],
};

export function ContentSection() {
  const { language } = useLanguage();
  const { features } = landingContentByLanguage[language];

  return (
    <LandingSection id="features" sectionKey="features">
      <SectionHeading {...features.heading} />
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {features.items.map((item) => (
          <Card
            key={item.title}
            className="group h-full border-stone-200/80 transition duration-300 hover:-translate-y-1 hover:border-emerald-300 hover:shadow-md"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 transition group-hover:bg-emerald-700 group-hover:text-white">
              <svg aria-hidden="true" viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                {featureIconPaths[item.icon].map((path) => (
                  <path key={path} d={path} />
                ))}
              </svg>
            </span>
            <h3 className="mt-4 font-semibold text-stone-900">{item.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-stone-600">{item.description}</p>
          </Card>
        ))}
      </div>
    </LandingSection>
  );
}
