"use client";

import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useEffect, useState, type ComponentType } from "react";

import { AuthGuard } from "@/components/auth/auth-guard";
import { CentreModal } from "@/components/ui/centre-modal";
import { landingContainerClass } from "@/components/landing/landing-section";
import {
  AboutPageSettingForm,
  GUEST_AUDIENCE,
  SettingsAudienceProvider,
  type SettingsAudience,
  BusinessSettingForm,
  BusinessesBannerSettingForm,
  CategoryArchSettingForm,
  CollectionsSettingForm,
  ContactBannerSettingForm,
  CustomerBenefitsSettingForm,
  CustomerSettingForm,
  FooterSettingForm,
  GrowthSettingForm,
  HeroSettingForm,
  LogoContactSettingForm,
  MarketsBannerSettingForm,
  PackagesBannerSettingForm,
  ProductsBannerSettingForm,
  ShowcaseSettingForm,
  SliderSettingForm,
  TestimonialsSettingForm,
} from "@/components/settings/landing-cms-forms";
import { publicRolesService } from "@/lib/api/project-api";
import { useAuth } from "@/lib/auth/auth-context";
import { routes } from "@/lib/constants/routes";
import { useLanguage } from "@/lib/i18n/language-context";
import { cn } from "@/lib/utils/cn";

/**
 * Settings page (sidebar সেটিংস, user rule 2026-12-14): a dropdown
 * list at the top; the selected item's form shows below. Items are
 * added one by one in sequence — landing page items first, then
 * shop pages. Admin (or settings.update permission) sees the site
 * CMS items; everyone keeps the account settings item. No new
 * sidebar menu — this lives inside the existing সেটিংস page.
 */
interface SettingsItem {
  key: string;
  labelBn: string;
  labelEn: string;
  adminOnly: boolean;
  Form?: ComponentType;
}

const SETTINGS_ITEMS: SettingsItem[] = [
  {
    key: "landingHero",
    labelBn: "ল্যান্ডিং পেজ — হিরো সেকশন",
    labelEn: "Landing Page — Hero Section",
    adminOnly: true,
    Form: HeroSettingForm,
  },
  {
    key: "landingSlider",
    labelBn: "ল্যান্ডিং পেজ — স্লাইডার সেকশন",
    labelEn: "Landing Page — Slider Section",
    adminOnly: true,
    Form: SliderSettingForm,
  },
  {
    key: "landingCategory",
    labelBn: "ল্যান্ডিং পেজ — ক্যাটাগরি সেকশন",
    labelEn: "Landing Page — Category Section",
    adminOnly: true,
    Form: CategoryArchSettingForm,
  },
  {
    key: "landingCustomer",
    labelBn: "ল্যান্ডিং পেজ — ক্রেতা সেকশন",
    labelEn: "Landing Page — Customer Section",
    adminOnly: true,
    Form: CustomerSettingForm,
  },
  {
    key: "landingBusiness",
    labelBn: "ল্যান্ডিং পেজ — ব্যবসায়ী সেকশন",
    labelEn: "Landing Page — Business Section",
    adminOnly: true,
    Form: BusinessSettingForm,
  },
  {
    key: "landingGrowth",
    labelBn: "ল্যান্ডিং পেজ — ব্যবসা বৃদ্ধি সেকশন",
    labelEn: "Landing Page — Business Growth Section",
    adminOnly: true,
    Form: GrowthSettingForm,
  },
  {
    key: "landingCustomerBenefits",
    labelBn: "ল্যান্ডিং পেজ — ক্রেতা সুবিধা সেকশন",
    labelEn: "Landing Page — Customer Benefits Section",
    adminOnly: true,
    Form: CustomerBenefitsSettingForm,
  },
  {
    key: "landingCollections",
    labelBn: "ল্যান্ডিং পেজ — কালেকশন সেকশন",
    labelEn: "Landing Page — Collections Section",
    adminOnly: true,
    Form: CollectionsSettingForm,
  },
  {
    key: "landingShowcase",
    labelBn: "ল্যান্ডিং পেজ — শোকেস সেকশন",
    labelEn: "Landing Page — Showcase Section",
    adminOnly: true,
    Form: ShowcaseSettingForm,
  },
  {
    key: "landingTestimonials",
    labelBn: "ল্যান্ডিং পেজ — মতামত সেকশন",
    labelEn: "Landing Page — Testimonials Section",
    adminOnly: true,
    Form: TestimonialsSettingForm,
  },
  {
    key: "shopProducts",
    labelBn: "শপ পেজ — পণ্য পেজ",
    labelEn: "Shop Page — Products Page",
    adminOnly: true,
    Form: ProductsBannerSettingForm,
  },
  {
    key: "shopBusinesses",
    labelBn: "শপ পেজ — ব্যবসা পেজ",
    labelEn: "Shop Page — Businesses Page",
    adminOnly: true,
    Form: BusinessesBannerSettingForm,
  },
  {
    key: "shopMarkets",
    labelBn: "শপ পেজ — মার্কেট পেজ",
    labelEn: "Shop Page — Markets Page",
    adminOnly: true,
    Form: MarketsBannerSettingForm,
  },
  {
    key: "aboutPage",
    labelBn: "আমাদের সম্পর্কে পেজ",
    labelEn: "About Page",
    adminOnly: true,
    Form: AboutPageSettingForm,
  },
  {
    key: "packagesPage",
    labelBn: "প্যাকেজ পেজ",
    labelEn: "Packages Page",
    adminOnly: true,
    Form: PackagesBannerSettingForm,
  },
  {
    key: "contactPage",
    labelBn: "যোগাযোগ পেজ",
    labelEn: "Contact Page",
    adminOnly: true,
    Form: ContactBannerSettingForm,
  },
  {
    key: "logoContact",
    labelBn: "লোগো ও যোগাযোগের তথ্য",
    labelEn: "Logo & Contact Info",
    adminOnly: true,
    Form: LogoContactSettingForm,
  },
  {
    key: "footer",
    labelBn: "ফুটার",
    labelEn: "Footer",
    adminOnly: true,
    Form: FooterSettingForm,
  },
];

