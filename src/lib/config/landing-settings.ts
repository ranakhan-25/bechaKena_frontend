"use client";

import { useAuth } from "@/lib/auth/auth-context";
import { useQuery } from "@tanstack/react-query";

import {
  landingContentByLanguage,
  type LandingContent,
} from "@/components/landing/landing-content";
import { pageBannerContentByLanguage } from "@/components/banners/banner-content";
import { contactConfig } from "@/lib/config/contact";
import {
  aboutJourneyContentByLanguage,
  type AboutJourneyContent,
} from "@/components/about/about-journey-content";
import { siteSettingsService } from "@/lib/api/project-api";
import { sectionTheme } from "@/lib/config/section-theme";
import { routes } from "@/lib/constants/routes";
import type { Language } from "@/types/i18n";
import type {
  HeroCopySetting,
  LandingCategoryArchSetting,
  LandingCollectionsSetting,
  LandingCustomerBenefitsSetting,
  LandingCustomerSetting,
  LandingHeroSetting,
  LandingShowcaseSetting,
  LandingTestimonialsSetting,
  AboutPageSetting,
  ContactBannerSetting,
  FooterSetting,
  LogoContactSetting,
  PageBannerSetting,
  LandingSliderSetting,
  SiteSettingKey,
} from "@/types/site-settings";

/**
 * Landing CMS defaults + merge (Admin → সেটিংস dropdown, user
 * 2026-12-14). Defaults are derived from the built-in
 * landing-content config, so the Settings forms start from exactly
 * what the site shows today and the landing never goes blank when
 * nothing is saved yet. Saved admin values override per section.
 */

const bn = landingContentByLanguage.bn;
const en = landingContentByLanguage.en;

function heroCopy(content: LandingContent): HeroCopySetting {
  const { hero } = content;
  return {
    titlePart1: hero.titleParts[0]?.text ?? "",
    titlePart1Color: hero.titleParts[0]?.color ?? "#ffffff",
    titlePart2: hero.titleParts[1]?.text ?? "",
    titlePart2Color: hero.titleParts[1]?.color ?? "#fcd34d",
    subtitle: hero.subtitle,
    ctaLabel: hero.cta.label,
    ctaLoggedInLabel: hero.ctaLoggedIn.label,
    searchLabel: hero.search.label,
    searchPlaceholder: hero.search.placeholder,
    locationLabel: hero.search.locationLabel,
    locationPlaceholder: hero.search.locationPlaceholder,
    searchButtonLabel: hero.search.buttonLabel,
    emptyQueryMessage: hero.search.emptyQueryMessage,
    statLabels: {
      totalBusinesses: hero.stats.find((s) => s.key === "totalBusinesses")?.label ?? "",
      totalMarkets: hero.stats.find((s) => s.key === "totalMarkets")?.label ?? "",
      totalCategories: hero.stats.find((s) => s.key === "totalCategories")?.label ?? "",
      totalProducts: hero.stats.find((s) => s.key === "totalProducts")?.label ?? "",
    },
    categories: hero.categories.map((category) => ({ ...category })),
  };
}

export function defaultHeroSetting(): LandingHeroSetting {
  return {
    bn: heroCopy(bn),
    en: heroCopy(en),
    backgroundImages: [...bn.hero.backgroundImages],
    floatingImages: bn.hero.floatingImages.map((image, index) => ({
      src: image.src,
      altBn: image.alt,
      altEn: en.hero.floatingImages[index]?.alt ?? image.alt,
    })),
  };
}

export function defaultSliderSetting(): LandingSliderSetting {
  return {
    ariaLabelBn: bn.slider.ariaLabel,
    ariaLabelEn: en.slider.ariaLabel,
    images: bn.slider.images.map((image, index) => ({
      src: image.src,
      altBn: image.alt,
      altEn: en.slider.images[index]?.alt ?? image.alt,
      href: image.href,
    })),
  };
}

