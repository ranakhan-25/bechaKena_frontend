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
  | "cart"
  | "box"
  | "book"
  | "calendar"
  | "chart"
  | "wallet"
  | "tag"
  | "users";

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
    cta: { label: string; href: string };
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

export const landingNavLinksByLanguage: Record<
  Language,
  Array<{ label: string; href: string }>
> = {
  bn: [
    { label: "সুবিধা", href: "#features" },
    { label: "মার্কেট", href: "#market" },
    { label: "আমাদের সম্পর্কে", href: "#about" },
    { label: "প্যাকেজ", href: "#pricing" },
    { label: "যোগাযোগ", href: "#contact" },
  ],
  en: [
    { label: "Features", href: "#features" },
    { label: "Market", href: "#market" },
    { label: "About", href: "#about" },
    { label: "Packages", href: "#pricing" },
    { label: "Contact", href: "#contact" },
  ],
};

const bnContent: LandingContent = {
  brand: "বেচাকেনা",
  brandTagline: "ব্যবসা ও হিসাব, একসাথে",
  auth: {
    login: { label: "লগইন", href: routes.auth.login },
    register: { label: "রেজিস্টার", href: routes.auth.register },
  },
  hero: {
    titleParts: [
      { text: "অনলাইনে বেচাকেনা, ", color: "#047857" },
      { text: "ব্যবসার হিসাব এক জায়গায়", color: "#d97706" },
    ],
    subtitle:
      "পাড়ার ব্যবসা থেকে বড় মার্কেট — বিক্রি, স্টক আর বাকির খাতা এখন একই প্ল্যাটফর্মে।",
    cta: { label: "ব্যবসা শুরু করুন", href: routes.auth.register },
    image: "/images/hero-business.svg",
    imageAlt: "বেচাকেনা অনলাইন ব্যবসার ছবি",
    backgroundImage: "/images/hero-background.svg",
  },
  slider: {
    heading: {
      eyebrow: "কেন বেচাকেনা",
      title: "ব্যবসার প্রতিদিনের কাজ, সহজ করে",
      description: "বিক্রি থেকে হিসাব পর্যন্ত — প্রতিটি ধাপ সাজানো ব্যবসায়ীর সুবিধা ভেবে।",
    },
    slides: [
      {
        title: "নিজের অনলাইন ব্যবসা",
        description:
          "পণ্য সাইজ ও রঙের ভ্যারিয়েন্টসহ তুলুন, খুচরা ও পাইকারি — দুই দামই রাখুন। ক্রেতা অর্ডার করলেই সঙ্গে সঙ্গে জানতে পারবেন।",
        points: ["সাইজ / রঙ ভ্যারিয়েন্ট", "পাইকারি ও খুচরা দাম", "অর্ডারের লাইভ আপডেট"],
        gradient: "from-emerald-700 via-emerald-600 to-teal-500",
      },
      {
        title: "বাকির খাতা, ঝামেলা ছাড়া",
        description:
          "কে কত বাকি নিলেন, কে কত শোধ করলেন — সব হিসাব পরিষ্কার। ক্রেতা নিজের হিসাব নিজেই দেখতে পারবেন, ভুল থাকলে জানাতেও পারবেন।",
        points: ["ক্রেতার নিজের হিসাব", "পাওনাদারের তারিখ মনে করিয়ে দেওয়া", "দৈনিক বিক্রি ও খরচ"],
        gradient: "from-teal-700 via-emerald-600 to-lime-500",
      },
      {
        title: "নেট না থাকলেও ব্যবসা চলবে",
        description:
          "ইন্টারনেট ছাড়াই বিক্রি ও হিসাবের এন্ট্রি দিন — নেট ফিরলেই সব নিজে নিজে সিঙ্ক হয়ে যাবে। কর্মচারীরা নিজের পারমিশন অনুযায়ী কাজ করবেন।",
        points: ["অফলাইন এন্ট্রি ও অটো সিঙ্ক", "কর্মচারী পারমিশন", "বিকাশ / নগদ পেমেন্ট"],
        gradient: "from-amber-600 via-orange-500 to-emerald-600",
      },
    ],
  },
  features: {
    heading: {
      eyebrow: "সুবিধা",
      title: "এক প্ল্যাটফর্মে ব্যবসার সব কাজ",
      description: "আলাদা আলাদা খাতা আর অ্যাপ নয় — বিক্রি, স্টক আর হিসাব একসাথে মিলিয়ে রাখা।",
    },
    items: [
      {
        icon: "cart",
        title: "অনলাইন বিক্রি ও অর্ডার",
        description: "ক্রেতা অনলাইনে অর্ডার করবেন, ব্যবসায়ী অর্ডার নিশ্চিত করে ডেলিভারি পর্যন্ত সামলাবেন।",
      },
      {
        icon: "box",
        title: "স্টক ও স্টক-আউট",
        description: "কোন পণ্য কত আছে, কোনটা শেষের পথে — স্টক-আউট তালিকা দেখে আগেই ব্যবস্থা নিন।",
      },
      {
        icon: "book",
        title: "বাকির খাতা",
        description: "ক্রেতার বাকি ও শোধের হিসাব স্বচ্ছভাবে; ক্রেতা নিজের হিসাব নিজেই দেখতে পারবেন।",
      },
      {
        icon: "calendar",
        title: "পাওনাদারের হিসাব",
        description: "কাকে কবে টাকা দিতে হবে, তারিখের আগেই মনে করিয়ে দেওয়া হবে।",
      },
      {
        icon: "chart",
        title: "দৈনিক বিক্রি ও খরচ",
        description: "প্রতিদিনের বিক্রি, খরচ আর লাভের হিসাব এক নজরে।",
      },
      {
        icon: "wallet",
        title: "বিকাশ / নগদ পেমেন্ট",
        description: "ক্রেতা বিকাশ বা নগদে পেমেন্ট করবেন, ব্যবসায়ী সহজে যাচাই করতে পারবেন।",
      },
      {
        icon: "tag",
        title: "ভ্যারিয়েন্ট ও পাইকারি দাম",
        description: "সাইজ-রঙ অনুযায়ী পণ্য, আর খুচরা ও পাইকারি ক্রেতার জন্য আলাদা দাম।",
      },
      {
        icon: "users",
        title: "কর্মচারী ও পারমিশন",
        description: "প্রতিটি কর্মচারী শুধু নিজের অনুমতির কাজই করতে পারবেন; মালিক সব দেখতে পারবেন।",
      },
    ],
  },
  market: {
    heading: {
      eyebrow: "মার্কেট",
      title: "সব ব্যবসা এক মার্কেটে",
      description: "পাড়ার মুদি ব্যবসা থেকে পোশাকের মার্কেট — এলাকা অনুযায়ী ব্যবসা খুঁজে কেনাকাটা করুন।",
    },
    placeholderTitle: "ব্যবসাগুলো শীঘ্রই এখানে দেখা যাবে",
    placeholderDescription:
      "মার্কেট চালু হলেই এখানে আসল ব্যবসা ও পণ্য দেখা যাবে। আপনি ব্যবসায়ী হলে এখনই রেজিস্টার করে নিজের ব্যবসা শুরু করুন।",
    cta: { label: "ব্যবসা শুরু করুন", href: routes.auth.register },
  },
  about: {
    heading: {
      eyebrow: "আমাদের সম্পর্কে",
      title: "বাংলাদেশের ব্যবসায়ীর জন্য তৈরি",
      description:
        "বেচাকেনা তৈরি হচ্ছে পাড়ার ব্যবসা থেকে বড় শপিং মার্কেট পর্যন্ত সবার কথা ভেবে — যাতে ছোট ব্যবসাও অনলাইনে বিক্রি করতে পারে, আর হিসাবের খাতা হারিয়ে যাওয়ার ভয় না থাকে।",
    },
    points: [
      {
        title: "ক্রেতার জন্য",
        description: "কাছের ব্যবসা থেকে কেনাকাটা, অর্ডারের খবর আর নিজের বাকির হিসাব — সব এক জায়গায়।",
        href: routes.customer.home,
        linkLabel: "ক্রেতা হিসেবে শুরু করুন",
      },
      {
        title: "ব্যবসায়ীর জন্য",
        description: "পণ্য, স্টক, বিক্রি, বাকি আর পাওনাদার — ব্যবসার পুরো ব্যবস্থাপনা এক ড্যাশবোর্ডে।",
        href: routes.shopkeeper.home,
        linkLabel: "ব্যবসায়ী হিসেবে শুরু করুন",
      },
      {
        title: "কর্মচারীর জন্য",
        description: "মালিকের দেওয়া পারমিশন অনুযায়ী বিক্রি, অর্ডার আর স্টকের কাজ নিজের অ্যাকাউন্ট থেকে।",
        href: routes.auth.login,
        linkLabel: "লগইন করুন",
      },
    ],
  },
  pricing: {
    heading: {
      eyebrow: "প্যাকেজ",
      title: "সহজ ও স্বচ্ছ প্যাকেজ",
      description: "ছোট ব্যবসা থেকে বড় মার্কেট — সবার জন্য মানানসই প্যাকেজ আসছে।",
    },
    placeholderTitle: "প্যাকেজের তথ্য শীঘ্রই প্রকাশ করা হবে",
    placeholderDescription:
      "প্যাকেজ ও মূল্য চূড়ান্ত হলেই এখানে বিস্তারিত জানানো হবে। ততদিন রেজিস্টার করে রাখুন, চালু হলেই খবর পাবেন।",
    cta: { label: "রেজিস্টার করুন", href: routes.auth.register },
  },
  contact: {
    heading: {
      eyebrow: "যোগাযোগ",
      title: "আমাদের সঙ্গে যোগাযোগ করুন",
      description: "ব্যবসা শুরু করা, প্যাকেজ বা যেকোনো প্রশ্নে আমাদের টিম পাশে আছে।",
    },
    placeholderTitle: "যোগাযোগের তথ্য শীঘ্রই যুক্ত হবে",
    placeholderDescription:
      "ফোন, ইমেইল ও ঠিকানা এখানে প্রকাশ করা হবে। আপাতত রেজিস্টার করে রাখলে চালুর খবর সবার আগে পাবেন।",
    cta: { label: "রেজিস্টার করুন", href: routes.auth.register },
  },
  footer: {
    description:
      "পাড়ার ব্যবসা থেকে বড় মার্কেট — অনলাইনে কেনাবেচা আর ব্যবসার পুরো হিসাব এক জায়গায়।",
    quickLinksTitle: "দ্রুত লিংক",
    dashboardTitle: "ড্যাশবোর্ড",
    dashboardLinks: [
      { label: "ক্রেতা", href: routes.customer.home },
      { label: "ব্যবসায়ী", href: routes.shopkeeper.home },
      { label: "অ্যাডমিন", href: routes.admin.home },
    ],
    note: "বেচাকেনা — ব্যবসা ও হিসাব, একসাথে।",
  },
};

