import { businessCategories } from "@/lib/config/business-categories";
import { routes } from "@/lib/constants/routes";
import type { Language } from "@/types/i18n";

/**
 * Landing page content — STATIC for now (user decision, 2026-12-13):
 * the landing UI will change later, and every text/image here will become
 * admin-manageable (CMS) after that. All landing copy lives in this ONE
 * file, in Bangla and English, so the later dynamic wiring only replaces
 * this data source — the section components stay as they are.
 *
 * Section images also live here: the user's own photos from public/
 * (img*.jpg, images/dukan*.jpg, set 2026-12-13) — admin CMS will
 * replace these paths after that, without touching the components.
 *
 * No invented business data: no fake businesses, counts, prices, testimonials
 * or contact details. Market/pricing/contact use honest placeholder copy
 * until real data exists.
 */

export type LandingFeatureIcon =
  | "cart"
  | "box"
  | "book"
  | "calendar"
  | "chart"
  | "wallet"
  | "tag"
  | "users"
  | "search"
  | "pin"
  | "bell"
  | "shield";

/** Hero stat-card icons (user design, 2026-12-13: interactive unique UI with icons). */
export type HeroStatIcon = "store" | "market" | "grid" | "box";
export type HeroStatKey = "totalBusinesses" | "totalMarkets" | "totalCategories" | "totalProducts";

interface SectionHeadingCopy {
  title: string;
  description: string;
}

interface PlaceholderCopy {
  heading: SectionHeadingCopy;
  placeholderTitle: string;
  placeholderDescription: string;
  /** Same rule as hero CTA: logged out -> /login, logged in -> ড্যাশবোর্ড /dashboard. */
  cta: { label: string; href: string };
  ctaLoggedIn: { label: string; href: string };
}

export interface AudienceSectionCopy {
  heading: SectionHeadingCopy;
  /** Admin-changeable later via CMS; user photos from public/. */
  image: string;
  imageAlt: string;
  items: Array<{ icon?: LandingFeatureIcon; title: string; description: string }>;
}

export interface LandingContent {
  brand: string;
  brandTagline: string;
  auth: {
    login: { label: string; href: string };
    register: { label: string; href: string };
  };
  hero: {
    /**
     * Two-colour hero title (user design, 2026-12-13): ordered parts,
     * each with its own colour, so admin CMS can change the text and
     * colours later without touching the component.
     */
    titleParts: Array<{ text: string; color: string }>;
    subtitle: string;
    /**
     * Hero button (user rule, 2026-12-13): logged out it says
     * "আজই যোগ দিন / Join today" and goes to the LOGIN page; already
     * logged in it says "ড্যাশবোর্ড / Dashboard" and goes to /dashboard.
     */
    cta: { label: string; href: string };
    ctaLoggedIn: { label: string; href: string };
    /**
     * Product search bar (user design, 2026-12-13): search icon/button
     * in the hero; submitting goes to /search?q=... (see
     * components/search/product-search-bar.tsx).
     */
    search: {
      label: string;
      placeholder: string;
      /** Location filter is a free-text INPUT (user correction, 2026-12-13), not a dropdown. */
      locationLabel: string;
      locationPlaceholder: string;
      buttonLabel: string;
      emptyQueryMessage: string;
    };
    /**
     * Stat cards below the search (user design, 2026-12-13): total
     * businesses, total markets, categories, total products. Labels/
     * icons/order/hrefs config-driven (admin CMS later); counts are
     * dynamic from GET /api/v1/public/stats — honest "—" until real
     * data exists, never invented numbers.
     */
    stats: Array<{ key: HeroStatKey; icon: HeroStatIcon; label: string; href: string }>;
    /**
     * Category tag pills under the search bar (user design,
     * 2026-12-13, example hero): label + search query, linking to
     * /search?q=<query>. Config-driven (admin CMS later); no counts,
     * nothing invented.
     */
    categories: Array<{ label: string; query: string }>;
    /**
     * Four small floating images at the hero sides, two left + two
     * right (user design, 2026-12-13, example hero — replaced the
     * old single right-side image). User photos from public/;
     * admin CMS will manage them after that.
     */
    floatingImages: Array<{ src: string; alt: string }>;
    /**
     * Hero background images (user design, 2026-12-13): several
     * images that keep sliding/crossfading behind the hero.
     * User photos from public/, admin CMS replaceable later.
     */
    backgroundImages: string[];
  };
  /**
   * Infinite image slider right after hero (user design, 2026-12-13):
   * small images moving right -> left in a seamless loop. Images are
   * config-driven (admin CMS later); user photos from public/.
   */
  slider: {
    ariaLabel: string;
    images: Array<{ src: string; alt: string; href: string }>;
  };
  /**
   * Customer + seller/business sections after the slider (user
   * design, 2026-12-13): one image + all benefits each, alternating
   * sides. Seller heading spoken as "মাই আর্ন বিজনেস" — working
   * interpretation "আমার নিজের ব্যবসা / My Own Business", NEEDS user
   * confirmation. These replaced the old generic features section
   * so buyer/seller benefits are not repeated twice.
   */
  customer: AudienceSectionCopy;
  business: AudienceSectionCopy;
  /**
   * Business-growth section (user design, 2026-12-13): image + plain
   * text telling how a business gradually develops step by step with
   * BechaKena. No chart, no fake numbers/statistics, no cards/icons/
   * eyebrow/button. Admin-changeable later via CMS.
   */
  growth: AudienceSectionCopy;
  /**
   * Customer-benefits section (user design, 2026-12-13): what
   * benefits buyers get and how, plain text + small images.
   * No cards/icons/eyebrow/button, no fake numbers.
   */
  customerBenefits: {
    heading: SectionHeadingCopy;
    items: Array<{ title: string; description: string }>;
    images: Array<{ src: string; alt: string }>;
  };
  /**
   * Collections section (user design, 2026-12-13, modelled on his
   * example screenshot): centred heading + two large image cards
   * with overlay title/subtitle and a "Shop now" button. Images are
   * user photos from public/.
   * No eyebrow/badge text.
   */
  collections: {
    heading: SectionHeadingCopy;
    items: Array<{
      title: string;
      subtitle: string;
      image: string;
      imageAlt: string;
      ctaLabel: string;
      href: string;
    }>;
  };
  /**
   * Showcase/collage section (user design, 2026-12-13, modelled on
   * his example screenshot): small images arranged in a loose
   * collage around the edges, centre holds exactly two content
   * lines — large title + hashtag/tagline. Adapted to BechaKena
   * buying-selling. User photos from public/, admin CMS later.
   * No eyebrow/badge text.
   */
  showcase: {
    title: string;
    hashtag: string;
    /**
     * Background image shown lightly behind the whole section with a
     * strong blur (hazy wash, user request 2026-12-13). User
     * photo from public/, admin CMS later.
     */
    backgroundImage: string;
    images: Array<{ src: string; alt: string }>;
  };
  /**
   * Category arch section (user design, 2026-12-13, modelled on his
   * example screenshot): a row of six arch-top category images with
   * a label under each — the last arch is a solid brand-gradient
   * "offers" arch — and a wide new-collection banner strip below.
   * User photos from public/, admin CMS later.
   * No fake prices/discounts.
   */
  categoryArch: {
    items: Array<{ label: string; query: string; image: string; imageAlt: string }>;
    offers: { label: string; archText: string };
    banner: {
      title: string;
      brand: string;
      tagline: string;
      image: string;
      imageAlt: string;
      ctaLabel: string;
    };
  };
  /**
   * Trust section (user request, 2026-12-13): why both buyers and
   * sellers can trust BechaKena, split into buyer-trust and
   * seller-trust groups. Trust comes from how the system works —
   * transparent ledger, append-only records, role-based privacy,
   * verified payments, dispute handling. NO fake testimonials,
   * ratings, user counts, partner logos or invented guarantees.
   * Admin-changeable later via CMS. No eyebrow/badge text.
   */
  trust: {
    heading: SectionHeadingCopy;
    buyerGroup: { title: string; items: Array<{ title: string; description: string }> };
    sellerGroup: { title: string; items: Array<{ title: string; description: string }> };
    closing: string;
  };
  /**
   * Testimonials section (user request, 2026-12-13): one person at
   * a time, auto-sliding. Data-driven — entries live here now and
   * come from admin CMS/API later (same shape). Honesty rule: no
   * invented people/reviews/ratings presented as real. Until real
   * testimonials are added from admin, entries are clearly marked
   * examples (isExample) with generic role labels only.
   */
  testimonials: {
    heading: SectionHeadingCopy;
    /** Shown under the heading while entries are examples. */
    exampleNote: string;
    exampleLabel: string;
    previousLabel: string;
    nextLabel: string;
    items: Array<{
      quote: string;
      /** Generic role label (ক্রেতা/ব্যবসায়ী) — real name from CMS later. */
      roleLabel: string;
      isExample: boolean;
    }>;
  };
  market: PlaceholderCopy;
  about: {
    heading: SectionHeadingCopy;
    points: Array<{
      title: string;
      description: string;
      href: string;
      linkLabel: string;
      hrefLoggedIn: string;
      linkLabelLoggedIn: string;
    }>;
  };
  pricing: PlaceholderCopy;
  contact: PlaceholderCopy;
  footer: {
    description: string;
    quickLinksTitle: string;
    dashboardTitle: string;
    dashboardLinks: Array<{ label: string; href: string }>;
    note: string;
  };
}