export function defaultCategoryArchSetting(): LandingCategoryArchSetting {
  return {
    items: [
      ...bn.categoryArch.items.map((item, index) => ({
        kind: "image" as const,
        labelBn: item.label,
        labelEn: en.categoryArch.items[index]?.label ?? item.label,
        queryBn: item.query,
        queryEn: en.categoryArch.items[index]?.query ?? item.query,
        image: item.image,
        altBn: item.imageAlt,
        altEn: en.categoryArch.items[index]?.imageAlt ?? item.imageAlt,
        isActive: true,
      })),
      {
        kind: "offers" as const,
        labelBn: bn.categoryArch.offers.label,
        labelEn: en.categoryArch.offers.label,
        queryBn: "",
        queryEn: "",
        altBn: "",
        altEn: "",
        archTextBn: bn.categoryArch.offers.archText,
        archTextEn: en.categoryArch.offers.archText,
        isActive: true,
      },
    ],
    banner: {
      titleBn: bn.categoryArch.banner.title,
      titleEn: en.categoryArch.banner.title,
      brandBn: bn.categoryArch.banner.brand,
      brandEn: en.categoryArch.banner.brand,
      taglineBn: bn.categoryArch.banner.tagline,
      taglineEn: en.categoryArch.banner.tagline,
      image: bn.categoryArch.banner.image,
      altBn: bn.categoryArch.banner.imageAlt,
      altEn: en.categoryArch.banner.imageAlt,
      ctaLabelBn: bn.categoryArch.banner.ctaLabel,
      ctaLabelEn: en.categoryArch.banner.ctaLabel,
      ctaHref: routes.search,
    },
  };
}

function audienceDefault(
  section: "customer" | "business" | "growth",
  backgroundColor: string,
): LandingCustomerSetting {
  const copy = (content: LandingContent) => ({
    title: content[section].heading.title,
    description: content[section].heading.description,
    items: content[section].items.map((item) => ({
      title: item.title,
      description: item.description,
    })),
  });
  return {
    backgroundColor,
    image: bn[section].image,
    altBn: bn[section].imageAlt,
    altEn: en[section].imageAlt,
    bn: copy(bn),
    en: copy(en),
  };
}

export function defaultCustomerSetting(): LandingCustomerSetting {
  return audienceDefault("customer", sectionTheme.customer.backgroundColor);
}

/** Strip a leading "১. " / "1. " step number (auto-added on render). */
function stripStepNumber(title: string): string {
  return title.replace(/^[০-৯0-9]+[.।)]\s*/, "");
}

export function defaultGrowthSetting(): LandingCustomerSetting {
  const base = audienceDefault("growth", "#ffffff");
  for (const copy of [base.bn, base.en]) {
    copy.items = copy.items.map((item) => ({ ...item, title: stripStepNumber(item.title) }));
  }
  return base;
}

export function defaultBusinessSetting(): LandingCustomerSetting {
  // Built-in business background is a white→emerald gradient;
  // the colour picker starts at its white end, and the gradient
  // stays until admin saves a solid light colour.
  return audienceDefault("business", "#ffffff");
}

/** Public saved setting for a landing section (null = defaults). */
export function useLandingSetting<T>(key: SiteSettingKey): T | null {
  // Audience is resolved server-side from the session role
  // (guest/customer/business/employee); keying by role refetches
  // the right variant after login/logout/role switch.
  const { user } = useAuth();
  const query = useQuery({
    queryKey: ["site-setting", key, user?.role ?? "guest"],
    queryFn: () => siteSettingsService.publicGet<T>(key),
    retry: false,
    staleTime: 60_000,
  });
  return query.data?.value ?? null;
}

/** Hero content for the current language, admin values applied. */
export function useHeroContent(language: Language): LandingContent["hero"] {
  const saved = useLandingSetting<LandingHeroSetting>("landingHero");
  const base = landingContentByLanguage[language].hero;
  if (!saved) return base;
  const copy = saved[language];
  return {
    ...base,
    titleParts: [
      { text: copy.titlePart1, color: copy.titlePart1Color },
      { text: copy.titlePart2, color: copy.titlePart2Color },
    ],
    subtitle: copy.subtitle,
    cta: { ...base.cta, label: copy.ctaLabel },
    ctaLoggedIn: { ...base.ctaLoggedIn, label: copy.ctaLoggedInLabel },
    search: {
      label: copy.searchLabel,
      placeholder: copy.searchPlaceholder,
      locationLabel: copy.locationLabel,
      locationPlaceholder: copy.locationPlaceholder,
      buttonLabel: copy.searchButtonLabel,
      emptyQueryMessage: copy.emptyQueryMessage,
    },
    stats: base.stats.map((stat) => ({
      ...stat,
      label: copy.statLabels[stat.key] || stat.label,
    })),
    categories: copy.categories.length ? copy.categories : base.categories,
    floatingImages: saved.floatingImages.map((image) => ({
      src: image.src,
      alt: language === "bn" ? image.altBn : image.altEn,
    })),
    backgroundImages: saved.backgroundImages.length
      ? saved.backgroundImages
      : base.backgroundImages,
  };
}

