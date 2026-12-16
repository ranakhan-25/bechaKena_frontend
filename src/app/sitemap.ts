import type { MetadataRoute } from "next";

import { absoluteUrl, seoPages, type SeoPageKey } from "@/lib/config/seo";

/**
 * Sitemap (SEO, 2026-12-13): every public, indexable route from the
 * central SEO config, with absolute URLs from NEXT_PUBLIC_SITE_URL.
 * Private pages (dashboard/profile/admin/notifications/settings) are
 * deliberately absent and also noindexed + disallowed in robots.txt.
 */
const priorities: Partial<Record<SeoPageKey, number>> = {
  home: 1,
  products: 0.9,
  businesses: 0.9,
  markets: 0.9,
  about: 0.8,
  packages: 0.8,
  contact: 0.8,
  search: 0.6,
  login: 0.5,
  register: 0.5,
};

export default function sitemap(): MetadataRoute.Sitemap {
  return (Object.keys(seoPages) as SeoPageKey[]).map((key) => ({
    url: absoluteUrl(seoPages[key].path),
    lastModified: new Date(),
    changeFrequency: key === "home" ? "daily" : "weekly",
    priority: priorities[key] ?? 0.5,
  }));
}