/**
 * Navbar menus (user change, 2026-12-13): no Features item — Home
 * takes its place; the Market item is labelled Shop/শপ in the navbar
 * ONLY (landing Market section heading/copy unchanged; this label
 * intentionally overrides the shop→business copy rule for this one
 * menu item). Every navbar menu has its OWN route and page (user
 * rule, 2026-12-13) — no navbar/footer menu link is a landing-page
 * anchor; the landing sections themselves stay on the home page.
 *
 * Shop is a dropdown (user rule, 2026-12-13) with three distinct
 * destinations: all products, all businesses and markets. Visible
 * copy keeps the দোকান→ব্যবসা rule inside the dropdown.
 */
export interface LandingNavLink {
  label: string;
  href: string;
  children?: Array<{ label: string; href: string; description: string }>;
}

export const landingNavLinksByLanguage: Record<Language, LandingNavLink[]> = {
  bn: [
    { label: "হোম", href: routes.home },
    {
      label: "শপ",
      href: routes.products,
      children: [
        { label: "সব পণ্য", href: routes.products, description: "সব ব্যবসার সব পণ্য" },
        { label: "সব ব্যবসা", href: routes.businesses, description: "কাছের ব্যবসা খুঁজে নিন" },
        { label: "মার্কেটসমূহ", href: routes.markets, description: "মার্কেট ধরে ঘুরে দেখুন" },
      ],
    },
    { label: "আমাদের সম্পর্কে", href: routes.about },
    { label: "প্যাকেজ", href: routes.packages },
    { label: "যোগাযোগ", href: routes.contact },
  ],
  en: [
    { label: "Home", href: routes.home },
    {
      label: "Shop",
      href: routes.products,
      children: [
        {
          label: "All products",
          href: routes.products,
          description: "Products from every business",
        },
        {
          label: "All businesses",
          href: routes.businesses,
          description: "Find a business near you",
        },
        { label: "Markets", href: routes.markets, description: "Browse market by market" },
      ],
    },
    { label: "About", href: routes.about },
    { label: "Packages", href: routes.packages },
    { label: "Contact", href: routes.contact },
  ],
};

