"use client";

import Image from "next/image";

import {
  aboutJourneyContentByLanguage,
  type AboutJourneyRow,
} from "@/components/about/about-journey-content";
import { landingContainerClass } from "@/components/landing/landing-section";
import { useLanguage } from "@/lib/i18n/language-context";
import { cn } from "@/lib/utils/cn";

/**
 * About page journey section (user example, 2026-12-13): the About
 * banner was removed and the page is now eyebrow + centred title +
 * subtitle, then 5 alternating image/text rows, each wrapped in a
 * thick dark-teal curved capsule outline like the example (user-
 * requested exception to the usual rounded-lg rule, this section
 * only). Content: about-journey-content.ts (admin CMS later).
 * The landing page's own About section is unchanged.
 */

const iconPaths: Record<AboutJourneyRow["icon"], React.ReactNode> = {
  store: (
    <>
      <path d="M4 7l1.5-3h13L20 7" />
      <path d="M4 7v13h16V7" />
      <path d="M4 7a2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 6 0 2.5 2.5 0 0 0 5 0" />
      <path d="M9.5 20v-5h5v5" />
    </>
  ),
  cart: (
    <>
      <circle cx="9" cy="20" r="1.6" />
      <circle cx="17" cy="20" r="1.6" />
      <path d="M3 3h2l2.4 12.2a1.5 1.5 0 0 0 1.5 1.2h7.9a1.5 1.5 0 0 0 1.5-1.2L20 7H6" />
    </>
  ),
  ledger: (
    <>
      <path d="M5 3h13a1 1 0 0 1 1 1v17H6a2 2 0 0 1-2-2V4a1 1 0 0 1 1-1Z" />
      <path d="M4 17a2 2 0 0 1 2-2h13" />
      <path d="M8.5 7.5h6M8.5 11h4" />
    </>
  ),
  users: (
    <>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M3 20v-1.5A4.5 4.5 0 0 1 7.5 14h3A4.5 4.5 0 0 1 15 18.5V20" />
      <path d="M16 5.2a3.5 3.5 0 0 1 0 5.9M18.5 14.6A4.5 4.5 0 0 1 21 18.5V20" />
    </>
  ),
  ahead: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m15.5 8.5-2 5-5 2 2-5 5-2Z" />
    </>
  ),
};

function JourneyRow({ row, index }: { row: AboutJourneyRow; index: number }) {
  const reversed = index % 2 === 1;
  return (
    <article
      className={cn(
        "flex flex-col gap-4 rounded-[2.5rem] border-[3px] border-teal-900 bg-white p-4 shadow-sm sm:p-5",
        "md:flex-row md:items-center md:gap-8 md:rounded-[999px] md:p-6 lg:gap-12 lg:px-10",
        reversed && "md:flex-row-reverse",
      )}
    >
      <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden rounded-[2rem] md:aspect-auto md:h-56 md:w-[46%] md:rounded-[999px] lg:h-64">
        <Image
          src={row.image.src}
          alt={row.image.alt}
          fill
          sizes="(max-width: 768px) 100vw, 46vw"
          className="object-cover"
        />
      </div>
      <div className={cn("min-w-0 flex-1 px-1 pb-1 md:px-2 md:pb-0", reversed ? "md:pl-6 lg:pl-10" : "md:pr-6 lg:pr-10")}>
        <span
          aria-hidden="true"
          className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-sm"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-6 w-6"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {iconPaths[row.icon]}
          </svg>
        </span>
        <h2 className="bk-title mt-3 text-xl font-extrabold leading-snug text-teal-950 sm:text-2xl">
          {row.title}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-stone-600 sm:text-base">
          {row.description}
        </p>
      </div>
    </article>
  );
}

export function AboutJourneySection() {
  const { language } = useLanguage();
  const content = aboutJourneyContentByLanguage[language];

  return (
    <section className="bg-gradient-to-b from-emerald-50/70 via-white to-amber-50/60 py-6 sm:py-10">
      <div className={landingContainerClass}>
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-bold tracking-wide text-amber-600">
            {content.eyebrow}
          </p>
          <h1 className="bk-title mt-1.5 pb-1 text-3xl font-extrabold leading-[1.25] text-teal-950 sm:text-5xl">
            {content.title}
          </h1>
          <p className="mt-2.5 text-[15px] leading-relaxed text-stone-600 sm:text-lg">
            {content.subtitle}
          </p>
        </div>
        <div className="mt-6 space-y-5 sm:mt-8 sm:space-y-7">
          {content.rows.map((row, index) => (
            <JourneyRow key={row.title} row={row} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}
