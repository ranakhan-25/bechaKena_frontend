"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";

import { planDurationLabel } from "@/lib/subscription/plan-label";
import { landingContentByLanguage } from "@/components/landing/landing-content";
import { LandingSection, SectionHeading } from "@/components/landing/landing-section";
import { subscriptionPlansService } from "@/lib/api/project-api";
import { useAuth } from "@/lib/auth/auth-context";
import { routes } from "@/lib/constants/routes";
import { useLanguage } from "@/lib/i18n/language-context";
import { cn } from "@/lib/utils/cn";
import type { SubscriptionPlan } from "@/types/subscription";

/**
 * Subscription packages (user rule, 2026-12-14): real plans from
 * GET /subscription-plans — /packages shows plans admin ticked
 * "প্যাকেজ পেজে দেখাবে", the landing section only plans ticked
 * "ল্যান্ডিং পেজে দেখাবে" and renders ONLY when at least one such
 * active plan exists (hidden otherwise). No dummy plans/prices;
 * /packages shows the honest empty state when none are live.
 */
export function PlanCards({ plans }: { plans: SubscriptionPlan[] }) {
  const { t, language, formatNumber } = useLanguage();
  const { user } = useAuth();
  return (
    <div className="mt-5 grid gap-3 sm:mt-6 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
      {plans.map((plan) => {
        const name = language === "bn" ? plan.nameBn : plan.nameEn;
        const description = language === "bn" ? plan.descriptionBn : plan.descriptionEn;
        const features = language === "bn" ? plan.featuresBn : plan.featuresEn;
        return (
          <article
            key={plan.id}
            className={cn(
              "relative flex flex-col rounded-lg border bg-white p-4 shadow-sm transition hover:shadow-md sm:p-5",
              plan.isHighlighted
                ? "border-emerald-300 bg-gradient-to-b from-emerald-50 via-white to-amber-50 ring-2 ring-emerald-200"
                : "border-emerald-900/10",
            )}
          >
            {plan.isHighlighted ? (
              <span className="absolute -top-2.5 left-4 rounded-full bg-gradient-to-r from-emerald-700 via-teal-600 to-amber-600 px-2.5 py-0.5 text-[11px] font-bold text-white shadow-sm">
                {t.subscription.highlightedBadge}
              </span>
            ) : null}
            <h3 className="text-base font-bold text-stone-900 sm:text-lg">{name}</h3>
            {description ? (
              <p className="mt-1 text-xs leading-relaxed text-stone-600 sm:text-sm">
                {description}
              </p>
            ) : null}
            <p className="mt-3">
              <span className="text-2xl font-extrabold text-emerald-800 sm:text-3xl">
                ৳{formatNumber(plan.priceBdt)}
              </span>
              <span className="ml-1 text-xs font-medium text-stone-500 sm:text-sm">
                {t.subscription.perDuration(planDurationLabel(plan, t, formatNumber))}
              </span>
            </p>
            {features.length ? (
              <ul className="mt-3 flex-1 space-y-1.5 text-xs text-stone-700 sm:text-sm">
                {features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2">
                    <span
                      aria-hidden="true"
                      className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-emerald-600 to-teal-500 text-[10px] font-bold text-white"
                    >
                      ✓
                    </span>
                    {feature}
                  </li>
                ))}
              </ul>
            ) : (
              <div className="flex-1" />
            )}
            <Link
              href={user ? routes.dashboard : routes.auth.login}
              className={cn(
                "mt-4 inline-flex items-center justify-center rounded-lg px-4 py-2.5 text-sm font-semibold shadow-sm transition hover:shadow-md",
                plan.isHighlighted
                  ? "bg-gradient-to-r from-emerald-700 via-teal-600 to-amber-600 text-white"
                  : "border border-emerald-700/30 bg-emerald-50 text-emerald-900 hover:bg-emerald-100",
              )}
            >
              {t.subscription.choosePlan}
            </Link>
          </article>
        );
      })}
    </div>
  );
}

function usePlans(location: "packages" | "landing") {
  return useQuery({
    queryKey: ["subscription-plans", location],
    queryFn: () => subscriptionPlansService.list(location),
    retry: false,
    staleTime: 60_000,
  });
}

/** /packages page content: packages-ticked active plans only. */
export function PricingSection() {
  const { t, language } = useLanguage();
  const content = landingContentByLanguage[language].pricing;
  const query = usePlans("packages");
  const plans = (query.data?.items ?? []).slice().sort((x, y) => x.order - y.order);
  return (
    <LandingSection id="pricing" sectionKey="pricing">
      <SectionHeading {...content.heading} />
      {query.isLoading ? (
        <p className="py-8 text-center text-sm text-stone-500">{t.common.loading}</p>
      ) : plans.length ? (
        <PlanCards plans={plans} />
      ) : (
        <div className="mx-auto mt-5 max-w-2xl rounded-lg border-2 border-dashed border-emerald-200 bg-emerald-50/50 px-4 py-6 text-center sm:px-6 sm:py-8">
          <p className="text-sm font-semibold text-stone-800 sm:text-base">
            {t.subscription.emptyPublic}
          </p>
          <p className="mt-1.5 text-xs leading-relaxed text-stone-600 sm:text-sm">
            {content.placeholderDescription}
          </p>
        </div>
      )}
    </LandingSection>
  );
}

/**
 * Landing packages section: landing-ticked active plans only;
 * renders NOTHING when none exist (user rule, 2026-12-14).
 */
export function LandingPricingSection() {
  const { language } = useLanguage();
  const content = landingContentByLanguage[language].pricing;
  const query = usePlans("landing");
  const plans = (query.data?.items ?? []).slice().sort((x, y) => x.order - y.order);
  if (!plans.length) return null;
  return (
    <LandingSection id="pricing" sectionKey="pricing">
      <SectionHeading {...content.heading} />
      <PlanCards plans={plans} />
    </LandingSection>
  );
}
