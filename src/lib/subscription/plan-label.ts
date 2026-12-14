import type { Dictionary } from "@/lib/i18n/dictionary";
import type { SubscriptionPlan } from "@/types/subscription";

/** Localised plan duration, e.g. "১ মাস" / "1 months" from real data. */
export function planDurationLabel(
  plan: Pick<SubscriptionPlan, "durationValue" | "durationUnit">,
  t: Dictionary,
  formatNumber: (value: number) => string,
): string {
  const unit =
    plan.durationUnit === "days"
      ? t.subscription.unitDays
      : plan.durationUnit === "months"
        ? t.subscription.unitMonths
        : t.subscription.unitYears;
  return t.subscription.duration(formatNumber(plan.durationValue), unit);
}
