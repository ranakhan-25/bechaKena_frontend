"use client";

import Image from "next/image";
import { useId } from "react";

import {
  type AudienceSectionCopy,
  type LandingFeatureIcon,
} from "@/components/landing/landing-content";
import { JoinCta } from "@/components/landing/join-cta";
import { LandingSection, SectionHeading } from "@/components/landing/landing-section";
import { GradientDefs } from "@/components/ui/gradient-defs";
import type { LandingSectionKey } from "@/lib/config/section-theme";
import { cn } from "@/lib/utils/cn";

/** Inline stroke icons (no icon dependency); keyed by landing-content. */
const benefitIconPaths: Record<LandingFeatureIcon, string[]> = {
  cart: [
    "M3 4h2l2.4 12.2a1.5 1.5 0 0 0 1.5 1.2h8.9a1.5 1.5 0 0 0 1.5-1.2L21 8H6",
    "M9 21a1 1 0 1 0 0-2 1 1 0 0 0 0 2ZM18 21a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z",
  ],
  box: ["M21 8l-9-5-9 5v8l9 5 9-5V8Z", "M3 8l9 5 9-5", "M12 13v8"],
  book: [
    "M4 19.5A2.5 2.5 0 0 1 6.5 17H20V4H6.5A2.5 2.5 0 0 0 4 6.5v13Z",
    "M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5",
  ],
  calendar: [
    "M5 5h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z",
    "M4 10h16",
    "M8 3v4M16 3v4",
  ],
  chart: ["M4 20V10", "M10 20V4", "M16 20v-7", "M22 20H2"],
  wallet: [
    "M3 7a2 2 0 0 1 2-2h13a1 1 0 0 1 1 1v2",
    "M3 7v10a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1H5a2 2 0 0 1-2-2Z",
    "M16.5 14h.01",
  ],
  tag: ["M12 2H2v10l9.3 9.3a1 1 0 0 0 1.4 0l8.6-8.6a1 1 0 0 0 0-1.4L12 2Z", "M7 7h.01"],
  users: [
    "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2",
    "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z",
    "M22 21v-2a4 4 0 0 0-3-3.9",
    "M16 3.1a4 4 0 0 1 0 7.8",
  ],
  search: ["M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Z", "m21 21-4.3-4.3"],
  pin: [
    "M12 21s-6.5-5.1-6.5-10A6.5 6.5 0 0 1 12 4.5 6.5 6.5 0 0 1 18.5 11c0 4.9-6.5 10-6.5 10Z",
    "M12 13.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z",
  ],
  bell: ["M18 9a6 6 0 1 0-12 0c0 6-2.5 7-2.5 7h17S18 15 18 9Z", "M10 20a2.2 2.2 0 0 0 4 0"],
  shield: ["M12 22s8-3.6 8-10V5l-8-3-8 3v7c0 6.4 8 10 8 10Z", "m9 11.5 2 2 4-4.5"],
};

/**
 * One audience section (customer / seller-business), reused twice
 * with alternating image/content sides (user design, 2026-12-13):
 * one image + all benefits with gradient icons, interactive cards
 * (hover lift + icon animation, tap feedback, reduced-motion safe).
 * Copy/image from landing-content (admin CMS later); CTA follows
 * the hero login/dashboard rule via the shared JoinCta.
 */
export function AudienceSection({
  id,
  sectionKey,
  content,
  reverse = false,
}: {
  id: string;
  sectionKey: LandingSectionKey;
  content: AudienceSectionCopy;
  reverse?: boolean;
}) {
  const gradientId = useId().replace(/:/g, "");
  return (
    <LandingSection id={id} sectionKey={sectionKey}>
      <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
        <div className={cn("animate-fade-up", reverse && "lg:order-2")}>
          <div className="group relative overflow-hidden rounded-3xl border border-emerald-900/10 shadow-lg shadow-emerald-900/10 transition duration-500 hover:shadow-xl hover:shadow-emerald-900/15 motion-reduce:transition-none">
            <Image
              src={content.image}
              alt={content.imageAlt}
              width={640}
              height={520}
              unoptimized
              className="h-auto w-full transition duration-700 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-emerald-900/10 to-transparent opacity-0 transition duration-500 group-hover:opacity-100 motion-reduce:transition-none"
            />
          </div>
        </div>

        <div className={cn("animate-fade-up [animation-delay:120ms]", reverse && "lg:order-1")}>
          <SectionHeading {...content.heading} align="left" />
          <ul className="mt-8 grid gap-3 sm:grid-cols-2">
            {content.items.map((item, index) => (
              <li
                key={item.title}
                className="group rounded-2xl border border-emerald-900/10 bg-white/90 px-4 py-4 shadow-sm shadow-emerald-900/5 transition duration-300 hover:-translate-y-1 hover:border-emerald-300 hover:shadow-lg hover:shadow-emerald-900/10 active:scale-[0.98] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-700 via-teal-600 to-amber-600 text-white shadow-sm transition duration-300 group-hover:-rotate-6 group-hover:scale-110 motion-reduce:transition-none motion-reduce:group-hover:rotate-0 motion-reduce:group-hover:scale-100">
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    className="h-5 w-5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    {benefitIconPaths[item.icon].map((path) => (
                      <path key={path} d={path} />
                    ))}
                  </svg>
                </span>
                <h3 className="mt-3 flex items-center gap-1 font-semibold text-stone-900">
                  {item.title}
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    className="h-3.5 w-3.5 shrink-0 opacity-0 transition duration-300 group-hover:translate-x-0.5 group-hover:opacity-100 motion-reduce:transition-none"
                    fill="none"
                    stroke={`url(#${gradientId}-${index})`}
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <GradientDefs id={`${gradientId}-${index}`} />
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-stone-600">{item.description}</p>
              </li>
            ))}
          </ul>
          <div className="mt-8">
            <JoinCta cta={content.cta} ctaLoggedIn={content.ctaLoggedIn} />
          </div>
        </div>
      </div>
    </LandingSection>
  );
}
