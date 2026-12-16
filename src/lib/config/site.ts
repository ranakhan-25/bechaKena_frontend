import { env } from "./env";

export const siteConfig = {
  name: "বেচাকেনা (BechaKena)",
  description:
    "পাড়ার ব্যবসা থেকে বড় মার্কেট — অনলাইনে কেনাবেচা আর ব্যবসার হিসাব এক জায়গায়।",
  url: env.NEXT_PUBLIC_SITE_URL,
  /** Real site photo used for Open Graph / Twitter cards. */
  ogImage: "/images/dukan8.jpg",
} as const;