export function useSliderContent(language: Language): LandingContent["slider"] {
  const saved = useLandingSetting<LandingSliderSetting>("landingSlider");
  const base = landingContentByLanguage[language].slider;
  if (!saved || !saved.images.length) return base;
  return {
    ariaLabel: language === "bn" ? saved.ariaLabelBn : saved.ariaLabelEn,
    images: saved.images.map((image) => ({
      src: image.src,
      alt: language === "bn" ? image.altBn : image.altEn,
      href: image.href || routes.search,
    })),
  };
}

export function useCategoryArchContent(
  language: Language,
): LandingContent["categoryArch"] & { bannerHref: string } {
  const saved = useLandingSetting<LandingCategoryArchSetting>("landingCategoryArch");
  const base = landingContentByLanguage[language].categoryArch;
  if (!saved) return { ...base, bannerHref: routes.search };
  const active = saved.items.filter((item) => item.isActive);
  const offers = active.find((item) => item.kind === "offers");
  return {
    items: active
      .filter((item) => item.kind === "image" && item.image)
      .map((item) => ({
        label: language === "bn" ? item.labelBn : item.labelEn,
        query: language === "bn" ? item.queryBn : item.queryEn,
        image: item.image as string,
        imageAlt: language === "bn" ? item.altBn : item.altEn,
      })),
    offers: offers
      ? {
          label: language === "bn" ? offers.labelBn : offers.labelEn,
          archText:
            (language === "bn" ? offers.archTextBn : offers.archTextEn) || base.offers.archText,
        }
      : base.offers,
    banner: {
      title: language === "bn" ? saved.banner.titleBn : saved.banner.titleEn,
      brand: language === "bn" ? saved.banner.brandBn : saved.banner.brandEn,
      tagline: language === "bn" ? saved.banner.taglineBn : saved.banner.taglineEn,
      image: saved.banner.image,
      imageAlt: language === "bn" ? saved.banner.altBn : saved.banner.altEn,
      ctaLabel: language === "bn" ? saved.banner.ctaLabelBn : saved.banner.ctaLabelEn,
    },
    bannerHref: saved.banner.ctaHref || routes.search,
  };
}

function useAudienceContent(
  key: "landingCustomer" | "landingBusiness" | "landingGrowth",
  section: "customer" | "business" | "growth",
  language: Language,
): { content: LandingContent["customer"]; backgroundColor?: string } {
  const saved = useLandingSetting<LandingCustomerSetting>(key);
  const base = landingContentByLanguage[language][section];
  if (!saved) return { content: base };
  const copy = saved[language];
  return {
    backgroundColor: saved.backgroundColor,
    content: {
      heading: { title: copy.title, description: copy.description },
      image: saved.image,
      imageAlt: language === "bn" ? saved.altBn : saved.altEn,
      items: copy.items.map((item, index) => ({
        icon: base.items[index]?.icon,
        // Growth steps are auto-numbered in the UI language, so
        // reordering in Settings renumbers them correctly.
        title:
          section === "growth"
            ? `${(index + 1).toLocaleString(language === "bn" ? "bn-BD" : "en-US")}. ${stripStepNumber(item.title)}`
            : item.title,
        description: item.description,
      })),
    },
  };
}

export function useCustomerContent(language: Language) {
  return useAudienceContent("landingCustomer", "customer", language);
}

export function useBusinessContent(language: Language) {
  return useAudienceContent("landingBusiness", "business", language);
}

export function useGrowthContent(language: Language) {
  return useAudienceContent("landingGrowth", "growth", language);
}

