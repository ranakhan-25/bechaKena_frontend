"use client";

import { useId } from "react";

import { LandingSection, SectionHeading } from "@/components/landing/landing-section";
import { landingContentByLanguage } from "@/components/landing/landing-content";
import { useLanguage } from "@/lib/i18n/language-context";

/**
 * Trust section (user request, 2026-12-13): why both buyers
 * (ক্রেতা) and sellers (ব্যবসায়ী) can trust BechaKena, split into
 * two clearly labelled groups in arch-topped panels echoing the
 * brand market-arch motif. Trust comes from how the system works
 * — transparent ledger, append-only records, role-based privacy,
 * verified payments, dispute handling. No fake testimonials,
 * ratings, user counts, partner logos or invented guarantees.
 * Copy from landing-content (admin CMS later); no eyebrow/badge.
 */

function ShieldCheckIcon({ className }: { className?: string }) {
  const gradientId = useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#059669" />
          <stop offset="1" stopColor="#d97706" />
        </linearGradient>
      </defs>
      <path
        d="M12 2.8 4.5 5.6v5.9c0 4.9 3.2 8 7.5 9.7 4.3-1.7 7.5-4.8 7.5-9.7V5.6Z"
        fill={`url(#${gradientId})`}
      />
      <path
        d="m8.6 11.8 2.3 2.3 4.5-4.7"
        stroke="#ffffff"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function TrustGroup({
  title,
  items,
  accentClass,
  panelClass,
}: {
  title: string;
  items: Array<{ title: string; description: string }>;
  accentClass: string;
  /** Light gradient panel background (user, 2026-12-13: the two
      trust panels get two different brand gradients). */
  panelClass: string;
}) {
  return (
    <div
      className={`relative overflow-hidden rounded-lg rounded-tl-[150px] rounded-tr-[150px] border border-emerald-900/10 px-5 pb-5 pt-6 shadow-sm shadow-emerald-900/5 sm:px-8 sm:pb-6 sm:pt-7 ${panelClass}`}
    >
      <div
        aria-hidden="true"
        className={`absolute inset-x-0 top-0 h-2.5 bg-gradient-to-r ${accentClass}`}
      />
      <h3 className="bk-title text-center text-xl font-extrabold sm:text-2xl">{title}</h3>
      <ul className="mt-4 space-y-3 text-left sm:mt-5 sm:space-y-4">
        {items.map((item) => (
          <li key={item.title} className="flex gap-3">
            <ShieldCheckIcon className="mt-0.5 h-5 w-5 shrink-0 sm:h-6 sm:w-6" />
            <div>
              <h4 className="text-[15px] font-semibold text-stone-900 sm:text-base">
                {item.title}
              </h4>
              <p className="mt-0.5 text-sm leading-relaxed text-stone-600">
                {item.description}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function TrustSection() {
  const { language } = useLanguage();
  const { trust } = landingContentByLanguage[language];

  return (
    <LandingSection id="trust" sectionKey="trust">
      <SectionHeading {...trust.heading} />
      <div className="mx-auto mt-5 grid max-w-5xl gap-4 sm:mt-5 sm:gap-6 md:grid-cols-2">
        <TrustGroup
          {...trust.buyerGroup}
          accentClass="from-emerald-600 via-teal-500 to-amber-500"
          panelClass="bg-gradient-to-br from-emerald-100 via-teal-50 to-cyan-100"
        />
        <TrustGroup
          {...trust.sellerGroup}
          accentClass="from-amber-500 via-orange-400 to-emerald-600"
          panelClass="bg-gradient-to-br from-amber-100 via-orange-50 to-yellow-100"
        />
      </div>
      <p className="mx-auto mt-4 max-w-2xl text-center text-sm font-medium leading-[1.55] text-stone-700 sm:mt-6 sm:text-base">
        {trust.closing}
      </p>
    </LandingSection>
  );
}
