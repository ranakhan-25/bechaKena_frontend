"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { LandingSection, SectionHeading } from "@/components/landing/landing-section";
import { landingContent } from "@/components/landing/landing-content";
import { cn } from "@/lib/utils/cn";

const AUTO_ADVANCE_MS = 5000;
const banglaDigits = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
const toBanglaNumber = (value: number) =>
  String(value).replace(/\d/g, (digit) => banglaDigits[Number(digit)]);

export function SliderSection() {
  const { slider } = landingContent;
  const slides = slider.slides;
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const goTo = useCallback(
    (index: number) => setActive(((index % slides.length) + slides.length) % slides.length),
    [slides.length],
  );

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      setActive((current) => (current + 1) % slides.length);
    }, AUTO_ADVANCE_MS);
    return () => window.clearInterval(timer);
  }, [paused, slides.length]);

  return (
    <LandingSection className="bg-white">
      <SectionHeading {...slider.heading} />
      <div
        className="relative mt-10 overflow-hidden rounded-2xl shadow-lg shadow-emerald-900/10"
        role="region"
        aria-roledescription="carousel"
        aria-label="বেচাকেনার প্রধান সুবিধাসমূহ"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
        onTouchStart={(event) => {
          touchStartX.current = event.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(event) => {
          const start = touchStartX.current;
          const end = event.changedTouches[0]?.clientX;
          touchStartX.current = null;
          if (start === null || end === undefined || Math.abs(end - start) < 40) return;
          goTo(active + (end < start ? 1 : -1));
        }}
      >
        <div
          className="flex transition-transform duration-700 ease-out"
          style={{ transform: `translateX(-${active * 100}%)` }}
        >
          {slides.map((slide, index) => (
            <article
              key={slide.title}
              role="group"
              aria-roledescription="slide"
              aria-label={`${toBanglaNumber(index + 1)} / ${toBanglaNumber(slides.length)}: ${slide.title}`}
              aria-hidden={index !== active}
              className={cn(
                "relative w-full shrink-0 bg-gradient-to-br px-6 py-12 text-white sm:px-12 sm:py-16",
                slide.gradient,
              )}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-24 right-32 h-64 w-64 rounded-full bg-black/10"
              />
              <div className="relative max-w-2xl">
                <h3 className="text-2xl font-bold sm:text-3xl">{slide.title}</h3>
                <p className="mt-3 leading-relaxed text-white/90 sm:text-lg">{slide.description}</p>
                <ul className="mt-6 flex flex-wrap gap-2">
                  {slide.points.map((point) => (
                    <li
                      key={point}
                      className="rounded-full bg-white/15 px-3.5 py-1.5 text-sm font-medium backdrop-blur"
                    >
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>

        <div className="absolute inset-x-0 bottom-4 flex items-center justify-between px-4 sm:px-6">
          <div className="flex gap-2" role="tablist" aria-label="স্লাইড নির্বাচন">
            {slides.map((slide, index) => (
              <button
                key={slide.title}
                type="button"
                role="tab"
                aria-selected={index === active}
                aria-label={`${toBanglaNumber(index + 1)} নম্বর স্লাইড: ${slide.title}`}
                onClick={() => goTo(index)}
                className={cn(
                  "h-2.5 rounded-full transition-all",
                  index === active ? "w-8 bg-white" : "w-2.5 bg-white/50 hover:bg-white/80",
                )}
              />
            ))}
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              aria-label="আগের স্লাইড"
              onClick={() => goTo(active - 1)}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur transition hover:bg-white/30"
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M15 6l-6 6 6 6" />
              </svg>
            </button>
            <button
              type="button"
              aria-label="পরের স্লাইড"
              onClick={() => goTo(active + 1)}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur transition hover:bg-white/30"
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 6l6 6-6 6" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </LandingSection>
  );
}