export function defaultCustomerBenefitsSetting(): LandingCustomerBenefitsSetting {
  const copy = (content: LandingContent) => ({
    title: content.customerBenefits.heading.title,
    description: content.customerBenefits.heading.description,
    items: content.customerBenefits.items.map((item) => ({ ...item })),
  });
  return {
    backgroundColor: sectionTheme.customerBenefits.backgroundColor,
    bn: copy(bn),
    en: copy(en),
    images: bn.customerBenefits.images.map((image, index) => ({
      src: image.src,
      altBn: image.alt,
      altEn: en.customerBenefits.images[index]?.alt ?? image.alt,
    })),
  };
}

export function useCustomerBenefitsContent(language: Language): {
  content: LandingContent["customerBenefits"];
  backgroundColor?: string;
} {
  const saved = useLandingSetting<LandingCustomerBenefitsSetting>("landingCustomerBenefits");
  const base = landingContentByLanguage[language].customerBenefits;
  if (!saved) return { content: base };
  const copy = saved[language];
  return {
    backgroundColor: saved.backgroundColor,
    content: {
      heading: { title: copy.title, description: copy.description },
      items: copy.items,
      images: saved.images.map((image) => ({
        src: image.src,
        alt: language === "bn" ? image.altBn : image.altEn,
      })),
    },
  };
}

export function defaultCollectionsSetting(): LandingCollectionsSetting {
  return {
    // Built-in collections background is a white→emerald gradient;
    // picker starts at white, gradient stays until admin saves.
    backgroundColor: "#ffffff",
    bn: { ...bn.collections.heading },
    en: { ...en.collections.heading },
    items: bn.collections.items.map((item, index) => ({
      titleBn: item.title,
      titleEn: en.collections.items[index]?.title ?? item.title,
      subtitleBn: item.subtitle,
      subtitleEn: en.collections.items[index]?.subtitle ?? item.subtitle,
      image: item.image,
      altBn: item.imageAlt,
      altEn: en.collections.items[index]?.imageAlt ?? item.imageAlt,
      ctaLabelBn: item.ctaLabel,
      ctaLabelEn: en.collections.items[index]?.ctaLabel ?? item.ctaLabel,
      href: item.href,
    })),
  };
}

export function useCollectionsContent(language: Language): {
  content: LandingContent["collections"];
  backgroundColor?: string;
} {
  const saved = useLandingSetting<LandingCollectionsSetting>("landingCollections");
  const base = landingContentByLanguage[language].collections;
  if (!saved) return { content: base };
  return {
    backgroundColor: saved.backgroundColor,
    content: {
      heading: saved[language],
      items: saved.items.map((item) => ({
        title: language === "bn" ? item.titleBn : item.titleEn,
        subtitle: language === "bn" ? item.subtitleBn : item.subtitleEn,
        image: item.image,
        imageAlt: language === "bn" ? item.altBn : item.altEn,
        ctaLabel: language === "bn" ? item.ctaLabelBn : item.ctaLabelEn,
        href: item.href,
      })),
    },
  };
}

export const SHOWCASE_DEFAULT_BLUR_PX = 10;

export function defaultShowcaseSetting(): LandingShowcaseSetting {
  return {
    bn: { title: bn.showcase.title, hashtag: bn.showcase.hashtag },
    en: { title: en.showcase.title, hashtag: en.showcase.hashtag },
    backgroundImage: bn.showcase.backgroundImage,
    backgroundBlurPx: SHOWCASE_DEFAULT_BLUR_PX,
    images: bn.showcase.images.map((image, index) => ({
      src: image.src,
      altBn: image.alt,
      altEn: en.showcase.images[index]?.alt ?? image.alt,
    })),
  };
}

export function useShowcaseContent(language: Language): {
  content: LandingContent["showcase"];
  backgroundBlurPx: number;
} {
  const saved = useLandingSetting<LandingShowcaseSetting>("landingShowcase");
  const base = landingContentByLanguage[language].showcase;
  if (!saved) return { content: base, backgroundBlurPx: SHOWCASE_DEFAULT_BLUR_PX };
  return {
    backgroundBlurPx: saved.backgroundBlurPx,
    content: {
      title: saved[language].title,
      hashtag: saved[language].hashtag,
      backgroundImage: saved.backgroundImage,
      images: saved.images.map((image) => ({
        src: image.src,
        alt: language === "bn" ? image.altBn : image.altEn,
      })),
    },
  };
}

export interface TestimonialView {
  quote: string;
  name: string;
  roleLabel: string;
  avatar: string;
  isExample: boolean;
}