const enContent: LandingContent = {
  brand: "BechaKena",
  brandTagline: "Business and accounts, together",
  auth: {
    login: { label: "Login", href: routes.auth.login },
    register: { label: "Register", href: routes.auth.register },
  },
  hero: {
    titleParts: [
      { text: "Sell online, ", color: "#047857" },
      { text: "keep your business accounts in one place", color: "#d97706" },
    ],
    subtitle:
      "From neighbourhood stores to big markets — sales, stock and the credit ledger on one platform.",
    cta: { label: "Start your business", href: routes.auth.register },
    image: "/images/hero-business.svg",
    imageAlt: "BechaKena online business illustration",
    backgroundImage: "/images/hero-background.svg",
  },
  slider: {
    heading: {
      eyebrow: "Why BechaKena",
      title: "Everyday business work, made simple",
      description: "From selling to accounting — every step is designed around the business owner.",
    },
    slides: [
      {
        title: "Your own online business",
        description:
          "List products with size and colour variants, and keep both retail and wholesale prices. Get notified the moment a customer orders.",
        points: ["Size / colour variants", "Wholesale and retail prices", "Live order updates"],
        gradient: "from-emerald-700 via-emerald-600 to-teal-500",
      },
      {
        title: "Credit ledger, without the hassle",
        description:
          "Who took how much credit and who paid it back — every account stays clear. Customers can see their own ledger and flag mistakes.",
        points: ["Customer's own ledger", "Creditor due-date reminders", "Daily sales and expenses"],
        gradient: "from-teal-700 via-emerald-600 to-lime-500",
      },
      {
        title: "The business runs even without internet",
        description:
          "Enter sales and accounts offline — everything syncs automatically when the connection returns. Staff work within their own permissions.",
        points: ["Offline entry and auto sync", "Staff permissions", "bKash / Nagad payments"],
        gradient: "from-amber-600 via-orange-500 to-emerald-600",
      },
    ],
  },
  features: {
    heading: {
      eyebrow: "Features",
      title: "All your business work on one platform",
      description: "No separate ledgers and apps — sales, stock and accounts kept together.",
    },
    items: [
      {
        icon: "cart",
        title: "Online sales and orders",
        description: "Customers order online; business owners confirm orders and manage them through delivery.",
      },
      {
        icon: "box",
        title: "Stock and stock-outs",
        description: "See how much of each product is left and what is running out, so you can act early.",
      },
      {
        icon: "book",
        title: "Credit ledger",
        description: "Customer credit and repayments, kept transparent; customers can view their own ledger.",
      },
      {
        icon: "calendar",
        title: "Creditor accounts",
        description: "Get reminded before the date you need to pay each creditor.",
      },
      {
        icon: "chart",
        title: "Daily sales and expenses",
        description: "Each day's sales, expenses and profit at a glance.",
      },
      {
        icon: "wallet",
        title: "bKash / Nagad payments",
        description: "Customers pay by bKash or Nagad, and business owners can verify easily.",
      },
      {
        icon: "tag",
        title: "Variants and wholesale prices",
        description: "Products by size and colour, with separate prices for retail and wholesale buyers.",
      },
      {
        icon: "users",
        title: "Staff and permissions",
        description: "Each staff member can only do the work they are permitted; the owner sees everything.",
      },
    ],
  },
  market: {
    heading: {
      eyebrow: "Market",
      title: "All businesses in one market",
      description: "From neighbourhood grocery stores to clothing markets — find businesses by area and start businessping.",
    },
    placeholderTitle: "Businesses will appear here soon",
    placeholderDescription:
      "Real businesses and products will appear here once the market launches. If you are a business owner, register now and open your business.",
    cta: { label: "Start your business", href: routes.auth.register },
  },
  about: {
    heading: {
      eyebrow: "About us",
      title: "Built for business owners in Bangladesh",
      description:
        "BechaKena is being built for everyone from neighbourhood stores to large businessping markets — so even a small business can sell online, without fear of losing the accounts ledger.",
    },
    points: [
      {
        title: "For customers",
        description: "Businessping from nearby stores, order updates and your own credit ledger — all in one place.",
        href: routes.customer.home,
        linkLabel: "Start as a customer",
      },
      {
        title: "For business owners",
        description: "Products, stock, sales, credit and creditors — complete business management in one dashboard.",
        href: routes.shopkeeper.home,
        linkLabel: "Start as a business owner",
      },
      {
        title: "For staff",
        description: "Sales, order and stock work from your own account, within the owner's permissions.",
        href: routes.auth.login,
        linkLabel: "Log in",
      },
    ],
  },
  pricing: {
    heading: {
      eyebrow: "Packages",
      title: "Simple, transparent packages",
      description: "From small businesss to big markets — fitting packages are on the way.",
    },
    placeholderTitle: "Package details will be published soon",
    placeholderDescription:
      "Details will be shared here once packages and prices are final. Register in the meantime and be the first to hear at launch.",
    cta: { label: "Register", href: routes.auth.register },
  },
  contact: {
    heading: {
      eyebrow: "Contact",
      title: "Get in touch with us",
      description: "Our team is here for business setup, packages, or any question.",
    },
    placeholderTitle: "Contact details will be added soon",
    placeholderDescription:
      "Phone, email and address will be published here. Register now to hear the launch news first.",
    cta: { label: "Register", href: routes.auth.register },
  },
  footer: {
    description:
      "From neighbourhood stores to big markets — online buying and selling with complete business accounts in one place.",
    quickLinksTitle: "Quick links",
    dashboardTitle: "Dashboards",
    dashboardLinks: [
      { label: "Customer", href: routes.customer.home },
      { label: "Business owner", href: routes.shopkeeper.home },
      { label: "Admin", href: routes.admin.home },
    ],
    note: "BechaKena — business and accounts, together.",
  },
};

export const landingContentByLanguage: Record<Language, LandingContent> = {
  bn: bnContent,
  en: enContent,
};
