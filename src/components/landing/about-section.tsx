"use client";

import Link from "next/link";

import { LandingSection, SectionHeading } from "@/components/landing/landing-section";
import { landingContentByLanguage } from "@/components/landing/landing-content";
import { useAuth } from "@/lib/auth/auth-context";
import { useLanguage } from "@/lib/i18n/language-context";
import { Card } from "@/components/ui/card";

export function AboutSection() {
  const { language } = useLanguage();
  const { user, isLoading } = useAuth();
  const { about } = landingContentByLanguage[language];

  return (
    <LandingSection id="about" sectionKey="about">
      <SectionHeading {...about.heading} />
      <div className="mt-10 grid gap-4 md:grid-cols-3">
        {about.points.map((point) => (
          <Card
            key={point.title}
            className="flex h-full flex-col border-emerald-900/10 transition duration-300 hover:-translate-y-1 hover:shadow-md"
          >
            <h3 className="text-lg font-semibold text-emerald-900">{point.title}</h3>
            <p className="mt-2 flex-1 leading-relaxed text-stone-600">{point.description}</p>
            <Link
              href={user ? point.hrefLoggedIn : point.href}
              aria-hidden={isLoading || undefined}
              tabIndex={isLoading ? -1 : undefined}
              className={`mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 transition hover:text-emerald-900 ${isLoading ? "opacity-0" : ""}`}
            >
              {user ? point.linkLabelLoggedIn : point.linkLabel}
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </Link>
          </Card>
        ))}
      </div>
    </LandingSection>
  );
}