export function defaultTestimonialsSetting(): LandingTestimonialsSetting {
  const copy = (content: LandingContent) => ({
    title: content.testimonials.heading.title,
    description: content.testimonials.heading.description,
    exampleNote: content.testimonials.exampleNote,
    exampleLabel: content.testimonials.exampleLabel,
    previousLabel: content.testimonials.previousLabel,
    nextLabel: content.testimonials.nextLabel,
  });
  return {
    backgroundColor: "#ffffff",
    bn: copy(bn),
    en: copy(en),
    items: bn.testimonials.items.map((item, index) => ({
      quoteBn: item.quote,
      quoteEn: en.testimonials.items[index]?.quote ?? item.quote,
      nameBn: "",
      nameEn: "",
      roleBn: item.roleLabel,
      roleEn: en.testimonials.items[index]?.roleLabel ?? item.roleLabel,
      avatar: "",
      isExample: item.isExample,
      isActive: true,
    })),
  };
}

export function useTestimonialsContent(language: Language): {
  heading: { title: string; description: string };
  exampleNote: string;
  exampleLabel: string;
  previousLabel: string;
  nextLabel: string;
  items: TestimonialView[];
  backgroundColor?: string;
} {
  const saved = useLandingSetting<LandingTestimonialsSetting>("landingTestimonials");
  const base = landingContentByLanguage[language].testimonials;
  if (!saved) {
    return {
      heading: base.heading,
      exampleNote: base.exampleNote,
      exampleLabel: base.exampleLabel,
      previousLabel: base.previousLabel,
      nextLabel: base.nextLabel,
      items: base.items.map((item) => ({ ...item, name: "", avatar: "" })),
    };
  }
  const copy = saved[language];
  return {
    backgroundColor: saved.backgroundColor,
    heading: { title: copy.title, description: copy.description },
    exampleNote: copy.exampleNote,
    exampleLabel: copy.exampleLabel,
    previousLabel: copy.previousLabel,
    nextLabel: copy.nextLabel,
    items: saved.items
      .filter((item) => item.isActive)
      .map((item) => ({
        quote: language === "bn" ? item.quoteBn : item.quoteEn,
        name: language === "bn" ? item.nameBn : item.nameEn,
        roleLabel: language === "bn" ? item.roleBn : item.roleEn,
        avatar: item.avatar,
        isExample: item.isExample,
      })),
  };
}

function defaultPageBannerSetting(
  page: "products" | "businesses" | "markets" | "packages",
  backgroundColor: string,
  buttonBn: string,
  buttonEn: string,
): PageBannerSetting {
  const bnBanner = pageBannerContentByLanguage.bn[page];
  const enBanner = pageBannerContentByLanguage.en[page];
  return {
    backgroundColor,
    bn: { title: bnBanner.title, subtitle: bnBanner.subtitle, buttonLabel: buttonBn },
    en: { title: enBanner.title, subtitle: enBanner.subtitle, buttonLabel: buttonEn },
    images: bnBanner.images.map((image, index) => ({
      src: image.src,
      altBn: image.alt,
      altEn: enBanner.images[index]?.alt ?? image.alt,
    })),
  };
}

// Built-in banners are gradients; pickers start at the gradient's
// light end and the gradient stays until admin saves a colour.
export function defaultProductsBannerSetting(): PageBannerSetting {
  return defaultPageBannerSetting("products", "#ecfdf5", "পণ্য যোগ করুন", "Add product");
}

export function defaultBusinessesBannerSetting(): PageBannerSetting {
  return defaultPageBannerSetting("businesses", "#ffffff", "ব্যবসা তৈরি করুন", "Create business");
}

export function defaultMarketsBannerSetting(): PageBannerSetting {
  return defaultPageBannerSetting("markets", "#f0f9ff", "মার্কেটের অনুরোধ পাঠান", "Request a market");
}

export function usePageBannerContent(
  settingKey: "shopProductsBanner" | "shopBusinessesBanner" | "shopMarketsBanner" | "packagesBanner",
  page: "products" | "businesses" | "markets" | "packages",
  language: Language,
): {
  title: string;
  subtitle: string;
  buttonLabel?: string;
  images: Array<{ src: string; alt: string }>;
  backgroundColor?: string;
} {
  const saved = useLandingSetting<PageBannerSetting>(settingKey);
  const base = pageBannerContentByLanguage[language][page];
  if (!saved) return { title: base.title, subtitle: base.subtitle, images: base.images };
  const copy = saved[language];
  return {
    title: copy.title,
    subtitle: copy.subtitle,
    buttonLabel: copy.buttonLabel || undefined,
    backgroundColor: saved.backgroundColor,
    images: saved.images.map((image) => ({
      src: image.src,
      alt: language === "bn" ? image.altBn : image.altEn,
    })),
  };
}

