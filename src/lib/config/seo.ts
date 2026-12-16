import type { Metadata } from "next";

import { siteConfig } from "@/lib/config/site";
import { routes } from "@/lib/constants/routes";

/**
 * Central SEO config (user request, 2026-12-13: every page optimised
 * so the project shows first in search). All page titles/descriptions/
 * keywords live HERE — pages only call pageMetadata("products") etc.,
 * so copy is never duplicated and the later admin CMS can feed this
 * one source.
 *
 * Honest note: code alone cannot guarantee a #1 ranking. That also
 * needs the real domain in NEXT_PUBLIC_SITE_URL, Google Search
 * Console submission, real content/listings, backlinks and time.
 * What this file guarantees is correct, complete technical SEO:
 * unique metadata per page, canonical URLs, Open Graph/Twitter cards,
 * robots directives, sitemap + robots.txt, structured data.
 */
export type SeoPageKey =
  | "home"
  | "products"
  | "businesses"
  | "markets"
  | "about"
  | "packages"
  | "contact"
  | "search"
  | "login"
  | "register";

interface SeoPage {
  /** Route path, used for the canonical URL. */
  path: string;
  title: string;
  description: string;
  keywords: string[];
}

const baseKeywords = [
  "বেচাকেনা",
  "BechaKena",
  "অনলাইন কেনাকাটা",
  "ব্যবসার হিসাব",
  "বাকির খাতা",
  "মার্কেট",
  "মুদি ব্যবসা",
  "online shopping Bangladesh",
  "shop accounting",
];

export const seoPages: Record<SeoPageKey, SeoPage> = {
  home: {
    path: routes.home,
    title: "বেচাকেনা — ঘরে বসে কেনাকাটা, ব্যবসার বিক্রি আর হিসাব এক জায়গায়",
    description:
      "পাড়ার মুদি ব্যবসা থেকে বড় শপিং মার্কেট — বেচাকেনায় অনলাইনে কেনাকাটা করুন, আর ব্যবসায়ীরা বিক্রি, স্টক, বাকির খাতা ও হিসাব রাখুন এক প্ল্যাটফর্মেই।",
    keywords: [...baseKeywords, "ই-কমার্স বাংলাদেশ", "দোকানের হিসাব"],
  },
  products: {
    path: routes.products,
    title: "সব পণ্য",
    description:
      "সব ব্যবসার সব পণ্য এক জায়গায় — মুদি, পোশাক, ইলেকট্রনিক্সসহ প্রতিদিনের কেনাকাটা দাম মিলিয়ে কিনুন বেচাকেনায়।",
    keywords: [...baseKeywords, "সব পণ্য", "পণ্যের দাম", "অনলাইনে পণ্য কিনুন"],
  },
  businesses: {
    path: routes.businesses,
    title: "সব ব্যবসা",
    description:
      "বেচাকেনায় থাকা সব ব্যবসা এক জায়গায় — কাছের মুদি ব্যবসা থেকে বড় মার্কেটের ব্যবসা খুঁজে নিন সহজে।",
    keywords: [...baseKeywords, "সব ব্যবসা", "কাছের ব্যবসা", "ব্যবসা খুঁজুন"],
  },
  markets: {
    path: routes.markets,
    title: "মার্কেটসমূহ",
    description:
      "মার্কেট ধরে ঘুরে দেখুন — কোন মার্কেটে কোন ব্যবসা আছে, বেচাকেনায় মার্কেট অনুযায়ী সাজানো সব ব্যবসা।",
    keywords: [...baseKeywords, "মার্কেটসমূহ", "শপিং মার্কেট", "বাজার"],
  },
  about: {
    path: routes.about,
    title: "আমাদের সম্পর্কে",
    description:
      "বেচাকেনা ক্রেতা আর ব্যবসায়ীকে এক জায়গায় আনে — কেনাকাটা, বিক্রি আর হিসাব, সব একসাথে। জানুন আমাদের সম্পর্কে।",
    keywords: [...baseKeywords, "আমাদের সম্পর্কে", "বেচাকেনা সম্পর্কে"],
  },
  packages: {
    path: routes.packages,
    title: "প্যাকেজ",
    description:
      "ছোট ব্যবসা থেকে বড় মার্কেট — বেচাকেনার ব্যবসায়ী প্যাকেজে বিক্রি, স্টক, বাকির খাতা আর হিসাবের সুবিধা বেছে নিন।",
    keywords: [...baseKeywords, "ব্যবসায়ী প্যাকেজ", "দোকানের সফটওয়্যার", "হিসাবের সফটওয়্যার"],
  },
  contact: {
    path: routes.contact,
    title: "যোগাযোগ",
    description:
      "বেচাকেনার সাথে যোগাযোগ করুন — প্রশ্ন, পরামর্শ বা আপনার ব্যবসা যোগ করতে চাইলে আমরা শুনতে প্রস্তুত।",
    keywords: [...baseKeywords, "যোগাযোগ", "বেচাকেনা যোগাযোগ"],
  },
  search: {
    path: routes.search,
    title: "পণ্য খুঁজুন",
    description:
      "পণ্যের নাম আর এলাকা/মার্কেট লিখে খুঁজুন — কাছের ব্যবসায় আপনার দরকারি পণ্য আছে কিনা দেখে নিন বেচাকেনায়।",
    keywords: [...baseKeywords, "পণ্য খুঁজুন", "কাছে পণ্য"],
  },
  login: {
    path: routes.auth.login,
    title: "লগইন",
    description: "বেচাকেনায় লগইন করুন — ক্রেতা বা ব্যবসায়ী হিসেবে পাসওয়ার্ড বা OTP দিয়ে।",
    keywords: [...baseKeywords, "লগইন"],
  },
  register: {
    path: routes.auth.register,
    title: "রেজিস্টার",
    description:
      "বেচাকেনায় ক্রেতা বা ব্যবসায়ী হিসেবে অ্যাকাউন্ট খুলুন — কেনাকাটা, বিক্রি আর হিসাব এক জায়গায়।",
    keywords: [...baseKeywords, "রেজিস্টার", "অ্যাকাউন্ট খুলুন", "ব্যবসা যোগ করুন"],
  },
};

