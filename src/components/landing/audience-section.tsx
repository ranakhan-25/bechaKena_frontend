"use client";

import Image from "next/image";

import type { AudienceSectionCopy } from "@/components/landing/landing-content";
import { JoinCta } from "@/components/landing/join-cta";
import { LandingSection, SectionHeading } from "@/components/landing/landing-section";
import type { LandingSectionKey } from "@/lib/config/section-theme";
import { cn } from "@/lib/utils/cn";

/**
 * One audience section (customer / seller-business), reused twice
 * with alternating image/content sides (user design, 2026-12-13):
 * image and content columns are equal height on desktop (image
 * fills its column), benefits are a plain text list — no cards,
 * no icons (user feedback, 2026-12-13). Copy/image from
 * landing-content (admin CMS later); CTA follows the hero
 * login/dashboard rule via the shared JoinCta.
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
  return (
    <LandingSection id={id} sectionKey={sectionKey}>
      <div className="grid items-stretch gap-10 lg:grid-cols-2 lg:gap-14">
        <div className={cn("animate-fade-up", reverse && "lg:order-2")}>
          <div className="group relative h-64 overflow-hidden rounded-3xl border border-emerald-900/10 shadow-lg shadow-emerald-900/10 transition duration-500 hover:shadow-xl hover:shadow-emerald-900/15 motion-reduce:transition-none sm:h-80 lg:h-full lg:min-h-[28rem]">
            <Image
              src={content.image}
              alt={content.imageAlt}
              width={640}
              height={520}
              unoptimized
              className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-emerald-900/10 to-transparent opacity-0 transition duration-500 group-hover:opacity-100 motion-reduce:transition-none"
            />
          </div>
        </div>

        <div
          className={cn(
            "flex animate-fade-up flex-col justify-center [animation-delay:120ms]",
            reverse && "lg:order-1",
          )}
        >
          <SectionHeading {...content.heading} align="left" />
          <ul className="mt-8 grid gap-x-8 gap-y-6 sm:grid-cols-2">
            {content.items.map((item) => (
              <li key={item.title}>
                <h3 className="font-semibold text-stone-900">{item.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-stone-600">
                  {item.description}
                </p>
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