const bnContent: LandingContent = {
  brand: "বেচাকেনা",
  brandTagline: "ক্রেতা ও ব্যবসায়ীর এক ঠিকানা",
  auth: {
    login: { label: "লগইন", href: routes.auth.login },
    register: { label: "রেজিস্টার", href: routes.auth.register },
  },
  hero: {
    titleParts: [
      { text: "ঘরে বসে কেনাকাটা, ", color: "#ffffff" },
      { text: "ব্যবসার বিক্রি আর হিসাব এক জায়গায়", color: "#fcd34d" },
    ],
    subtitle:
      "ক্রেতা পাবেন কাছের ব্যবসা আর নিজের বাকির পরিষ্কার হিসাব; ব্যবসায়ী পাবেন অনলাইন বিক্রি, স্টক আর প্রতিদিনের হিসাব — খাতার ঝামেলা ছাড়াই।",
    cta: { label: "আজই যোগ দিন", href: routes.auth.login },
    ctaLoggedIn: { label: "ড্যাশবোর্ড", href: routes.dashboard },
    search: {
      label: "পণ্য খুঁজুন",
      placeholder: "পণ্য খুঁজুন…",
      locationLabel: "এলাকা / মার্কেট",
      locationPlaceholder: "এলাকা/মার্কেট লিখুন…",
      buttonLabel: "খুঁজুন",
      emptyQueryMessage: "পণ্যের নাম বা এলাকা/মার্কেট — যেকোনো একটা লিখে খুঁজুন।",
    },
    stats: [
      { key: "totalBusinesses", icon: "store", label: "মোট ব্যবসা", href: routes.businesses },
      { key: "totalMarkets", icon: "market", label: "মোট মার্কেট", href: routes.markets },
      { key: "totalCategories", icon: "grid", label: "ক্যাটাগরি", href: routes.search },
      { key: "totalProducts", icon: "box", label: "মোট পণ্য", href: routes.search },
    ],
    categories: businessCategories.map((category) => ({
      label: category.heroLabel.bn,
      query: category.searchQuery.bn,
    })),
    floatingImages: [
      { src: "/img1.jpg", alt: "মুদি ও নিত্যপণ্যের ছবি" },
      { src: "/images/dukan5.jpg", alt: "রঙিন শাড়ি ও পোশাকের ছবি" },
      { src: "/img6.jpg", alt: "মোবাইলে পণ্য দেখার ছবি" },
      { src: "/images/dukan3.jpg", alt: "ব্যবসায়ীকে মোবাইলে পেমেন্ট করার ছবি" },
    ],
    backgroundImages: ["/images/dukan8.jpg", "/images/dukan4.jpg", "/img3.jpg"],
  },
  slider: {
    ariaLabel: "বেচাকেনার ছবির স্লাইডার",
    images: [
      { src: "/images/dukan1.jpg", alt: "মুদি ব্যবসার চাল-ডাল ও পণ্যের ছবি", href: routes.search },
      { src: "/images/dukan6.jpg", alt: "পোশাকের ব্যবসার ছবি", href: routes.businesses },
      { src: "/img2.jpg", alt: "সুপারশপের তাক আর পণ্যের বাক্সের ছবি", href: routes.search },
      { src: "/images/dukan2.jpg", alt: "ছোট ব্যবসার সামনের ছবি", href: routes.search },
      { src: "/img5.jpg", alt: "কসমেটিক্স ও যত্নের পণ্যের তাকের ছবি", href: routes.packages },
      { src: "/img8.jpg", alt: "ব্যবসায়ী পণ্য দেখিয়ে বিক্রি করছেন এমন ছবি", href: "/#about" },
    ],
  },
  customer: {
    heading: {
      title: "কাছের ব্যবসা, ঘরে বসেই কেনাকাটা",
      description:
        "পাড়ার পরিচিত ব্যবসা থেকে মার্কেটের পছন্দের পণ্য — খুঁজুন, অর্ডার করুন, আর নিজের বাকির হিসাব নিজেই দেখুন।",
    },
    image: "/img10.jpg",
    imageAlt: "ক্রেতা ব্যবসায় পণ্য দেখছেন এমন ছবি",
    items: [
      {
        icon: "pin",
        title: "কাছের ব্যবসা ও মার্কেট",
        description: "এলাকা বা মার্কেটের নাম লিখেই কাছের ব্যবসা খুঁজে পান।",
      },
      {
        icon: "search",
        title: "পণ্য খোঁজা সহজ",
        description: "পণ্যের নাম লিখে খুঁজুন, কোন ব্যবসায় পাওয়া যাচ্ছে দেখুন।",
      },
      {
        icon: "cart",
        title: "অর্ডার, ডেলিভারি বা pickup",
        description: "ঘরে বসে অর্ডার করুন, বাসায় ডেলিভারি নিন বা ব্যবসা থেকে নিজে নিয়ে আসুন।",
      },
      {
        icon: "book",
        title: "আমার হিসাব নিজেই",
        description: "কোন ব্যবসায় কত বাকি, কত শোধ — সব নিজেই দেখুন, ভুল থাকলে জানান।",
      },
      {
        icon: "wallet",
        title: "বিকাশ / নগদে পেমেন্ট",
        description: "পরিচিত মাধ্যমেই নিরাপদে পেমেন্ট করুন, বাকি মিলিয়ে নিন।",
      },
      {
        icon: "bell",
        title: "খবর সঙ্গে সঙ্গে",
        description: "অর্ডারের অবস্থা আর ব্যবসায়ীর বার্তা নোটিফিকেশনে পেয়ে যান।",
      },
    ],
  },
  business: {
    heading: {
      title: "আমার নিজের ব্যবসা",
      description:
        "নিজের ব্যবসা অনলাইনে তুলুন, বিক্রি বাড়ান, আর স্টক-বাকি-হিসাব সব এক জায়গা থেকে সামলান — খাতার ঝামেলা ছাড়াই।",
    },
    image: "/img11.jpg",
    imageAlt: "ব্যবসায়ী নিজের ব্যবসার স্টক দেখছেন এমন ছবি",
    items: [
      {
        icon: "cart",
        title: "অনলাইনে বিক্রি",
        description: "পণ্য সাইজ-রঙের ভ্যারিয়েন্টসহ তুলুন, খুচরা ও পাইকারি দুই দামেই বিক্রি করুন।",
      },
      {
        icon: "box",
        title: "স্টক ও স্টক-শেষ তালিকা",
        description: "কোন পণ্য কত আছে জানুন, শেষ হওয়া পণ্যের তালিকা তৈরি থাকবে মহাজনের জন্য।",
      },
      {
        icon: "book",
        title: "ক্রেতার বাকির খাতা",
        description: "কার কত বাকি, কত শোধ — নির্ভুল হিসাব, ক্রেতাও নিজেরটা দেখতে পারবেন।",
      },
      {
        icon: "calendar",
        title: "পাওনাদার ও রিমাইন্ডার",
        description: "কাকে কবে টাকা দিতে হবে, তারিখের আগেই মনে করিয়ে দেওয়া হবে।",
      },
      {
        icon: "users",
        title: "কর্মচারী ও পারমিশন",
        description: "কর্মচারীকে ঠিক ততটুকুই কাজের অনুমতি দিন, যতটুকু আপনি চান।",
      },
      {
        icon: "chart",
        title: "দৈনিক হিসাব ও রিপোর্ট",
        description: "বিক্রি, খরচ আর লাভ এক নজরে; নেট না থাকলেও এন্ট্রি চলবে, পরে সিঙ্ক হবে।",
      },
    ],
  },
  growth: {
    heading: {
      title: "ধীরে ধীরে এগিয়ে যাক আপনার ব্যবসা",
      description:
        "একদিনে নয় — ধাপে ধাপে। বেচাকেনার সঙ্গে আপনার ব্যবসা যেভাবে আস্তে আস্তে গুছিয়ে ওঠে আর বড় হয়, সেই যাত্রাটাই এখানে।",
    },
    image: "/img9.jpg",
    imageAlt: "ধাপে ধাপে উপরে ওঠার ছবি — ব্যবসার উন্নতি",
    items: [
      {
        title: "১. শুরুটা হয় অনলাইনে",
        description:
          "প্রথমে আপনার ব্যবসা আর পণ্যগুলো অনলাইনে তুলুন। মার্কেটে আপনার উপস্থিতি তৈরি হবে, কাছের পাশাপাশি দূরের নতুন ক্রেতারাও আপনাকে খুঁজে পাবেন।",
      },
      {
        title: "২. অর্ডার আসতে থাকে",
        description:
          "ক্রেতা বাড়ার সঙ্গে সঙ্গে অর্ডারও বাড়ে। প্রতিটা অর্ডার গোছানোভাবে সামলান, আর নতুন অর্ডার বা বার্তা এলে নোটিফিকেশনে সঙ্গে সঙ্গে জেনে যান।",
      },
      {
        title: "৩. স্টক থাকে নিয়ন্ত্রণে",
        description:
          "কোন পণ্য কত আছে সবসময় জানা থাকে, শেষ হয়ে যাওয়া পণ্যের তালিকা তৈরি থাকে মহাজনের জন্য। খুচরা আর পাইকারি — দুই দামেই বিক্রি করা যায়।",
      },
      {
        title: "৪. বাকির হিসাব হয় স্বচ্ছ",
        description:
          "কার কত বাকি, কত শোধ — ক্রেতা নিজের হিসাব নিজেই দেখতে পারেন, তাই ভুল বোঝাবুঝি কমে। বিকাশ বা নগদে পেমেন্ট নিয়ে বাকি আদায়ও হয় সহজে।",
      },
      {
        title: "৫. প্রতিদিনের হিসাব গোছানো",
        description:
          "দৈনিক বিক্রি আর খরচের হিসাব থাকে পরিষ্কার, ইন্টারনেট না থাকলেও এন্ট্রি দেওয়া যায়, পরে নিজে থেকে সিঙ্ক হয়। রিপোর্ট দেখে সিদ্ধান্ত নেওয়া হয় সহজ।",
      },
      {
        title: "৬. দল আর বাজার বড় হয়",
        description:
          "ব্যবসা বড় হলে কর্মচারীদের ঠিক ততটুকুই অনুমতি দিয়ে কাজ ভাগ করে দিন। মার্কেটে উপস্থিতি বাড়তে বাড়তে ব্যবসা এগিয়ে যায় স্থির গতিতে।",
      },
    ],
  },
  customerBenefits: {
    heading: {
      title: "ক্রেতা হিসেবে আপনি যা যা পাবেন",
      description:
        "কেনাকাটা শুধু সহজ নয়, নিশ্চিন্তও। বেচাকেনায় ক্রেতা হিসেবে যেসব সুবিধা পাবেন আর যেভাবে পাবেন, সব এক জায়গায়।",
    },
    items: [
      {
        title: "কাছের ব্যবসা ও মার্কেট খুঁজুন",
        description:
          "আপনার এলাকার ব্যবসা আর মার্কেটের নাম লিখেই খুঁজে পান — পাড়ার পরিচিত ব্যবসা থেকে বড় মার্কেট পর্যন্ত সব এক জায়গায়।",
      },
      {
        title: "পণ্য খুঁজুন, দাম দেখে কিনুন",
        description:
          "পণ্যের নাম আর এলাকা লিখে খুঁজুন কোন ব্যবসায় পাওয়া যাচ্ছে। খুচরা ও পাইকারি দাম আগেই দেখে নিতে পারবেন, লুকানো কিছু নেই।",
      },
      {
        title: "ঘরে বসে অর্ডার করুন",
        description:
          "পছন্দের পণ্য অর্ডার করুন ঘরে বসেই। ব্যবসা অনুযায়ী ডেলিভারি পাবেন, চাইলে নিজে গিয়ে pickup-ও করতে পারবেন।",
      },
      {
        title: "নিজের বাকির হিসাব নিজেই দেখুন",
        description:
          "কোন ব্যবসায় কত বাকি, কত শোধ — সব নিজেই দেখতে পারবেন। কোথাও ভুল মনে হলে ব্যবসায়ীকে জানাতেও পারবেন, হিসাব থাকবে স্বচ্ছ।",
      },
      {
        title: "বিকাশ / নগদে সহজ পেমেন্ট",
        description:
          "পরিচিত মাধ্যমেই পেমেন্ট করুন আর বাকি মিলিয়ে নিন। টাকা দেওয়ার হিসাবও থেকে যাবে আপনার নিজের খাতায়।",
      },
      {
        title: "অর্ডারের খবর সঙ্গে সঙ্গে",
        description:
          "অর্ডার কনফার্ম, প্যাকিং, ডেলিভারি — প্রতিটা ধাপের খবর নোটিফিকেশনে পাবেন, দরকারে ব্যবসায়ীর সঙ্গে চ্যাটও করতে পারবেন। অফার আর কুপনও আসছে শীঘ্রই।",
      },
    ],
    images: [
      { src: "/img6.jpg", alt: "মোবাইলে পণ্য দেখার ছবি" },
      { src: "/images/dukan2.jpg", alt: "ছোট ব্যবসার সামনের ছবি" },
      { src: "/images/dukan3.jpg", alt: "ব্যবসায়ীকে মোবাইলে পেমেন্ট করার ছবি" },
      { src: "/img1.jpg", alt: "মুদি ও নিত্যপণ্যের ছবি" },
    ],
  },
  collections: {
    heading: {
      title: "সবার পছন্দের কালেকশন",
      description:
        "নিত্যপ্রয়োজনীয় মুদি পণ্য থেকে পোশাক ও ফ্যাশন — কাছের ব্যবসা আর মার্কেট থেকে যত্নে সাজানো পছন্দের সংগ্রহ, ঘরে বসেই কিনুন।",
    },
    items: [
      {
        title: "মুদি ও নিত্যপণ্য",
        subtitle: "প্রতিদিনের প্রয়োজন, পরিচিত ব্যবসা থেকে ঘরে পৌঁছে যাবে",
        image: "/img7.jpg",
        imageAlt: "নানা মুদি ও নিত্যপণ্যের ছবি",
        ctaLabel: "এখনই কিনুন",
        href: routes.searchQuery("মুদি পণ্য"),
      },
      {
        title: "পোশাক ও ফ্যাশন",
        subtitle: "সব বয়সের পোশাক, সাইজ আর রঙ বেছে অর্ডার করুন",
        image: "/images/dukan5.jpg",
        imageAlt: "রঙিন শাড়ি ও পোশাকের কালেকশনের ছবি",
        ctaLabel: "এখনই কিনুন",
        href: routes.searchQuery("পোশাক"),
      },
    ],
  },
  showcase: {
    title: "বেচাকেনা",
    hashtag: "#কেনাবেচা_সহজে",
    backgroundImage: "/images/dukan4.jpg",
    images: [
      { src: "/img2.jpg", alt: "সুপারশপের তাক আর পণ্যের বাক্সের ছবি" },
      { src: "/images/dukan6.jpg", alt: "পোশাকের ব্যবসার ছবি" },
      { src: "/img5.jpg", alt: "কসমেটিক্স ও যত্নের পণ্যের তাকের ছবি" },
      { src: "/images/dukan1.jpg", alt: "মুদি ব্যবসার চাল-ডাল ও পণ্যের ছবি" },
      { src: "/img8.jpg", alt: "ব্যবসায়ী পণ্য দেখিয়ে বিক্রি করছেন এমন ছবি" },
      { src: "/images/dukan8.jpg", alt: "মার্কেটে কেনাকাটা করা ক্রেতাদের ছবি" },
    ],
  },
  categoryArch: {
    items: [
      {
        label: businessCategories[0].label.bn,
        query: businessCategories[0].searchQuery.bn,
        image: "/images/dukan1.jpg",
        imageAlt: "মুদি পণ্যের ছবি",
      },
      {
        label: businessCategories[1].label.bn,
        query: businessCategories[1].searchQuery.bn,
        image: "/images/dukan6.jpg",
        imageAlt: "পোশাকের ছবি",
      },
      {
        label: businessCategories[2].label.bn,
        query: businessCategories[2].searchQuery.bn,
        image: "/img6.jpg",
        imageAlt: "ইলেকট্রনিক্স পণ্যের ছবি",
      },
      {
        label: businessCategories[3].label.bn,
        query: businessCategories[3].searchQuery.bn,
        image: "/img10.jpg",
        imageAlt: "গৃহস্থালি পণ্যের ছবি",
      },
      {
        label: businessCategories[4].label.bn,
        query: businessCategories[4].searchQuery.bn,
        image: "/img5.jpg",
        imageAlt: "কসমেটিক্স পণ্যের ছবি",
      },
    ],
    offers: { label: "অফার", archText: "• অফার •" },
    banner: {
      title: "নতুন কালেকশন",
      brand: "বেচাকেনা",
      tagline: "ক্রেতা ও ব্যবসায়ীর এক ঠিকানা",
      image: "/images/dukan8.jpg",
      imageAlt: "মার্কেটে কেনাকাটা করা ক্রেতাদের ছবি",
      ctaLabel: "আরও দেখুন",
    },
  },
  trust: {
    heading: {
      title: "বিশ্বাসের জায়গা, দুই পক্ষের জন্যই",
      description:
        "বেচাকেনায় বিশ্বাস আসে কথায় নয়, হিসাবের স্বচ্ছতায়। ক্রেতা আর ব্যবসায়ী — দুজনের জন্যই প্রতিটা লেনদেন পরিষ্কার, যাচাইযোগ্য আর নিজের নিয়ন্ত্রণে।",
    },
    buyerGroup: {
      title: "ক্রেতার আস্থা",
      items: [
        {
          title: "বাকির হিসাব দুই পক্ষই দেখে",
          description:
            'কোন ব্যবসায় কত বাকি, কত শোধ — আপনার "আমার হিসাব"-এ সব নিজেই দেখতে পারবেন। কোথাও ভুল মনে হলে "ভুল আছে" জানাতে পারবেন, হিসাব লুকানো থাকবে না।',
        },
        {
          title: "যাচাই করা ব্যবসা",
          description:
            "প্রতিটা ব্যবসা অ্যাডমিনের অনুমোদনের পরই সক্রিয় হয়। তাই অচেনা কারো কাছে নয়, যাচাই করা ব্যবসা থেকেই কেনাকাটা করবেন।",
        },
        {
          title: "পেমেন্টের প্রমাণ থাকে",
          description:
            "বিকাশ/নগদে টাকা পাঠিয়ে TrxID দিলে ব্যবসায়ী যাচাই করার পরই বাকি কমবে। প্রতিটা পেমেন্টের রেকর্ড থেকে যাবে, পরে মিলিয়ে দেখতে পারবেন।",
        },
        {
          title: "অভিযোগের জায়গা আছে",
          description:
            "অর্ডারের প্রতিটা ধাপ নোটিফিকেশনে জানতে পারবেন। কোনো সমস্যা হলে অভিযোগ জানাতে পারবেন — অ্যাডমিন সেটা দেখে ব্যবস্থা নেবে।",
        },
      ],
    },
    sellerGroup: {
      title: "ব্যবসায়ীর আস্থা",
      items: [
        {
          title: "হিসাব মুছে ফেলা যায় না",
          description:
            "খাতার প্রতিটা এন্ট্রি থেকে যায় — ভুল হলে বিপরীত এন্ট্রি দিয়ে সংশোধন হয়, মুছে নয়। কে, কখন, কী করেছে তার রেকর্ডও থাকে, তাই হিসাব নিয়ে বিতর্কের সুযোগ কমে।",
        },
        {
          title: "নিজের ডেটা শুধু নিজের",
          description:
            "আপনার বিক্রি, স্টক, বাকি আর পাওনাদারের হিসাব শুধু আপনিই দেখবেন। ক্রেতা দেখবে শুধু নিজের হিসাব, অন্য ব্যবসা আপনার কিছুই দেখতে পারবে না।",
        },
        {
          title: "কর্মচারীর ক্ষমতা আপনার হাতে",
          description:
            "কোন কর্মচারী কোন কাজ করতে পারবে, তা টিক দিয়ে আপনিই ঠিক করে দেবেন। লাভের হিসাব আর পাওনাদারের তথ্য কর্মচারীর কাছে থাকবে না।",
        },
        {
          title: "অফলাইন এন্ট্রিও হারায় না",
          description:
            "ইন্টারনেট না থাকলেও বিক্রি, খরচ আর বাকির এন্ট্রি দিতে পারবেন — সংযোগ ফিরলেই সব নিজে থেকে সিঙ্ক হয়ে যাবে। পাওনাদারের হিসাব মেটানোর তারিখের আগেই রিমাইন্ডারও পাবেন।",
        },
      ],
    },
    closing:
      "স্বচ্ছ হিসাব, যাচাই করা ব্যবসা আর দুই পক্ষের নিজের ডেটার সুরক্ষা — এই ভিত্তির ওপরই বেচাকেনা গড়া।",
  },
  testimonials: {
    heading: {
      title: "যারা ব্যবহার করছেন, তাদের কথা",
      description: "ক্রেতা আর ব্যবসায়ীদের আসল অভিজ্ঞতাই আমাদের সবচেয়ে বড় পরিচয়।",
    },
    exampleNote:
      "এখন উদাহরণ মতামত দেখানো হচ্ছে — আসল ক্রেতা ও ব্যবসায়ীদের মতামত অ্যাডমিন থেকে যোগ হলে এখানেই দেখা যাবে।",
    exampleLabel: "উদাহরণ মতামত",
    previousLabel: "আগের মতামত",
    nextLabel: "পরের মতামত",
    items: [
      {
        quote:
          "এখানে একজন ক্রেতার আসল মতামত দেখা যাবে — নিজের বাকির হিসাব নিজে দেখতে পারার অভিজ্ঞতা নিয়ে।",
        roleLabel: "ক্রেতা",
        isExample: true,
      },
      {
        quote:
          "এখানে একজন ব্যবসায়ীর আসল মতামত দেখা যাবে — প্রতিদিনের বিক্রি আর হিসাব এক জায়গায় রাখার অভিজ্ঞতা নিয়ে।",
        roleLabel: "ব্যবসায়ী",
        isExample: true,
      },
      {
        quote:
          "এখানে আরেকজন ক্রেতার আসল মতামত দেখা যাবে — কাছের ব্যবসা থেকে ঘরে বসে অর্ডার করার অভিজ্ঞতা নিয়ে।",
        roleLabel: "ক্রেতা",
        isExample: true,
      },
      {
        quote:
          "এখানে আরেকজন ব্যবসায়ীর আসল মতামত দেখা যাবে — কর্মচারীদের কাজ আর স্টকের হিসাব গোছানো থাকার অভিজ্ঞতা নিয়ে।",
        roleLabel: "ব্যবসায়ী",
        isExample: true,
      },
    ],
  },
  market: {
    heading: {
      title: "আপনার এলাকার সব ব্যবসা, এক মার্কেটে",
      description:
        "পাড়ার মুদি ব্যবসা থেকে পোশাকের বড় মার্কেট — ক্রেতা খুঁজে পাবেন পছন্দের ব্যবসা, ব্যবসায়ী পাবেন নতুন ক্রেতা।",
    },
    placeholderTitle: "ব্যবসাগুলো শীঘ্রই এখানে সাজিয়ে উঠবে",
    placeholderDescription:
      "মার্কেট চালু হলেই এখানে আসল ব্যবসা ও পণ্য দেখা যাবে। ক্রেতা হিসেবে চোখ রাখুন, আর ব্যবসায়ী হলে এখনই রেজিস্টার করে নিজের জায়গা করে নিন।",
    cta: { label: "আজই যোগ দিন", href: routes.auth.login },
    ctaLoggedIn: { label: "ড্যাশবোর্ড", href: routes.dashboard },
  },
  about: {
    heading: {
      title: "পাড়ার ব্যবসা থেকে বড় মার্কেট — সবার জন্য",
      description:
        "বেচাকেনা তৈরি হচ্ছে বাংলাদেশের প্রতিদিনের কেনাবেচার কথা ভেবে — যাতে ক্রেতা আস্থা নিয়ে কিনতে পারেন, আর ছোট ব্যবসাও অনলাইনে বিক্রি করে হিসাব রাখতে পারে নিশ্চিন্তে।",
    },
    points: [
      {
        title: "ক্রেতার জন্য",
        description:
          "কাছের ব্যবসা থেকে কেনাকাটা, অর্ডারের খবর, বিকাশ/নগদ পেমেন্ট আর নিজের বাকির হিসাব — সব এক জায়গায়।",
        href: routes.auth.login,
        linkLabel: "ক্রেতা হিসেবে শুরু করুন",
        hrefLoggedIn: routes.dashboard,
        linkLabelLoggedIn: "ড্যাশবোর্ড",
      },
      {
        title: "ব্যবসায়ীর জন্য",
        description:
          "অনলাইন বিক্রি, স্টক, বাকি, পাওনাদার আর কর্মচারী — পুরো ব্যবসা এক ড্যাশবোর্ডে, খাতা হারানোর ভয় ছাড়াই।",
        href: routes.auth.login,
        linkLabel: "ব্যবসায়ী হিসেবে শুরু করুন",
        hrefLoggedIn: routes.dashboard,
        linkLabelLoggedIn: "ড্যাশবোর্ড",
      },
      {
        title: "কর্মচারীর জন্য",
        description:
          "মালিকের দেওয়া পারমিশন অনুযায়ী বিক্রি, অর্ডার আর স্টকের কাজ — নিজের অ্যাকাউন্ট থেকে, নিজের হিসাবসহ।",
        href: routes.auth.login,
        linkLabel: "লগইন করুন",
        hrefLoggedIn: routes.dashboard,
        linkLabelLoggedIn: "ড্যাশবোর্ড",
      },
    ],
  },
  pricing: {
    heading: {
      title: "ছোট ব্যবসার জন্যও মানানসই প্যাকেজ",
      description:
        "পাড়ার ছোট ব্যবসা থেকে বড় মার্কেট — যার যেমন দরকার, তেমন প্যাকেজই আসছে, লুকানো খরচ ছাড়া।",
    },
    placeholderTitle: "প্যাকেজের বিস্তারিত শীঘ্রই জানানো হবে",
    placeholderDescription:
      "প্যাকেজ ও মূল্য চূড়ান্ত হলেই এখানে পরিষ্কার করে জানানো হবে। ততদিন রেজিস্টার করে রাখুন — চালু হলেই সবার আগে খবর পাবেন।",
    cta: { label: "রেজিস্টার করুন", href: routes.auth.login },
    ctaLoggedIn: { label: "ড্যাশবোর্ড", href: routes.dashboard },
  },
  contact: {
    heading: {
      title: "কথা বলুন, আমরা শুনছি",
      description: "ক্রেতা হিসেবে প্রশ্ন হোক বা ব্যবসা শুরু করার পরামর্শ — আমাদের টিম দুই পক্ষের পাশেই আছে।",
    },
    placeholderTitle: "যোগাযোগের তথ্য শীঘ্রই যুক্ত হবে",
    placeholderDescription:
      "ফোন, ইমেইল ও ঠিকানা এখানে প্রকাশ করা হবে। আপাতত রেজিস্টার করে রাখলে চালুর খবর সবার আগে আপনার কাছেই পৌঁছাবে।",
    cta: { label: "রেজিস্টার করুন", href: routes.auth.login },
    ctaLoggedIn: { label: "ড্যাশবোর্ড", href: routes.dashboard },
  },
  footer: {
    description:
      "ক্রেতার সহজ কেনাকাটা আর ব্যবসায়ীর গোছানো হিসাব — পাড়ার ব্যবসা থেকে বড় মার্কেট, সব এক ঠিকানায়।",
    quickLinksTitle: "দ্রুত লিংক",
    dashboardTitle: "ড্যাশবোর্ড",
    dashboardLinks: [{ label: "ড্যাশবোর্ড", href: routes.dashboard }],
    note: "বেচাকেনা — ক্রেতা ও ব্যবসায়ীর এক ঠিকানা।",
  },
};

