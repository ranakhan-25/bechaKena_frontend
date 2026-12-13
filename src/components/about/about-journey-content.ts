import type { Language } from "@/types/i18n";

/**
 * About page journey content (user example, 2026-12-13): eyebrow +
 * centred title/subtitle, then 5 alternating image/text rows.
 * Central config so the later admin CMS only replaces this source
 * (every public text/image admin-changeable). Honest copy only —
 * no fake years, numbers or milestones. Images are the user's own
 * photos; img4.jpg (alcohol) and dukan7.jpg (watermark) stay unused.
 */
export interface AboutJourneyRow {
  icon: "store" | "cart" | "ledger" | "users" | "ahead";
  title: string;
  description: string;
  image: { src: string; alt: string };
}

export interface AboutJourneyContent {
  eyebrow: string;
  title: string;
  subtitle: string;
  rows: AboutJourneyRow[];
}

export const aboutJourneyContentByLanguage: Record<Language, AboutJourneyContent> = {
  bn: {
    eyebrow: "বেচাকেনা",
    title: "বেচাকেনার যাত্রার গল্প",
    subtitle:
      "পাড়ার ছোট ব্যবসা থেকে বড় মার্কেট — কেনাবেচা আর হিসাব এক জায়গায় আনার এই যাত্রাটা কেমন, ধাপে ধাপে দেখুন।",
    rows: [
      {
        icon: "store",
        title: "ছোট ব্যবসা থেকে শুরু",
        description:
          "পাড়ার মুদি ব্যবসা থেকে পোশাকের ব্যবসা — প্রতিদিনের কেনাবেচা, বাকি আর হিসাব খাতায় লিখে রাখতে হয়। বেচাকেনা শুরু হয়েছে সেই প্রতিদিনের বাস্তবতা থেকেই, যাতে ছোট ব্যবসাও সহজে অনলাইনে আসতে পারে।",
        image: { src: "/images/dukan2.jpg", alt: "ছোট ব্যবসার সামনের ছবি" },
      },
      {
        icon: "cart",
        title: "কেনাবেচা আর হিসাব এক জায়গায়",
        description:
          "পণ্য, অর্ডার, স্টক, প্রতিদিনের বিক্রি আর খরচ — আলাদা আলাদা খাতা নয়, সব এক ড্যাশবোর্ডে। ক্রেতা অনলাইনে কিনতে পারবেন, আর ব্যবসায়ী একই জায়গা থেকে পুরো ব্যবসা সামলাতে পারবেন।",
        image: { src: "/img8.jpg", alt: "ব্যবসায়ী পণ্য দেখিয়ে বিক্রি করছেন" },
      },
      {
        icon: "ledger",
        title: "বাকির খাতায় স্বচ্ছতা",
        description:
          "ক্রেতার বাকির হিসাব ক্রেতা নিজেই দেখতে পারবেন তাঁর “আমার হিসাব”-এ, ভুল মনে হলে “ভুল আছে” জানাতেও পারবেন। পাওনাদারের হিসাব আর পরিশোধের তারিখের মনে করিয়ে দেওয়াও থাকবে একই জায়গায়।",
        image: { src: "/img11.jpg", alt: "ব্যবসার কাউন্টারে হিসাব চলছে" },
      },
      {
        icon: "users",
        title: "কর্মচারী আর মার্কেট নিয়ে বড় হওয়া",
        description:
          "ব্যবসা বড় হলে কর্মচারীদের আলাদা অ্যাকাউন্ট আর মালিকের দেওয়া অনুমতি অনুযায়ী কাজের সুযোগ থাকবে। পাইকারি দাম আর মার্কেট অনুযায়ী ব্যবসা সাজানোও হবে, যাতে বড় মার্কেটও একসাথে চলতে পারে।",
        image: { src: "/images/dukan8.jpg", alt: "ব্যস্ত মার্কেটের ভেতরের দৃশ্য" },
      },
      {
        icon: "ahead",
        title: "সামনের দিকে",
        description:
          "আমাদের লক্ষ্য — ইন্টারনেট না থাকলেও কাজ চলা, মোবাইল অ্যাপ, সাথে সাথে নোটিফিকেশন, আর বিকাশ/নগদে সহজ পেমেন্ট। ধাপে ধাপে এগুলো যোগ করে বেচাকেনাকে প্রতিটা ব্যবসার প্রতিদিনের সঙ্গী করা।",
        image: { src: "/img6.jpg", alt: "মোবাইলে পণ্য দেখার ছবি" },
      },
    ],
  },
  en: {
    eyebrow: "BechaKena",
    title: "The BechaKena Journey Story",
    subtitle:
      "From a small neighbourhood business to a large market — see, step by step, how buying, selling and accounts come together in one place.",
    rows: [
      {
        icon: "store",
        title: "Starting from small businesses",
        description:
          "From the neighbourhood grocery to a clothing business, daily sales, credit and accounts are still kept in paper notebooks. BechaKena starts from that everyday reality, so even a small business can come online easily.",
        image: { src: "/images/dukan2.jpg", alt: "Front of a small business" },
      },
      {
        icon: "cart",
        title: "Buying, selling and accounts in one place",
        description:
          "Products, orders, stock, daily sales and expenses — not separate notebooks, but one dashboard. Customers can buy online, and the owner can run the whole business from the same place.",
        image: { src: "/img8.jpg", alt: "A business owner selling a product" },
      },
      {
        icon: "ledger",
        title: "Transparency in the credit ledger",
        description:
          "Customers can see their own credit balance in “My account” and flag anything that looks wrong. Creditor balances and settlement-date reminders also live in the same place.",
        image: { src: "/img11.jpg", alt: "Accounts being kept at the counter" },
      },
      {
        icon: "users",
        title: "Growing with employees and markets",
        description:
          "As a business grows, employees get their own accounts and work within permissions the owner grants. Wholesale prices and market-wise grouping help large markets run together too.",
        image: { src: "/images/dukan8.jpg", alt: "Inside a busy market" },
      },
      {
        icon: "ahead",
        title: "Looking ahead",
        description:
          "Our direction — working even without internet, a mobile app, instant notifications, and easy bKash/Nagad payment. Step by step, BechaKena becomes every business's everyday companion.",
        image: { src: "/img6.jpg", alt: "Browsing products on a mobile phone" },
      },
    ],
  },
};
