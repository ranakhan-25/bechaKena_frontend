import type { Language } from "@/types/i18n";

/**
 * Page banner content — STATIC/config-driven for now (user rule,
 * 2026-12-13): every navbar-menu page has its own banner section with
 * a DIFFERENT UI design per page, followed by a content section named
 * after that menu. All banner text/images live in this ONE file so the
 * later admin-CMS wiring only replaces this data source.
 *
 * Images are the user's own photos from public/ (img*.jpg,
 * images/dukan*.jpg). img4.jpg (alcohol bottles) and dukan7.jpg
 * (watermark) stay unused until the user decides.
 */
export type PageBannerKey =
  | "products"
  | "businesses"
  | "markets"
  | "about"
  | "packages"
  | "contact";

export interface PageBannerContent {
  title: string;
  subtitle: string;
  images: Array<{ src: string; alt: string }>;
}

export const pageBannerContentByLanguage: Record<
  Language,
  Record<PageBannerKey, PageBannerContent>
> = {
  bn: {
    products: {
      title: "সব পণ্য এক জায়গায়",
      subtitle:
        "মুদি থেকে পোশাক — সব ব্যবসার পণ্য একসাথে দেখুন, দাম মিলিয়ে নিশ্চিন্তে কিনুন।",
      images: [
        { src: "/img7.jpg", alt: "মুদি পণ্যের তাক" },
        { src: "/img5.jpg", alt: "কসমেটিক্স ও যত্নের পণ্যের তাক" },
      ],
    },
    businesses: {
      title: "সব ব্যবসা আপনার কাছেই",
      subtitle:
        "পাড়ার মুদি ব্যবসা থেকে বড় শপিং মার্কেট — প্রতিটা ব্যবসা এখন এক প্ল্যাটফর্মে।",
      images: [{ src: "/images/dukan8.jpg", alt: "ব্যস্ত মার্কেটের ভেতরের দৃশ্য" }],
    },
    markets: {
      title: "মার্কেট ধরে ঘুরে দেখুন",
      subtitle:
        "কোন মার্কেটে কোন ব্যবসা আছে — মার্কেট অনুযায়ী সাজিয়ে দেখুন, সহজে খুঁজে পান।",
      images: [
        { src: "/images/dukan1.jpg", alt: "মুদি ব্যবসার সামনের দৃশ্য" },
        { src: "/images/dukan6.jpg", alt: "পোশাকের ব্যবসা" },
        { src: "/img3.jpg", alt: "মার্কেটের গলিতে ক্রেতাদের ভিড়" },
      ],
    },
    about: {
      title: "আমাদের সম্পর্কে",
      subtitle:
        "বেচাকেনা ক্রেতা আর ব্যবসায়ীকে এক জায়গায় আনে — কেনাকাটা, বিক্রি আর হিসাব, সব একসাথে।",
      images: [
        { src: "/img10.jpg", alt: "ব্যবসায় ক্রেতাকে পণ্য দিচ্ছেন" },
        { src: "/img11.jpg", alt: "ব্যবসার কাউন্টারে হিসাব চলছে" },
        { src: "/img9.jpg", alt: "ব্যবসা ধীরে ধীরে বড় হচ্ছে" },
      ],
    },
    packages: {
      title: "ব্যবসার জন্য প্যাকেজ",
      subtitle:
        "ছোট ব্যবসা থেকে বড় মার্কেট — আপনার ব্যবসার আকার অনুযায়ী সুবিধা বেছে নিন।",
      images: [{ src: "/images/dukan5.jpg", alt: "পোশাকের ব্যবসার ভেতরের দৃশ্য" }],
    },
    contact: {
      title: "যোগাযোগ করুন",
      subtitle:
        "প্রশ্ন, পরামর্শ বা ব্যবসা যোগ করতে চাইলে — আমরা শুনতে প্রস্তুত আছি।",
      images: [
        { src: "/img1.jpg", alt: "ক্রেতা পণ্য হাতে নিয়ে দেখছেন" },
        { src: "/images/dukan3.jpg", alt: "ব্যবসার কাউন্টারের দৃশ্য" },
      ],
    },
  },
  en: {
    products: {
      title: "All products in one place",
      subtitle:
        "From groceries to clothing — see products from every business together and compare prices with confidence.",
      images: [
        { src: "/img7.jpg", alt: "Shelves of grocery products" },
        { src: "/img5.jpg", alt: "Shelves of cosmetics and care products" },
      ],
    },
    businesses: {
      title: "Every business, close to you",
      subtitle:
        "From the neighbourhood grocery to big shopping markets — every business on one platform.",
      images: [{ src: "/images/dukan8.jpg", alt: "Inside a busy market" }],
    },
    markets: {
      title: "Browse market by market",
      subtitle:
        "See which businesses sit in which market — organised by market so you find things easily.",
      images: [
        { src: "/images/dukan1.jpg", alt: "Front of a grocery business" },
        { src: "/images/dukan6.jpg", alt: "A clothing business" },
        { src: "/img3.jpg", alt: "Shoppers in a market lane" },
      ],
    },
    about: {
      title: "About us",
      subtitle:
        "BechaKena brings buyers and business owners together — shopping, selling and accounts, all in one place.",
      images: [
        { src: "/img10.jpg", alt: "Handing a product to a customer" },
        { src: "/img11.jpg", alt: "Accounts being kept at the counter" },
        { src: "/img9.jpg", alt: "A business growing step by step" },
      ],
    },
    packages: {
      title: "Packages for your business",
      subtitle:
        "From a small business to a large market — choose the facilities that fit your business size.",
      images: [{ src: "/images/dukan5.jpg", alt: "Inside a clothing business" }],
    },
    contact: {
      title: "Get in touch",
      subtitle:
        "Questions, suggestions, or want to add your business — we are ready to listen.",
      images: [
        { src: "/img1.jpg", alt: "A customer looking at a product" },
        { src: "/images/dukan3.jpg", alt: "A business counter" },
      ],
    },
  },
};
