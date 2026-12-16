/**
 * Admin Settings-dropdown CMS contracts (user, 2026-12-14):
 * Admin → সেটিংস dropdown items, one by one — Landing Hero,
 * Landing Slider, Landing Category Section, Landing Customer
 * Section. Stored in backend site_settings (one JSONB value per
 * key); public landing falls back to landing-content defaults
 * when value is null. Mirrors backend site-settings DTOs exactly.
 */

export type SiteSettingKey =
  | "landingHero"
  | "landingSlider"
  | "landingCategoryArch"
  | "landingCustomer"
  | "landingBusiness"
  | "landingGrowth"
  | "landingCustomerBenefits"
  | "landingCollections"
  | "landingShowcase"
  | "landingTestimonials"
  | "shopProductsBanner"
  | "shopBusinessesBanner"
  | "shopMarketsBanner"
  | "aboutPage"
  | "packagesBanner"
  | "contactBanner"
  | "logoContact"
  | "footer";

export interface SiteSettingResponse<T> {
  key: SiteSettingKey;
  /** guest | customer | business | employee | dynamic role key. */
  audience: string;
  /** Resolved value: role variant -> guest variant -> null. */
  value: T | null;
  /** Saved value for this audience only (null = not set yet). */
  exactValue: T | null;
  updatedAt: string | null;
}

export interface SettingImage {
  src: string;
  altBn: string;
  altEn: string;
}

export interface HeroCopySetting {
  titlePart1: string;
  titlePart1Color: string;
  titlePart2: string;
  titlePart2Color: string;
  subtitle: string;
  ctaLabel: string;
  ctaLoggedInLabel: string;
  searchLabel: string;
  searchPlaceholder: string;
  locationLabel: string;
  locationPlaceholder: string;
  searchButtonLabel: string;
  emptyQueryMessage: string;
  statLabels: {
    totalBusinesses: string;
    totalMarkets: string;
    totalCategories: string;
    totalProducts: string;
  };
  categories: Array<{ label: string; query: string }>;
}

export interface LandingHeroSetting {
  bn: HeroCopySetting;
  en: HeroCopySetting;
  backgroundImages: string[];
  floatingImages: SettingImage[];
}

export interface LandingSliderSetting {
  ariaLabelBn: string;
  ariaLabelEn: string;
  images: Array<SettingImage & { href: string }>;
}

export interface CategoryArchItemSetting {
  kind: "image" | "offers";
  labelBn: string;
  labelEn: string;
  queryBn: string;
  queryEn: string;
  image?: string;
  altBn: string;
  altEn: string;
  archTextBn?: string;
  archTextEn?: string;
  isActive: boolean;
}

export interface LandingCategoryArchSetting {
  items: CategoryArchItemSetting[];
  banner: {
    titleBn: string;
    titleEn: string;
    brandBn: string;
    brandEn: string;
    taglineBn: string;
    taglineEn: string;
    image: string;
    altBn: string;
    altEn: string;
    ctaLabelBn: string;
    ctaLabelEn: string;
    ctaHref: string;
  };
}

export interface AudienceCopySetting {
  title: string;
  description: string;
  items: Array<{ title: string; description: string }>;
}

export interface LandingCustomerSetting {
  backgroundColor: string;
  image: string;
  altBn: string;
  altEn: string;
  bn: AudienceCopySetting;
  en: AudienceCopySetting;
}

/** Business/seller audience section — same shape as customer. */
export type LandingBusinessSetting = LandingCustomerSetting;

/** Business-growth audience section — same shape as customer. */
export type LandingGrowthSetting = LandingCustomerSetting;

export interface LandingCustomerBenefitsSetting {
  backgroundColor: string;
  bn: AudienceCopySetting;
  en: AudienceCopySetting;
  images: SettingImage[];
}

export interface LandingCollectionsSetting {
  backgroundColor: string;
  bn: { title: string; description: string };
  en: { title: string; description: string };
  items: Array<{
    titleBn: string;
    titleEn: string;
    subtitleBn: string;
    subtitleEn: string;
    image: string;
    altBn: string;
    altEn: string;
    ctaLabelBn: string;
    ctaLabelEn: string;
    href: string;
  }>;
}

export interface LandingShowcaseSetting {
  bn: { title: string; hashtag: string };
  en: { title: string; hashtag: string };
  backgroundImage: string;
  backgroundBlurPx: number;
  images: SettingImage[];
}

export interface LandingTestimonialsSetting {
  backgroundColor: string;
  bn: {
    title: string;
    description: string;
    exampleNote: string;
    exampleLabel: string;
    previousLabel: string;
    nextLabel: string;
  };
  en: LandingTestimonialsSetting["bn"];
  items: Array<{
    quoteBn: string;
    quoteEn: string;
    nameBn: string;
    nameEn: string;
    roleBn: string;
    roleEn: string;
    avatar: string;
    isExample: boolean;
    isActive: boolean;
  }>;
}

export interface PageBannerSetting {
  backgroundColor: string;
  bn: { title: string; subtitle: string; buttonLabel: string };
  en: PageBannerSetting["bn"];
  images: SettingImage[];
}

export type AboutJourneyIcon = "store" | "cart" | "ledger" | "users" | "ahead";

export interface AboutPageSetting {
  bn: { eyebrow: string; title: string; subtitle: string };
  en: AboutPageSetting["bn"];
  rows: Array<{
    icon: AboutJourneyIcon;
    titleBn: string;
    titleEn: string;
    descriptionBn: string;
    descriptionEn: string;
    image: string;
    altBn: string;
    altEn: string;
  }>;
  landingBn: { title: string; description: string };
  landingEn: AboutPageSetting["landingBn"];
  landingPoints: Array<{
    titleBn: string;
    titleEn: string;
    descriptionBn: string;
    descriptionEn: string;
    href: string;
    linkLabelBn: string;
    linkLabelEn: string;
    hrefLoggedIn: string;
    linkLabelLoggedInBn: string;
    linkLabelLoggedInEn: string;
  }>;
}

export interface ContactBannerSetting {
  bn: { title: string; subtitle: string };
  en: ContactBannerSetting["bn"];
  image: string;
  altBn: string;
  altEn: string;
}

export interface LogoContactSetting {
  navbarLogo: string;
  footerLogo: string;
  footerSameAsNavbar: boolean;
  email: string;
  phones: string[];
  addressBn: string;
  addressEn: string;
  socials: { facebook: string; instagram: string; twitter: string };
}

export interface FooterSetting {
  backgroundType: "colour" | "image";
  backgroundColor: string;
  backgroundImage: string;
  backgroundBlurPx: number;
  bn: {
    description: string;
    quickLinksTitle: string;
    dashboardTitle: string;
    note: string;
  };
  en: FooterSetting["bn"];
  dashboardLinks: Array<{ labelBn: string; labelEn: string; href: string }>;
  bottomImage: string;
  bottomImageAltBn: string;
  bottomImageAltEn: string;
  showBottomImage: boolean;
}
