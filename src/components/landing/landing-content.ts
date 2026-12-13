import { routes } from "@/lib/constants/routes";
import type { Language } from "@/types/i18n";

/**
 * Landing page content — STATIC for now (user decision, 2026-12-13):
 * the landing UI will change later, and every text/image here will become
 * admin-manageable (CMS) after that. All landing copy lives in this ONE
 * file, in Bangla and English, so the later dynamic wiring only replaces
 * this data source — the section components stay as they are.
 *
 * Hero images (right-side image + section background image) also live
 * here: admin CMS will replace these paths later without touching the
 * hero component. Current files are designed brand placeholders in
 * public/images/ — no stock photos, no invented business data.
 *
 * No invented business data: no fake businesses, counts, prices, testimonials
 * or contact details. Market/pricing/contact use honest placeholder copy
 * until real data exists.
 */

export type LandingFeatureIcon =
  "cart" | "box" | "book" | "calendar" | "chart" | "wallet" | "tag" | "users";

interface SectionHeadingCopy {
  eyebrow: string;
  title: string;
  description: string;
}

interface PlaceholderCopy {
  heading: SectionHeadingCopy;
  placeholderTitle: string;
  placeholderDescription: string;
  cta: { label: string; href: string };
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
    /** Right-side hero image (admin-changeable later via CMS). */
    image: string;
    imageAlt: string;
    /** Hero section background image (admin-changeable later via CMS). */
    backgroundImage: string;
  };
  slider: {
    heading: SectionHeadingCopy;
    slides: Array<{
      title: string;
      description: string;
      points: string[];
      gradient: string;
    }>;
  };
  features: {
    heading: SectionHeadingCopy;
    items: Array<{ icon: LandingFeatureIcon; title: string; description: string }>;
  };
  market: PlaceholderCopy;
  about: {
    heading: SectionHeadingCopy;
    points: Array<{
      title: string;
      description: string;
      href: string;
      linkLabel: string;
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
 * menu item). Hrefs are root-anchored (/#market) so the same shared
 * navbar works from the dashboard too, not only on the landing page.
 */
export const landingNavLinksByLanguage: Record<Language, Array<{ label: string; href: string }>> = {
  bn: [
    { label: "হোম", href: routes.home },
    { label: "শপ", href: "/#market" },
    { label: "আমাদের সম্পর্কে", href: "/#about" },
    { label: "প্যাকেজ", href: "/#pricing" },
    { label: "যোগাযোগ", href: "/#contact" },
  ],
  en: [
    { label: "Home", href: routes.home },
    { label: "Shop", href: "/#market" },
    { label: "About", href: "/#about" },
    { label: "Packages", href: "/#pricing" },
    { label: "Contact", href: "/#contact" },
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
      { text: "ঘরে বসে কেনাকাটা, ", color: "#047857" },
      { text: "ব্যবসার বিক্রি আর হিসাব এক জায়গায়", color: "#d97706" },
    ],
    subtitle:
      "ক্রেতা পাবেন কাছের ব্যবসা আর নিজের বাকির পরিষ্কার হিসাব; ব্যবসায়ী পাবেন অনলাইন বিক্রি, স্টক আর প্রতিদিনের হিসাব — খাতার ঝামেলা ছাড়াই।",
    cta: { label: "আজই যোগ দিন", href: routes.auth.login },
    ctaLoggedIn: { label: "ড্যাশবোর্ড", href: routes.dashboard },
    image: "/images/hero-business.svg",
    imageAlt: "বেচাকেনায় ক্রেতা ও ব্যবসায়ীর কেনাবেচার ছবি",
    backgroundImage: "/images/hero-background.svg",
  },
  slider: {
    heading: {
      eyebrow: "কেন বেচাকেনা",
      title: "ক্রেতার সুবিধা, ব্যবসায়ীর নিশ্চিন্তি",
      description:
        "একই প্ল্যাটফর্মে দুই পক্ষেরই লাভ — ক্রেতা সহজে কিনবেন, ব্যবসায়ী সহজে বিক্রি আর হিসাব সামলাবেন।",
    },
    slides: [
      {
        title: "ক্রেতার জন্য: কাছের ব্যবসা, ঘরে বসেই",
        description:
          "পাড়ার পরিচিত ব্যবসা থেকে মার্কেটের পছন্দের পণ্য — ঘরে বসে অর্ডার করুন, বিকাশ বা নগদে পেমেন্ট করুন, আর নিজের বাকির হিসাব নিজেই দেখুন।",
        points: ["কাছের ব্যবসা ও মার্কেট", "ঘরে বসে অর্ডার", "নিজের বাকির হিসাব নিজেই"],
        gradient: "from-emerald-700 via-emerald-600 to-teal-500",
      },
      {
        title: "ব্যবসায়ীর জন্য: বিক্রি বাড়ুক, হিসাব থাকুক গোছানো",
        description:
          "পণ্য তুলুন সাইজ-রঙের ভ্যারিয়েন্টসহ, খুচরা ও পাইকারি দুই দামেই বিক্রি করুন। স্টক, বাকি আর পাওনাদারের হিসাব থাকবে সবসময় হাতের কাছে।",
        points: ["সাইজ / রঙ ভ্যারিয়েন্ট", "পাইকারি ও খুচরা দাম", "স্টক ও বাকির হিসাব"],
        gradient: "from-teal-700 via-emerald-600 to-lime-500",
      },
      {
        title: "দুজনের আস্থা: পরিষ্কার হিসাব, নেট ছাড়াও চলবে",
        description:
          "বাকির হিসাব দুই পক্ষের কাছেই স্বচ্ছ, ভুল থাকলে ক্রেতা জানাতে পারবেন। আর ইন্টারনেট না থাকলেও বিক্রির এন্ট্রি চলবে — নেট ফিরলেই নিজে নিজে সিঙ্ক।",
        points: ["স্বচ্ছ বাকির খাতা", "বিকাশ / নগদ পেমেন্ট", "অফলাইন এন্ট্রি ও অটো সিঙ্ক"],
        gradient: "from-amber-600 via-orange-500 to-emerald-600",
      },
    ],
  },
  features: {
    heading: {
      eyebrow: "সুবিধা",
      title: "কেনাকাটা থেকে হিসাব — সব এক জায়গায়",
      description:
        "ক্রেতার জন্য সহজ কেনাকাটা, ব্যবসায়ীর জন্য পুরো ব্যবসার নিয়ন্ত্রণ — আলাদা খাতা আর অ্যাপের ঝামেলা শেষ।",
    },
    items: [
      {
        icon: "cart",
        title: "ঘরে বসে অর্ডার",
        description:
          "ক্রেতা পছন্দের ব্যবসা থেকে অর্ডার করবেন, ব্যবসায়ী সঙ্গে সঙ্গে খবর পেয়ে অর্ডার সামলাবেন।",
      },
      {
        icon: "book",
        title: "নিজের বাকির হিসাব নিজেই",
        description: "কোন ব্যবসায় কত বাকি, কত শোধ — ক্রেতা নিজেই দেখবেন, ব্যবসায়ীর খাতাও থাকবে নির্ভুল।",
      },
      {
        icon: "box",
        title: "স্টক কখনো হঠাৎ শেষ নয়",
        description: "কোন পণ্য কত আছে, কোনটা শেষের পথে — ব্যবসায়ী আগেই জেনে ব্যবস্থা নিতে পারবেন।",
      },
      {
        icon: "wallet",
        title: "বিকাশ / নগদে সহজ পেমেন্ট",
        description:
          "ক্রেতা পরিচিত মাধ্যমেই পেমেন্ট করবেন, ব্যবসায়ী সহজে যাচাই করে বাকি মেলাতে পারবেন।",
      },
      {
        icon: "tag",
        title: "খুচরা ও পাইকারি — দুই দামই",
        description: "সাইজ-রঙ অনুযায়ী পণ্য, আর সাধারণ ক্রেতা ও পাইকারি ক্রেতার জন্য আলাদা দাম।",
      },
      {
        icon: "calendar",
        title: "পাওনাদারের তারিখ মনে থাকবে",
        description: "কাকে কবে টাকা দিতে হবে — তারিখের আগেই ব্যবসায়ীকে মনে করিয়ে দেওয়া হবে।",
      },
      {
        icon: "chart",
        title: "প্রতিদিনের বিক্রি ও খরচ",
        description: "আজ কত বিক্রি, কত খরচ, কত লাভ — ব্যবসায়ী এক নজরেই বুঝে যাবেন ব্যবসার অবস্থা।",
      },
      {
        icon: "users",
        title: "কর্মচারী কাজ করবেন, মালিক দেখবেন সব",
        description: "প্রতিটি কর্মচারী শুধু নিজের অনুমতির কাজই করবেন; মালিকের চোখে থাকবে পুরো ব্যবসা।",
      },
    ],
  },
  market: {
    heading: {
      eyebrow: "মার্কেট",
      title: "আপনার এলাকার সব ব্যবসা, এক মার্কেটে",
      description:
        "পাড়ার মুদি ব্যবসা থেকে পোশাকের বড় মার্কেট — ক্রেতা খুঁজে পাবেন পছন্দের ব্যবসা, ব্যবসায়ী পাবেন নতুন ক্রেতা।",
    },
    placeholderTitle: "ব্যবসাগুলো শীঘ্রই এখানে সাজিয়ে উঠবে",
    placeholderDescription:
      "মার্কেট চালু হলেই এখানে আসল ব্যবসা ও পণ্য দেখা যাবে। ক্রেতা হিসেবে চোখ রাখুন, আর ব্যবসায়ী হলে এখনই রেজিস্টার করে নিজের জায়গা করে নিন।",
    cta: { label: "আজই যোগ দিন", href: routes.auth.register },
  },
  about: {
    heading: {
      eyebrow: "আমাদের সম্পর্কে",
      title: "পাড়ার ব্যবসা থেকে বড় মার্কেট — সবার জন্য",
      description:
        "বেচাকেনা তৈরি হচ্ছে বাংলাদেশের প্রতিদিনের কেনাবেচার কথা ভেবে — যাতে ক্রেতা আস্থা নিয়ে কিনতে পারেন, আর ছোট ব্যবসাও অনলাইনে বিক্রি করে হিসাব রাখতে পারে নিশ্চিন্তে।",
    },
    points: [
      {
        title: "ক্রেতার জন্য",
        description:
          "কাছের ব্যবসা থেকে কেনাকাটা, অর্ডারের খবর, বিকাশ/নগদ পেমেন্ট আর নিজের বাকির হিসাব — সব এক জায়গায়।",
        href: routes.auth.register,
        linkLabel: "ক্রেতা হিসেবে শুরু করুন",
      },
      {
        title: "ব্যবসায়ীর জন্য",
        description:
          "অনলাইন বিক্রি, স্টক, বাকি, পাওনাদার আর কর্মচারী — পুরো ব্যবসা এক ড্যাশবোর্ডে, খাতা হারানোর ভয় ছাড়াই।",
        href: routes.auth.register,
        linkLabel: "ব্যবসায়ী হিসেবে শুরু করুন",
      },
      {
        title: "কর্মচারীর জন্য",
        description:
          "মালিকের দেওয়া পারমিশন অনুযায়ী বিক্রি, অর্ডার আর স্টকের কাজ — নিজের অ্যাকাউন্ট থেকে, নিজের হিসাবসহ।",
        href: routes.auth.login,
        linkLabel: "লগইন করুন",
      },
    ],
  },
  pricing: {
    heading: {
      eyebrow: "প্যাকেজ",
      title: "ছোট ব্যবসার জন্যও মানানসই প্যাকেজ",
      description:
        "পাড়ার ছোট ব্যবসা থেকে বড় মার্কেট — যার যেমন দরকার, তেমন প্যাকেজই আসছে, লুকানো খরচ ছাড়া।",
    },
    placeholderTitle: "প্যাকেজের বিস্তারিত শীঘ্রই জানানো হবে",
    placeholderDescription:
      "প্যাকেজ ও মূল্য চূড়ান্ত হলেই এখানে পরিষ্কার করে জানানো হবে। ততদিন রেজিস্টার করে রাখুন — চালু হলেই সবার আগে খবর পাবেন।",
    cta: { label: "রেজিস্টার করুন", href: routes.auth.register },
  },
  contact: {
    heading: {
      eyebrow: "যোগাযোগ",
      title: "কথা বলুন, আমরা শুনছি",
      description: "ক্রেতা হিসেবে প্রশ্ন হোক বা ব্যবসা শুরু করার পরামর্শ — আমাদের টিম দুই পক্ষের পাশেই আছে।",
    },
    placeholderTitle: "যোগাযোগের তথ্য শীঘ্রই যুক্ত হবে",
    placeholderDescription:
      "ফোন, ইমেইল ও ঠিকানা এখানে প্রকাশ করা হবে। আপাতত রেজিস্টার করে রাখলে চালুর খবর সবার আগে আপনার কাছেই পৌঁছাবে।",
    cta: { label: "রেজিস্টার করুন", href: routes.auth.register },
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
      { text: "Shop from home, ", color: "#047857" },
      { text: "sell and keep accounts in one place", color: "#d97706" },
    ],
    subtitle:
      "Buyers get nearby businesses and a clear view of their credit; business owners get online sales, stock and daily accounts — without the ledger hassle.",
    cta: { label: "Join today", href: routes.auth.login },
    ctaLoggedIn: { label: "Dashboard", href: routes.dashboard },
    image: "/images/hero-business.svg",
    imageAlt: "Buyers and businesses trading on BechaKena",
    backgroundImage: "/images/hero-background.svg",
  },
  slider: {
    heading: {
      eyebrow: "Why BechaKena",
      title: "Easy for buyers, reassuring for businesses",
      description:
        "Both sides win on one platform — buyers shop with ease, business owners sell and keep accounts with ease.",
    },
    slides: [
      {
        title: "For buyers: nearby businesses, from home",
        description:
          "From your familiar neighbourhood business to favourite market finds — order from home, pay by bKash or Nagad, and see your own credit ledger yourself.",
        points: [
          "Nearby businesses and markets",
          "Order from home",
          "Your own credit, in your view",
        ],
        gradient: "from-emerald-700 via-emerald-600 to-teal-500",
      },
      {
        title: "For businesses: more sales, tidy accounts",
        description:
          "List products with size and colour variants and sell at both retail and wholesale prices. Stock, credit and creditor accounts stay within reach.",
        points: [
          "Size / colour variants",
          "Wholesale and retail prices",
          "Stock and credit tracking",
        ],
        gradient: "from-teal-700 via-emerald-600 to-lime-500",
      },
      {
        title: "Trust for both: clear accounts, even offline",
        description:
          "Credit accounts stay transparent to both sides, and buyers can flag mistakes. No internet? Sales entry still works and syncs when you are back online.",
        points: ["Transparent credit ledger", "bKash / Nagad payments", "Offline entry, auto sync"],
        gradient: "from-amber-600 via-orange-500 to-emerald-600",
      },
    ],
  },
  features: {
    heading: {
      eyebrow: "Features",
      title: "From shopping to accounts — all in one place",
      description:
        "Easy shopping for buyers, full control for business owners — no more separate ledgers and apps.",
    },
    items: [
      {
        icon: "cart",
        title: "Order from home",
        description:
          "Buyers order from their favourite business; owners get notified at once and manage the order.",
      },
      {
        icon: "book",
        title: "Your credit, in your own view",
        description:
          "How much credit where, and how much repaid — buyers see it themselves, and the ledger stays accurate.",
      },
      {
        icon: "box",
        title: "Stock never runs out by surprise",
        description:
          "What is left and what is running low — owners know early and can act in time.",
      },
      {
        icon: "wallet",
        title: "Easy bKash / Nagad payments",
        description:
          "Buyers pay the familiar way; owners verify easily and settle credit without confusion.",
      },
      {
        icon: "tag",
        title: "Retail and wholesale prices",
        description:
          "Products by size and colour, with separate prices for regular and wholesale buyers.",
      },
      {
        icon: "calendar",
        title: "Creditor dates, remembered for you",
        description: "Who needs paying and by when — owners get reminded before the date arrives.",
      },
      {
        icon: "chart",
        title: "Daily sales and expenses",
        description:
          "Today's sales, expenses and profit at a glance, so owners always know where the business stands.",
      },
      {
        icon: "users",
        title: "Staff work, owner sees everything",
        description:
          "Each staff member does only their permitted work, while the owner keeps an eye on the whole business.",
      },
    ],
  },
  market: {
    heading: {
      eyebrow: "Market",
      title: "Every business in your area, one market",
      description:
        "From neighbourhood grocery businesses to big clothing markets — buyers find businesses they love, businesses find new buyers.",
    },
    placeholderTitle: "Businesses will line up here soon",
    placeholderDescription:
      "Real businesses and products will appear here once the market launches. Buyers, keep an eye out; business owners, register now and claim your spot.",
    cta: { label: "Join today", href: routes.auth.register },
  },
  about: {
    heading: {
      eyebrow: "About us",
      title: "From neighbourhood businesses to big markets",
      description:
        "BechaKena is being built around everyday buying and selling in Bangladesh — so buyers can shop with confidence, and even a small business can sell online and keep accounts without worry.",
    },
    points: [
      {
        title: "For buyers",
        description:
          "Shopping from nearby businesses, order updates, bKash/Nagad payments and your own credit ledger — all in one place.",
        href: routes.auth.register,
        linkLabel: "Start as a buyer",
      },
      {
        title: "For business owners",
        description:
          "Online sales, stock, credit, creditors and staff — the whole business in one dashboard, no fear of a lost ledger.",
        href: routes.auth.register,
        linkLabel: "Start as a business owner",
      },
      {
        title: "For staff",
        description:
          "Sales, order and stock work within the owner's permissions — from your own account, with your own records.",
        href: routes.auth.login,
        linkLabel: "Log in",
      },
    ],
  },
  pricing: {
    heading: {
      eyebrow: "Packages",
      title: "Packages that fit small businesses too",
      description:
        "From a small neighbourhood business to a big market — packages shaped to your needs, with no hidden costs.",
    },
    placeholderTitle: "Package details coming soon",
    placeholderDescription:
      "Packages and prices will be shared here clearly once final. Register in the meantime and be the first to hear at launch.",
    cta: { label: "Register", href: routes.auth.register },
  },
  contact: {
    heading: {
      eyebrow: "Contact",
      title: "Talk to us, we are listening",
      description:
        "A buyer's question or advice on starting your business — our team is here for both sides.",
    },
    placeholderTitle: "Contact details will be added soon",
    placeholderDescription:
      "Phone, email and address will be published here. Register now and the launch news will reach you first.",
    cta: { label: "Register", href: routes.auth.register },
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