export function useProductsBannerContent(language: Language) {
  return usePageBannerContent("shopProductsBanner", "products", language);
}

export function defaultAboutPageSetting(): AboutPageSetting {
  const bnAbout = aboutJourneyContentByLanguage.bn;
  const enAbout = aboutJourneyContentByLanguage.en;
  const copy = (content: AboutJourneyContent) => ({
    eyebrow: content.eyebrow,
    title: content.title,
    subtitle: content.subtitle,
  });
  return {
    bn: copy(bnAbout),
    en: copy(enAbout),
    rows: bnAbout.rows.map((row, index) => ({
      icon: row.icon,
      titleBn: row.title,
      titleEn: enAbout.rows[index]?.title ?? row.title,
      descriptionBn: row.description,
      descriptionEn: enAbout.rows[index]?.description ?? row.description,
      image: row.image.src,
      altBn: row.image.alt,
      altEn: enAbout.rows[index]?.image.alt ?? row.image.alt,
    })),
    landingBn: { ...bn.about.heading },
    landingEn: { ...en.about.heading },
    landingPoints: bn.about.points.map((point, index) => ({
      titleBn: point.title,
      titleEn: en.about.points[index]?.title ?? point.title,
      descriptionBn: point.description,
      descriptionEn: en.about.points[index]?.description ?? point.description,
      href: point.href,
      linkLabelBn: point.linkLabel,
      linkLabelEn: en.about.points[index]?.linkLabel ?? point.linkLabel,
      hrefLoggedIn: point.hrefLoggedIn,
      linkLabelLoggedInBn: point.linkLabelLoggedIn,
      linkLabelLoggedInEn: en.about.points[index]?.linkLabelLoggedIn ?? point.linkLabelLoggedIn,
    })),
  };
}

export function useAboutJourneyContent(language: Language): AboutJourneyContent {
  const saved = useLandingSetting<AboutPageSetting>("aboutPage");
  const base = aboutJourneyContentByLanguage[language];
  if (!saved) return base;
  return {
    ...saved[language],
    rows: saved.rows.map((row) => ({
      icon: row.icon,
      title: language === "bn" ? row.titleBn : row.titleEn,
      description: language === "bn" ? row.descriptionBn : row.descriptionEn,
      image: {
        src: row.image,
        alt: language === "bn" ? row.altBn : row.altEn,
      },
    })),
  };
}

export function useLandingAboutContent(language: Language): LandingContent["about"] {
  const saved = useLandingSetting<AboutPageSetting>("aboutPage");
  const base = landingContentByLanguage[language].about;
  if (!saved) return base;
  return {
    heading: language === "bn" ? saved.landingBn : saved.landingEn,
    points: saved.landingPoints.map((point) => ({
      title: language === "bn" ? point.titleBn : point.titleEn,
      description: language === "bn" ? point.descriptionBn : point.descriptionEn,
      href: point.href,
      linkLabel: language === "bn" ? point.linkLabelBn : point.linkLabelEn,
      hrefLoggedIn: point.hrefLoggedIn,
      linkLabelLoggedIn:
        language === "bn" ? point.linkLabelLoggedInBn : point.linkLabelLoggedInEn,
    })),
  };
}

export function defaultPackagesBannerSetting(): PageBannerSetting {
  return defaultPageBannerSetting("packages", "#fffbeb", "", "");
}

export function defaultContactBannerSetting(): ContactBannerSetting {
  return {
    bn: { title: "বেচাকেনার সাথে যোগাযোগ", subtitle: "" },
    en: { title: "Contact BechaKena", subtitle: "" },
    image: contactConfig.bannerImage,
    altBn: "ব্যস্ত মার্কেটের ভেতরের দৃশ্য",
    altEn: "Inside a busy market",
  };
}