export function SettingsPageContent({ variant = "account" }: { variant?: "account" | "admin" }) {
  const { t, language } = useLanguage();
  const { user } = useAuth();
  const router = useRouter();
  // Settings is strictly ADMIN-only (user rule, 2026-12-16): an
  // admin landing on plain /settings goes to
  // /dashboard/adminSettings; a non-admin sees a centre modal and
  // returns to their own dashboard. No permission tick grants it.
  const [blockedSeen, setBlockedSeen] = useState(false);
  useEffect(() => {
    if (variant === "account" && user?.role === "ADMIN") router.replace(routes.adminSettings);
  }, [router, user?.role, variant]);
  const canManageSite = user?.role === "ADMIN";
  const items = SETTINGS_ITEMS.filter((item) => !item.adminOnly || canManageSite);
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [audienceKey, setAudienceKey] = useState("guest");
  const rolesQuery = useQuery({
    queryKey: ["public-roles"],
    queryFn: publicRolesService.list,
    retry: false,
    staleTime: 60_000,
    enabled: canManageSite,
  });
  // Audience tabs are DYNAMIC (user rule, 2026-12-14): অতিথি
  // (guest) + EVERY role in the system from GET /roles (admin
  // excluded by the API), so a role admin creates in রোল ও
  // পারমিশন automatically gets its own tab here with its own
  // saveable UI version, falling back to the guest version.
  // Built-in roles keep their short audience keys (customer /
  // business / employee — existing saved variants); a dynamic
  // role's audience key is its role key. Labels come from the
  // role data. The built-in list below is only the fallback
  // while the roles API has not answered yet.
  const audienceKeyByRole: Record<string, string> = {
    CUSTOMER: "customer",
    SHOPKEEPER: "business",
    EMPLOYEE: "employee",
  };
  const roleAudiences: SettingsAudience[] = (rolesQuery.data?.items ?? [])
    .filter((role) => role.key !== "ADMIN")
    .map((role) => ({
      key: audienceKeyByRole[role.key] ?? role.key,
      labelBn: role.nameBn,
      labelEn: role.nameEn,
    }));
  const fallbackAudiences: SettingsAudience[] = [
    { key: "customer", labelBn: "ক্রেতা", labelEn: "Customer" },
    { key: "business", labelBn: "ব্যবসায়ী", labelEn: "Business" },
    { key: "employee", labelBn: "কর্মচারী", labelEn: "Employee" },
  ];
  const audiences = [
    GUEST_AUDIENCE,
    ...(roleAudiences.length ? roleAudiences : fallbackAudiences),
  ].filter(
    (item, index, list) => list.findIndex((other) => other.key === item.key) === index,
  );
  const audience = audiences.find((item) => item.key === audienceKey) ?? GUEST_AUDIENCE;
  const selected =
    items.find((item) => item.key === selectedKey) ??
    items.find((item) => item.key === "landingHero") ??
    items[0];
  const SelectedForm = selected?.Form;

  if (user && !canManageSite && !blockedSeen) {
    return (
      <CentreModal open kind="error"
        title={t.compareBuy.settingsAdminOnly}
        message={t.compareBuy.settingsAdminOnlyBody}
        onClose={() => { setBlockedSeen(true); router.replace(routes.dashboard); }}
        actions={[{
          label: t.createForms.modalOk, primary: true,
          onClick: () => { setBlockedSeen(true); router.replace(routes.dashboard); },
        }]} />
    );
  }

  return (
    <main className="bg-stone-50">
      <AuthGuard>
        <div className={cn(landingContainerClass, "max-w-4xl py-6 sm:py-10")}>
          <h1 className="bk-title text-2xl font-extrabold sm:text-3xl">
            {t.dashboards.menu.adminSettings}
          </h1>
          {canManageSite ? (
            <div className="mt-4 sm:mt-6">
              <span className="text-xs font-bold uppercase tracking-wide text-emerald-800 sm:text-sm">
                {language === "bn" ? "কার জন্য সেটিংস?" : "Settings for whom?"}
              </span>
              <div className="mt-1.5 flex flex-wrap gap-1.5" role="tablist">
                {audiences.map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    role="tab"
                    aria-selected={audience.key === item.key}
                    onClick={() => setAudienceKey(item.key)}
                    className={
                      audience.key === item.key
                        ? "min-h-11 rounded-lg bg-gradient-to-r from-emerald-700 via-teal-600 to-amber-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm sm:text-sm"
                        : "min-h-11 rounded-lg border border-emerald-900/15 bg-white px-3.5 py-2 text-xs font-semibold text-stone-700 transition hover:bg-emerald-50 sm:text-sm"
                    }
                  >
                    {language === "bn" ? item.labelBn : item.labelEn}
                  </button>
                ))}
              </div>
            </div>
          ) : null}
          <label className="mt-4 block space-y-1.5 sm:mt-6">
            <span className="text-xs font-bold uppercase tracking-wide text-emerald-800 sm:text-sm">
              {language === "bn" ? "কোন সেটিংস বদলাবেন?" : "Which settings to change?"}
            </span>
            <select
              value={selected?.key ?? ""}
              onChange={(event) => setSelectedKey(event.target.value)}
              className="min-h-11 w-full rounded-lg border border-emerald-900/20 bg-gradient-to-r from-emerald-50 via-white to-amber-50 px-3 py-2.5 text-sm font-semibold text-stone-900 shadow-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/30 sm:text-base"
            >
              {items.map((item) => (
                <option key={item.key} value={item.key}>
                  {language === "bn" ? item.labelBn : item.labelEn}
                </option>
              ))}
            </select>
          </label>

          <div className="mt-4 sm:mt-6">
            {SelectedForm ? (
              <SettingsAudienceProvider value={audience}>
              <SelectedForm key={`${selected.key}:${audience.key}`} />
            </SettingsAudienceProvider>
            ) : (
              <div className="rounded-lg border-2 border-dashed border-emerald-200 bg-emerald-50/50 px-6 py-14 text-center">
                <p className="text-lg font-semibold text-stone-800">{t.settingsPage.comingSoon}</p>
                <p className="mt-2 text-sm leading-relaxed text-stone-500">
                  {t.settingsPage.description}
                </p>
              </div>
            )}
          </div>
        </div>
      </AuthGuard>
    </main>
  );
}
