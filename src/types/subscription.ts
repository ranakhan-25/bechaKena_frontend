/**
 * Subscription plans (user rule, 2026-12-14): admin creates plans
 * in Bangla+English and ticks per plan where it shows — প্যাকেজ
 * পেজে দেখাবে (showOnPackagesPage) and/or ল্যান্ডিং পেজে দেখাবে
 * (showOnLanding). Public /packages reads only packages-ticked
 * active plans; the landing packages section renders only when at
 * least one active plan is ticked for landing. No dummy plans are
 * ever seeded — honest empty states until admin creates real ones.
 *
 * Backend contract (all under NEXT_PUBLIC_API_URL /api/v1):
 *   GET    /subscription-plans?location=packages|landing
 *          -> { items: SubscriptionPlan[] } (public, active only,
 *             ticked for that location, ordered)
 *   GET    /admin/subscription-plans -> { items } (all incl.
 *             inactive/deleted; admin-only, audit-logged writes)
 *   POST   /admin/subscription-plans { SubscriptionPlanInput }
 *   PATCH  /admin/subscription-plans/:id { partial input }
 *   DELETE /admin/subscription-plans/:id (soft delete)
 *   POST   /admin/subscription-plans/:id/restore
 *   POST   /admin/subscription-plans/:id/status { isActive }
 */
export type SubscriptionDurationUnit = "days" | "months" | "years";

export interface SubscriptionPlan {
  id: string;
  nameBn: string;
  nameEn: string;
  descriptionBn: string;
  descriptionEn: string;
  /** Price in taka (BDT). */
  priceBdt: number;
  durationValue: number;
  durationUnit: SubscriptionDurationUnit;
  featuresBn: string[];
  featuresEn: string[];
  isActive: boolean;
  isHighlighted: boolean;
  showOnPackagesPage: boolean;
  showOnLanding: boolean;
  order: number;
  creatorId?: string | null;
  createdAt: string;
  updatedAt?: string | null;
  deletedAt?: string | null;
}

export interface SubscriptionPlanList {
  items: SubscriptionPlan[];
}

export interface SubscriptionPlanInput {
  nameBn: string;
  nameEn: string;
  descriptionBn: string;
  descriptionEn: string;
  priceBdt: number;
  durationValue: number;
  durationUnit: SubscriptionDurationUnit;
  featuresBn: string[];
  featuresEn: string[];
  isActive: boolean;
  isHighlighted: boolean;
  showOnPackagesPage: boolean;
  showOnLanding: boolean;
  order: number;
}
