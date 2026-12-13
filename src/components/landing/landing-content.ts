import { routes } from "@/lib/constants/routes";

/**
 * Landing page content — STATIC for now (user decision, 2026-12-13):
 * the landing UI will change later, and every text/image here will become
 * admin-manageable (CMS) after that. All landing copy lives in this ONE
 * file so the later dynamic wiring only replaces this data source —
 * the section components stay as they are.
 *
 * No invented business data: no fake shops, counts, prices, testimonials
 * or contact details. Market/pricing/contact use honest placeholder copy
 * until real data exists.
 */

export const landingNavLinks = [
  { label: "সুবিধা", href: "#features" },
  { label: "মার্কেট", href: "#market" },
  { label: "আমাদের সম্পর্কে", href: "#about" },
  { label: "প্যাকেজ", href: "#pricing" },
  { label: "যোগাযোগ", href: "#contact" },
] as const;

export const landingContent = {
  brand: "বেচাকেনা",
  brandTagline: "দোকান ও হিসাব, একসাথে",
  auth: {
    login: { label: "লগইন", href: routes.auth.login },
    register: { label: "রেজিস্টার", href: routes.auth.register },
  },
  hero: {
    badge: "পাড়ার দোকান থেকে বড় মার্কেট",
    title: "অনলাইনে বেচাকেনা, আর দোকানের পুরো হিসাব — এক জায়গায়",
    description:
      "মুদি দোকান হোক বা পোশাকের মার্কেট — পণ্য বিক্রি, স্টক, অর্ডার, বাকির খাতা আর পাওনাদারের হিসাব এখন একই প্ল্যাটফর্মে। ক্রেতা কেনাকাটা করবেন অনলাইনে, দোকানদার সামলাবেন পুরো ব্যবসা।",
    primaryCta: { label: "দোকান খুলুন", href: routes.auth.register },
    secondaryCta: { label: "মার্কেট দেখুন", href: "#market" },
    highlights: [
      "বাকির খাতা ও পাওনাদারের হিসাব",
      "বিকাশ / নগদে পেমেন্ট",
      "অফলাইনেও কাজ চলবে",
      "কর্মচারীদের আলাদা পারমিশন",
    ],
    panelTitle: "দোকানের ড্যাশবোর্ডে যা যা থাকবে",
    panelItems: [
      "আজকের বিক্রি ও খরচ",
      "স্টক ও স্টক-আউট তালিকা",
      "নতুন অর্ডার ও ডেলিভারি",
      "ক্রেতার বাকির হিসাব",
      "পাওনাদারকে দেওয়ার তারিখ",
    ],
  },
  slider: {
    heading: {
      eyebrow: "কেন বেচাকেনা",
      title: "দোকানের প্রতিদিনের কাজ, সহজ করে",
      description: "বিক্রি থেকে হিসাব পর্যন্ত — প্রতিটি ধাপ সাজানো দোকানদারের সুবিধা ভেবে।",
    },
    slides: [
      {
        title: "নিজের অনলাইন দোকান",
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
        title: "নেট না থাকলেও দোকান চলবে",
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
      title: "এক প্ল্যাটফর্মে দোকানের সব কাজ",
      description: "আলাদা আলাদা খাতা আর অ্যাপ নয় — বিক্রি, স্টক আর হিসাব একসাথে মিলিয়ে রাখা।",
    },
    items: [
      {
        icon: "cart",
        title: "অনলাইন বিক্রি ও অর্ডার",
        description: "ক্রেতা অনলাইনে অর্ডার করবেন, দোকানদার অর্ডার নিশ্চিত করে ডেলিভারি পর্যন্ত সামলাবেন।",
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
        description: "ক্রেতা বিকাশ বা নগদে পেমেন্ট করবেন, দোকানদার সহজে যাচাই করতে পারবেন।",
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
      title: "সব দোকান এক মার্কেটে",
      description: "পাড়ার মুদি দোকান থেকে পোশাকের মার্কেট — এলাকা অনুযায়ী দোকান খুঁজে কেনাকাটা করুন।",
    },
    placeholderTitle: "দোকানগুলো শীঘ্রই এখানে দেখা যাবে",
    placeholderDescription:
      "মার্কেট চালু হলেই এখানে আসল দোকান ও পণ্য দেখা যাবে। আপনি দোকানদার হলে এখনই রেজিস্টার করে নিজের দোকান খুলুন।",
    cta: { label: "দোকান খুলুন", href: routes.auth.register },
  },
  about: {
    heading: {
      eyebrow: "আমাদের সম্পর্কে",
      title: "বাংলাদেশের দোকানদারের জন্য তৈরি",
      description:
        "বেচাকেনা তৈরি হচ্ছে পাড়ার দোকান থেকে বড় শপিং মার্কেট পর্যন্ত সবার কথা ভেবে — যাতে ছোট দোকানও অনলাইনে বিক্রি করতে পারে, আর হিসাবের খাতা হারিয়ে যাওয়ার ভয় না থাকে।",
    },
    points: [
      {
        title: "ক্রেতার জন্য",
        description: "কাছের দোকান থেকে কেনাকাটা, অর্ডারের খবর আর নিজের বাকির হিসাব — সব এক জায়গায়।",
        href: routes.customer.home,
        linkLabel: "ক্রেতা হিসেবে শুরু করুন",
      },
      {
        title: "দোকানদারের জন্য",
        description: "পণ্য, স্টক, বিক্রি, বাকি আর পাওনাদার — দোকানের পুরো ব্যবস্থাপনা এক ড্যাশবোর্ডে।",
        href: routes.shopkeeper.home,
        linkLabel: "দোকানদার হিসেবে শুরু করুন",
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
      description: "ছোট দোকান থেকে বড় মার্কেট — সবার জন্য মানানসই প্যাকেজ আসছে।",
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
      description: "দোকান খোলা, প্যাকেজ বা যেকোনো প্রশ্নে আমাদের টিম পাশে আছে।",
    },
    placeholderTitle: "যোগাযোগের তথ্য শীঘ্রই যুক্ত হবে",
    placeholderDescription:
      "ফোন, ইমেইল ও ঠিকানা এখানে প্রকাশ করা হবে। আপাতত রেজিস্টার করে রাখলে চালুর খবর সবার আগে পাবেন।",
    cta: { label: "রেজিস্টার করুন", href: routes.auth.register },
  },
  footer: {
    description:
      "পাড়ার দোকান থেকে বড় মার্কেট — অনলাইনে কেনাবেচা আর দোকানের পুরো হিসাব এক জায়গায়।",
    quickLinksTitle: "দ্রুত লিংক",
    dashboardTitle: "ড্যাশবোর্ড",
    dashboardLinks: [
      { label: "ক্রেতা", href: routes.customer.home },
      { label: "দোকানদার", href: routes.shopkeeper.home },
      { label: "অ্যাডমিন", href: routes.admin.home },
    ],
    note: "বেচাকেনা — দোকান ও হিসাব, একসাথে।",
  },
} as const;

export type LandingFeatureIcon = (typeof landingContent.features.items)[number]["icon"];