const enContent: LandingContent = {
  brand: "BechaKena",
  brandTagline: "One home for buyers and businesses",
  auth: {
    login: { label: "Login", href: routes.auth.login },
    register: { label: "Register", href: routes.auth.register },
  },
  hero: {
    titleParts: [
      { text: "Shop from home, ", color: "#ffffff" },
      { text: "sell and keep accounts in one place", color: "#fcd34d" },
    ],
    subtitle:
      "Buyers get nearby businesses and a clear view of their credit; business owners get online sales, stock and daily accounts — without the ledger hassle.",
    cta: { label: "Join today", href: routes.auth.login },
    ctaLoggedIn: { label: "Dashboard", href: routes.dashboard },
    search: {
      label: "Search products",
      placeholder: "Search products…",
      locationLabel: "Area / market",
      locationPlaceholder: "Type area/market…",
      buttonLabel: "Search",
      emptyQueryMessage: "Type a product name or an area/market, then search.",
    },
    stats: [
      { key: "totalBusinesses", icon: "store", label: "Total businesses", href: routes.businesses },
      { key: "totalMarkets", icon: "market", label: "Total markets", href: routes.markets },
      { key: "totalCategories", icon: "grid", label: "Categories", href: routes.search },
      { key: "totalProducts", icon: "box", label: "Total products", href: routes.search },
    ],
    categories: businessCategories.map((category) => ({
      label: category.heroLabel.en,
      query: category.searchQuery.en,
    })),
    floatingImages: [
      { src: "/img1.jpg", alt: "Grocery and daily essentials" },
      { src: "/images/dukan5.jpg", alt: "Colourful sarees and clothing" },
      { src: "/img6.jpg", alt: "Checking a product on a phone" },
      { src: "/images/dukan3.jpg", alt: "Paying a business owner by phone" },
    ],
    backgroundImages: ["/images/dukan8.jpg", "/images/dukan4.jpg", "/img3.jpg"],
  },
  slider: {
    ariaLabel: "BechaKena image slider",
    images: [
      {
        src: "/images/dukan1.jpg",
        alt: "Rice, lentils and goods at a grocery business",
        href: routes.search,
      },
      { src: "/images/dukan6.jpg", alt: "A clothing business", href: routes.businesses },
      { src: "/img2.jpg", alt: "Supermarket shelves and product boxes", href: routes.search },
      {
        src: "/images/dukan2.jpg",
        alt: "Front of a small neighbourhood business",
        href: routes.search,
      },
      { src: "/img5.jpg", alt: "Shelves of cosmetics and care products", href: routes.packages },
      { src: "/img8.jpg", alt: "A business owner presenting products", href: "/#about" },
    ],
  },
  customer: {
    heading: {
      title: "Nearby businesses, shopping from home",
      description:
        "From your familiar neighbourhood business to favourite market finds — search, order, and see your own credit account yourself.",
    },
    image: "/img10.jpg",
    imageAlt: "A customer browsing products in a business",
    items: [
      {
        icon: "pin",
        title: "Nearby businesses and markets",
        description: "Type your area or market name and find businesses near you.",
      },
      {
        icon: "search",
        title: "Easy product search",
        description: "Search by product name and see which business has it.",
      },
      {
        icon: "cart",
        title: "Order, delivery or pickup",
        description: "Order from home, get it delivered, or pick it up from the business.",
      },
      {
        icon: "book",
        title: "Your own account, in your view",
        description: "See your credit and repayments at each business, and flag anything wrong.",
      },
      {
        icon: "wallet",
        title: "Pay by bKash / Nagad",
        description: "Pay through familiar channels and settle your credit with ease.",
      },
      {
        icon: "bell",
        title: "News right away",
        description: "Order updates and messages from the business arrive as notifications.",
      },
    ],
  },
  business: {
    heading: {
      title: "My Own Business",
      description:
        "Take your own business online, grow your sales, and manage stock, credit and accounts from one place — without the ledger hassle.",
    },
    image: "/img11.jpg",
    imageAlt: "A business owner checking stock in their business",
    items: [
      {
        icon: "cart",
        title: "Sell online",
        description: "List products with size and colour variants, at retail and wholesale prices.",
      },
      {
        icon: "box",
        title: "Stock and stock-out list",
        description: "Know what you have, with a ready list of finished items for your supplier.",
      },
      {
        icon: "book",
        title: "Customer credit ledger",
        description: "Who owes how much and who repaid — clear for you and your customer.",
      },
      {
        icon: "calendar",
        title: "Creditors and reminders",
        description: "Get reminded before each creditor settlement date arrives.",
      },
      {
        icon: "users",
        title: "Employees and permissions",
        description: "Give each employee exactly the access you choose, nothing more.",
      },
      {
        icon: "chart",
        title: "Daily accounts and reports",
        description: "Sales, expenses and profit at a glance; entries work offline and sync later.",
      },
    ],
  },
  growth: {
    heading: {
      title: "Let your business grow, step by step",
      description:
        "Not overnight — gradually. This is the journey of how your business gets organised and grows, little by little, with BechaKena.",
    },
    image: "/img9.jpg",
    imageAlt: "Climbing steps, symbolising gradual business growth",
    items: [
      {
        title: "1. It starts online",
        description:
          "First, put your business and products online. Your presence in the market takes shape, and new customers near and far can find you.",
      },
      {
        title: "2. Orders start coming in",
        description:
          "As customers grow, so do orders. Manage every order in an organised way, and get notified right away when a new order or message arrives.",
      },
      {
        title: "3. Stock stays under control",
        description:
          "You always know what you have, with a ready stock-out list for your supplier. Sell at both retail and wholesale prices.",
      },
      {
        title: "4. Credit becomes transparent",
        description:
          "Who owes how much and who repaid — customers can see their own account, so misunderstandings fade. Collect credit easily with bKash or Nagad payments.",
      },
      {
        title: "5. Daily accounts stay tidy",
        description:
          "Daily sales and expenses stay clear, entries work even without internet and sync later. Reports make decisions easier.",
      },
      {
        title: "6. Your team and market grow",
        description:
          "As the business grows, share work with employees by giving each exactly the permission you choose. With a growing market presence, your business moves ahead steadily.",
      },
    ],
  },
  customerBenefits: {
    heading: {
      title: "What you get as a customer",
      description:
        "Shopping that is not just easy, but reassuring. Every benefit you get as a buyer on BechaKena, and how you get it, in one place.",
    },
    items: [
      {
        title: "Find nearby businesses and markets",
        description:
          "Search by your area or market name and find businesses near you — from familiar neighbourhood shops to big markets, all in one place.",
      },
      {
        title: "Search products, see prices first",
        description:
          "Search by product name and location to see which business has it. Retail and wholesale prices are visible upfront, nothing hidden.",
      },
      {
        title: "Order from home",
        description:
          "Order what you need from home. Get delivery where the business offers it, or pick it up yourself if you prefer.",
      },
      {
        title: "See your own credit account",
        description:
          "How much you owe and how much you repaid at each business — you can see it all yourself, and flag anything that looks wrong. Accounts stay transparent.",
      },
      {
        title: "Easy bKash / Nagad payment",
        description:
          "Pay through familiar channels and settle your credit with ease. Every payment stays recorded in your own account.",
      },
      {
        title: "Order news right away",
        description:
          "Confirmation, packing, delivery — every step reaches you as a notification, and you can chat with the business when needed. Offers and coupons are coming soon too.",
      },
    ],
    images: [
      { src: "/img6.jpg", alt: "Checking a product on a phone" },
      { src: "/images/dukan2.jpg", alt: "Front of a small neighbourhood business" },
      { src: "/images/dukan3.jpg", alt: "Paying a business owner by phone" },
      { src: "/img1.jpg", alt: "Grocery and daily essentials" },
    ],
  },
  collections: {
    heading: {
      title: "Collections You'll Love",
      description:
        "From everyday grocery essentials to clothing and fashion — thoughtfully gathered from businesses and markets near you, ready to order from home.",
    },
    items: [
      {
        title: "Grocery & Daily Essentials",
        subtitle: "Everyday needs from familiar businesses, delivered to your door",
        image: "/img7.jpg",
        imageAlt: "A wide range of grocery and daily essentials",
        ctaLabel: "Shop now",
        href: routes.searchQuery("grocery essentials"),
      },
      {
        title: "Clothing & Fashion",
        subtitle: "Outfits for every age — pick your size and colour and order",
        image: "/images/dukan5.jpg",
        imageAlt: "Colourful sarees and clothing collection",
        ctaLabel: "Shop now",
        href: routes.searchQuery("clothing"),
      },
    ],
  },
  showcase: {
    title: "BechaKena",
    hashtag: "#BuySellEasy",
    backgroundImage: "/images/dukan4.jpg",
    images: [
      { src: "/img2.jpg", alt: "Supermarket shelves and product boxes" },
      { src: "/images/dukan6.jpg", alt: "A clothing business" },
      { src: "/img5.jpg", alt: "Shelves of cosmetics and care products" },
      { src: "/images/dukan1.jpg", alt: "Rice, lentils and goods at a grocery business" },
      { src: "/img8.jpg", alt: "A business owner presenting products" },
      { src: "/images/dukan8.jpg", alt: "Shoppers in a market" },
    ],
  },
  categoryArch: {
    items: [
      {
        label: businessCategories[0].label.en,
        query: businessCategories[0].searchQuery.en,
        image: "/images/dukan1.jpg",
        imageAlt: "Grocery products",
      },
      {
        label: businessCategories[1].label.en,
        query: businessCategories[1].searchQuery.en,
        image: "/images/dukan6.jpg",
        imageAlt: "Clothing in a business",
      },
      {
        label: businessCategories[2].label.en,
        query: businessCategories[2].searchQuery.en,
        image: "/img6.jpg",
        imageAlt: "Electronics and phone",
      },
      {
        label: businessCategories[3].label.en,
        query: businessCategories[3].searchQuery.en,
        image: "/img10.jpg",
        imageAlt: "Home and living products",
      },
      {
        label: businessCategories[4].label.en,
        query: businessCategories[4].searchQuery.en,
        image: "/img5.jpg",
        imageAlt: "Cosmetics products",
      },
    ],
    offers: { label: "Offers", archText: "• OFFERS •" },
    banner: {
      title: "NEW COLLECTION",
      brand: "BechaKena",
      tagline: "One home for buyers and businesses",
      image: "/images/dukan8.jpg",
      imageAlt: "Shoppers in a market",
      ctaLabel: "See more",
    },
  },
  trust: {
    heading: {
      title: "A place of trust, for both sides",
      description:
        "On BechaKena, trust comes not from words but from transparent accounts. For buyers and sellers alike, every transaction is clear, verifiable and under your own control.",
    },
    buyerGroup: {
      title: "Trust for buyers",
      items: [
        {
          title: "Both sides see the credit ledger",
          description:
            "How much you owe and how much you repaid at each business — you can see it all in your own account, and flag anything that looks wrong. Nothing stays hidden.",
        },
        {
          title: "Verified businesses",
          description:
            "Every business becomes active only after admin approval, so you buy from verified businesses, not unknown sellers.",
        },
        {
          title: "Proof of every payment",
          description:
            "Pay by bKash/Nagad and share the TrxID — your balance drops only after the business verifies it, and every payment stays on record for you to check later.",
        },
        {
          title: "A place to complain",
          description:
            "You get a notification at every step of your order, and if something goes wrong you can raise a complaint for the admin to act on.",
        },
      ],
    },
    sellerGroup: {
      title: "Trust for sellers",
      items: [
        {
          title: "Records cannot be erased",
          description:
            "Every ledger entry stays — mistakes are corrected with a reversing entry, never deleted, and who did what, when, is recorded. Far less room for disputes.",
        },
        {
          title: "Your data stays yours",
          description:
            "Your sales, stock, credit and creditor accounts are visible only to you. Customers see only their own account, and no other business can see yours.",
        },
        {
          title: "You control employee access",
          description:
            "You tick exactly which work each employee can do. Profit figures and creditor details stay hidden from staff.",
        },
        {
          title: "Offline entries are never lost",
          description:
            "Record sales, expenses and credit even without internet — everything syncs by itself when the connection returns, with reminders before creditor settlement dates.",
        },
      ],
    },
    closing:
      "Transparent accounts, verified businesses and each side's data kept private — that is the foundation BechaKena is built on.",
  },
  testimonials: {
    heading: {
      title: "In the words of our users",
      description: "The real experience of buyers and sellers is our best introduction.",
    },
    exampleNote:
      "Example testimonials are shown for now — real reviews from buyers and sellers will appear here once added from admin.",
    exampleLabel: "Example testimonial",
    previousLabel: "Previous testimonial",
    nextLabel: "Next testimonial",
    items: [
      {
        quote:
          "A real customer's testimonial will appear here — about being able to see their own credit account themselves.",
        roleLabel: "Customer",
        isExample: true,
      },
      {
        quote:
          "A real business owner's testimonial will appear here — about keeping daily sales and accounts in one place.",
        roleLabel: "Business owner",
        isExample: true,
      },
      {
        quote:
          "Another real customer's testimonial will appear here — about ordering from a nearby business from home.",
        roleLabel: "Customer",
        isExample: true,
      },
      {
        quote:
          "Another real business owner's testimonial will appear here — about keeping employee work and stock accounts organised.",
        roleLabel: "Business owner",
        isExample: true,
      },
    ],
  },
  market: {
    heading: {
      title: "Every business in your area, one market",
      description:
        "From neighbourhood grocery businesses to big clothing markets — buyers find businesses they love, businesses find new buyers.",
    },
    placeholderTitle: "Businesses will line up here soon",
    placeholderDescription:
      "Real businesses and products will appear here once the market launches. Buyers, keep an eye out; business owners, register now and claim your spot.",
    cta: { label: "Join today", href: routes.auth.login },
    ctaLoggedIn: { label: "Dashboard", href: routes.dashboard },
  },
  about: {
    heading: {
      title: "From neighbourhood businesses to big markets",
      description:
        "BechaKena is being built around everyday buying and selling in Bangladesh — so buyers can shop with confidence, and even a small business can sell online and keep accounts without worry.",
    },
    points: [
      {
        title: "For buyers",
        description:
          "Shopping from nearby businesses, order updates, bKash/Nagad payments and your own credit ledger — all in one place.",
        href: routes.auth.login,
        linkLabel: "Start as a buyer",
        hrefLoggedIn: routes.dashboard,
        linkLabelLoggedIn: "Dashboard",
      },
      {
        title: "For business owners",
        description:
          "Online sales, stock, credit, creditors and staff — the whole business in one dashboard, no fear of a lost ledger.",
        href: routes.auth.login,
        linkLabel: "Start as a business owner",
        hrefLoggedIn: routes.dashboard,
        linkLabelLoggedIn: "Dashboard",
      },
      {
        title: "For staff",
        description:
          "Sales, order and stock work within the owner's permissions — from your own account, with your own records.",
        href: routes.auth.login,
        linkLabel: "Log in",
        hrefLoggedIn: routes.dashboard,
        linkLabelLoggedIn: "Dashboard",
      },
    ],
  },
  pricing: {
    heading: {
      title: "Packages that fit small businesses too",
      description:
        "From a small neighbourhood business to a big market — packages shaped to your needs, with no hidden costs.",
    },
    placeholderTitle: "Package details coming soon",
    placeholderDescription:
      "Packages and prices will be shared here clearly once final. Register in the meantime and be the first to hear at launch.",
    cta: { label: "Register", href: routes.auth.login },
    ctaLoggedIn: { label: "Dashboard", href: routes.dashboard },
  },
  contact: {
    heading: {
      title: "Talk to us, we are listening",
      description:
        "A buyer's question or advice on starting your business — our team is here for both sides.",
    },
    placeholderTitle: "Contact details will be added soon",
    placeholderDescription:
      "Phone, email and address will be published here. Register now and the launch news will reach you first.",
    cta: { label: "Register", href: routes.auth.login },
    ctaLoggedIn: { label: "Dashboard", href: routes.dashboard },
  },
  footer: {
    description:
      "Easy shopping for buyers and tidy accounts for businesses — from neighbourhood businesses to big markets, one address for all.",
    quickLinksTitle: "Quick links",
    dashboardTitle: "Dashboards",
    dashboardLinks: [{ label: "Dashboard", href: routes.dashboard }],
    note: "BechaKena — one home for buyers and businesses.",
  },
};

export const landingContentByLanguage: Record<Language, LandingContent> = {
  bn: bnContent,
  en: enContent,
};
