"use client";

import { useCallback, useEffect, useState } from "react";

import { LandingSection, SectionHeading } from "@/components/landing/landing-section";
import { landingContentByLanguage } from "@/components/landing/landing-content";
import { useLanguage } from "@/lib/i18n/language-context";
import { cn } from "@/lib/utils/cn";

/**
 * Testimonials section (user request, 2026-12-13): 3-4 people,
 * ONE testimonial visible at a time, auto-sliding with a smooth
 * transition; pauses on hover/focus/touch, dots + arrows for
 * manual navigation, reduced-motion respected (no auto-slide).
 *
 * Data-driven: entries come from landing-content now and admin
 * CMS/API later (same shape). Honesty rule: no invented people,
 * reviews or ratings presented as real — until real testimonials
 * are added from admin, entries are clearly marked examples with
 * generic role labels and a placeholder avatar, no star ratings.
 */

const AUTO_SLIDE_MS = 5000;

function QuoteMark() {
  return (
    <svg viewBox="0 0 48 36" aria-hidden="true" className="h-7 w-9 sm:h-9 sm:w-12">
      <defs>
        <linearGradient id="testimonial-quote" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#059669" />
          <stop offset="1" stopColor="#d97706" />
        </linearGradient>
      </defs>
      <path
        d="M0 36V20.4C0 8.9 6.8 1.8 18 0l1.8 6.6C13.9 8.1 10.8 11.4 10.5 16H20v20Zm28 0V20.4C28 8.9 34.8 1.8 46 0l1.8 6.6C41.9 8.1 38.8 11.4 38.5 16H48v20Z"
        fill="url(#testimonial-quote)"
        opacity="0.9"
      />
    </svg>
  );
}

function AvatarPlaceholder({ roleLabel }: { roleLabel: string }) {
  return (
    <span
      aria-hidden="true"
      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-t-full rounded-b-2xl bg-gradient-to-br from-emerald-600 via-teal-500 to-amber-500 text-base font-extrabold text-white shadow-md shadow-emerald-900/15 sm:h-14 sm:w-14 sm:text-lg"
    >
      {roleLabel.slice(0, 1)}
    </span>
  );
}

export function TestimonialsSection() {
  const { language } = useLanguage();
  const { testimonials } = landingContentByLanguage[language];
  const items = testimonials.items;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const goTo = useCallback(
    (next: number) => setIndex(((next % items.length) + items.length) % items.length),
    [items.length],
  );

  useEffect(() => {
    if (paused || items.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % items.length);
    }, AUTO_SLIDE_MS);
    return () => window.clearInterval(timer);
  }, [paused, items.length]);

  const hasExamples = items.some((item) => item.isExample);

  return (
    <LandingSection id="testimonials" sectionKey="testimonials">
      <SectionHeading {...testimonials.heading} />
      {hasExamples ? (
        <p className="mx-auto mt-3 max-w-xl text-center text-xs font-medium text-amber-700 sm:text-sm">
          {testimonials.exampleNote}
        </p>
      ) : null}

      <div
        className="relative mx-auto mt-6 max-w-3xl sm:mt-9"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
        onTouchStart={() => setPaused(true)}
        onTouchEnd={() => setPaused(false)}
      >
        <div className="overflow-hidden rounded-t-[5rem] rounded-b-3xl border border-emerald-900/10 bg-gradient-to-b from-emerald-50/80 via-white to-amber-50/70 shadow-sm shadow-emerald-900/5">
          <div
            className="flex transition-transform duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none"
            style={{ transform: `translateX(-${index * 100}%)` }}
          >
            {items.map((item, itemIndex) => (
              <figure
                key={`${item.roleLabel}-${itemIndex}`}
                aria-hidden={itemIndex !== index}
                className="flex w-full shrink-0 flex-col items-center px-6 py-8 text-center sm:px-12 sm:py-11"
              >
                <QuoteMark />
                <blockquote className="mt-4 max-w-xl text-base font-medium leading-relaxed text-stone-800 sm:mt-5 sm:text-xl">
                  {item.quote}
                </blockquote>
                <figcaption className="mt-5 flex items-center gap-3 sm:mt-6">
                  <AvatarPlaceholder roleLabel={item.roleLabel} />
                  <span className="text-left">
                    <span className="block text-sm font-bold text-stone-900 sm:text-base">
                      {item.roleLabel}
                    </span>
                    {item.isExample ? (
                      <span className="mt-0.5 inline-block rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                        {testimonials.exampleLabel}
                      </span>
                    ) : null}
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>

        <div className="mt-4 flex items-center justify-center gap-4 sm:mt-5">
          <button
            type="button"
            aria-label={testimonials.previousLabel}
            onClick={() => goTo(index - 1)}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-emerald-900/15 bg-white text-emerald-700 shadow-sm transition hover:bg-emerald-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 motion-reduce:transition-none"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" aria-hidden="true">
              <path d="m14.5 5.5-6 6.5 6 6.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <div className="flex items-center gap-2">
            {items.map((item, itemIndex) => (
              <button
                key={`${item.roleLabel}-dot-${itemIndex}`}
                type="button"
                aria-label={`${itemIndex + 1}`}
                aria-current={itemIndex === index}
                onClick={() => goTo(itemIndex)}
                className={cn(
                  "h-2.5 rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 motion-reduce:transition-none",
                  itemIndex === index
                    ? "w-7 bg-gradient-to-r from-emerald-600 to-amber-500"
                    : "w-2.5 bg-stone-300 hover:bg-stone-400",
                )}
              />
            ))}
          </div>
          <button
            type="button"
            aria-label={testimonials.nextLabel}
            onClick={() => goTo(index + 1)}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-emerald-900/15 bg-white text-emerald-700 shadow-sm transition hover:bg-emerald-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 motion-reduce:transition-none"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" aria-hidden="true">
              <path d="m9.5 5.5 6 6.5-6 6.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </div>
    </LandingSection>
  );
}