export function useContactBannerContent(language: Language): {
  title?: string;
  subtitle: string;
  image: string;
  alt?: string;
} {
  const saved = useLandingSetting<ContactBannerSetting>("contactBanner");
  if (!saved) return { subtitle: "", image: contactConfig.bannerImage };
  return {
    title: saved[language].title,
    subtitle: saved[language].subtitle,
    image: saved.image,
    alt: language === "bn" ? saved.altBn : saved.altEn,
  };
}

// Cache-busted: browsers/dev servers that 404ed /logo.svg before the
// file was pulled must not keep serving the broken cached response.
export const DEFAULT_LOGO_SRC = "/logo.svg?v=2";

/**
 * A saved logo value is only usable as a site path or absolute URL.
 * Empty/invalid saved values (older/partial saves) fall back to the
 * built-in logo instead of rendering a broken image in the navbar.
 */
export function normalizeLogoSrc(value: unknown): string {
  if (typeof value !== "string") return DEFAULT_LOGO_SRC;
  const src = value.trim();
  if (!src) return DEFAULT_LOGO_SRC;
  if (/^(\/|https?:\/\/)/i.test(src)) return src;
  // Bare public filename pasted by admin, e.g. "logo.svg".
  if (/^[\w.-]+\.(svg|png|jpe?g|webp)$/i.test(src)) return `/${src}`;
  return DEFAULT_LOGO_SRC;
}

export function defaultLogoContactSetting(): LogoContactSetting {
  return {
    navbarLogo: DEFAULT_LOGO_SRC,
    footerLogo: DEFAULT_LOGO_SRC,
    footerSameAsNavbar: true,
    email: contactConfig.email,
    phones: contactConfig.phone ? [contactConfig.phone] : [],
    addressBn: contactConfig.address,
    addressEn: contactConfig.address,
    socials: { ...contactConfig.socials },
  };
}

export function useLogoContactContent(): LogoContactSetting {
  const saved = useLandingSetting<LogoContactSetting>("logoContact");
  const defaults = defaultLogoContactSetting();
  if (!saved) return defaults;
  // Merge over defaults + normalise logo paths: a partial/older
  // saved value must never blank out or break the navbar logo.
  return {
    ...defaults,
    ...saved,
    navbarLogo: normalizeLogoSrc(saved.navbarLogo),
    footerLogo: normalizeLogoSrc(saved.footerLogo),
    phones: Array.isArray(saved.phones) ? saved.phones : defaults.phones,
    socials: { ...defaults.socials, ...(saved.socials ?? {}) },
  };
}

export function footerLogoSrc(setting: LogoContactSetting): string {
  return normalizeLogoSrc(
    setting.footerSameAsNavbar || !setting.footerLogo
      ? setting.navbarLogo
      : setting.footerLogo,
  );
}

export function defaultFooterSetting(): FooterSetting {
  const copy = (content: LandingContent) => ({
    description: content.footer.description,
    quickLinksTitle: content.footer.quickLinksTitle,
    dashboardTitle: content.footer.dashboardTitle,
    note: content.footer.note,
  });
  return {
    backgroundType: "colour",
    backgroundColor: "#ecfdf5",
    backgroundImage: "",
    backgroundBlurPx: 0,
    bn: copy(bn),
    en: copy(en),
    dashboardLinks: bn.footer.dashboardLinks.map((link, index) => ({
      labelBn: link.label,
      labelEn: en.footer.dashboardLinks[index]?.label ?? link.label,
      href: link.href,
    })),
    // Payment strip the user sent (2026-12-14); it was not in the
    // repo public/ yet, so the exact image he sent lives here.
    bottomImage: "/footer-payment.svg",
    bottomImageAltBn: "পেমেন্ট মাধ্যম",
    bottomImageAltEn: "Payment methods",
    showBottomImage: true,
  };
}

export function useFooterContent(language: Language): {
  footer: LandingContent["footer"];
  background?: FooterSetting;
} {
  const saved = useLandingSetting<FooterSetting>("footer");
  const base = landingContentByLanguage[language].footer;
  if (!saved) return { footer: base, background: defaultFooterSetting() };
  return {
    background: saved,
    footer: {
      ...saved[language],
      dashboardLinks: saved.dashboardLinks.map((link) => ({
        label: language === "bn" ? link.labelBn : link.labelEn,
        href: link.href,
      })),
    },
  };
}