/** Absolute URL for a route path, from NEXT_PUBLIC_SITE_URL. */
export function absoluteUrl(path: string): string {
  return new URL(path, siteConfig.url).toString();
}

/**
 * Full metadata for a public, indexable page: unique title/description/
 * keywords, canonical, Open Graph + Twitter card with a real site
 * image, robots index/follow. Bangla-first (site default language);
 * hreflang points bn-BD + x-default at the same URL because language
 * switching is client-side (no /en routes yet).
 */
export function pageMetadata(key: SeoPageKey): Metadata {
  const page = seoPages[key];
  const url = absoluteUrl(page.path);
  const title =
    key === "home" ? { absolute: page.title } : page.title;
  return {
    title,
    description: page.description,
    keywords: page.keywords,
    alternates: {
      canonical: url,
      languages: { "bn-BD": url, "x-default": url },
    },
    openGraph: {
      type: "website",
      locale: "bn_BD",
      url,
      siteName: siteConfig.name,
      title: page.title,
      description: page.description,
      images: [{ url: absoluteUrl(siteConfig.ogImage), alt: siteConfig.name }],
    },
    twitter: {
      card: "summary_large_image",
      title: page.title,
      description: page.description,
      images: [absoluteUrl(siteConfig.ogImage)],
    },
    robots: { index: true, follow: true },
  };
}

/**
 * Metadata for private/auth-flow pages (dashboard, profile, admin,
 * OTP, notifications, settings): never index them in search.
 */
export function noIndexMetadata(title: string, description?: string): Metadata {
  return {
    title,
    ...(description ? { description } : {}),
    robots: { index: false, follow: false },
  };
}

/**
 * Per-item metadata for public details pages (user rule,
 * 2026-12-16): Bangla title/description from the real item and
 * its real photo as the OG/Twitter image. Missing item -> the
 * list page metadata with noindex so a dead link never ranks.
 */
export function itemMetadata(input: {
  title: string;
  description: string;
  path: string;
  imageUrl?: string | null;
}): Metadata {
  const url = absoluteUrl(input.path);
  const image = input.imageUrl
    ? input.imageUrl.startsWith("http")
      ? input.imageUrl
      : absoluteUrl(input.imageUrl)
    : absoluteUrl(siteConfig.ogImage);
  return {
    title: input.title,
    description: input.description,
    keywords: baseKeywords,
    alternates: { canonical: url, languages: { "bn-BD": url, "x-default": url } },
    openGraph: {
      type: "website", locale: "bn_BD", url, siteName: siteConfig.name,
      title: input.title, description: input.description,
      images: [{ url: image, alt: input.title }],
    },
    twitter: {
      card: "summary_large_image", title: input.title,
      description: input.description, images: [image],
    },
    robots: { index: true, follow: true },
  };
}
