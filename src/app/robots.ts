import type { MetadataRoute } from "next";

import { absoluteUrl } from "@/lib/config/seo";
import { routes } from "@/lib/constants/routes";

/**
 * robots.txt (SEO, 2026-12-13): public pages crawlable; private and
 * auth-flow areas disallowed (they are also noindexed per page).
 * Points crawlers at the sitemap built from NEXT_PUBLIC_SITE_URL.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: routes.home,
      disallow: [
        routes.dashboard,
        routes.profile,
        routes.notifications,
        routes.settings,
        routes.adminAuth.login,
        routes.adminAuth.register,
        routes.auth.forgotPassword,
        routes.auth.verifyOtp,
        routes.legacy.customer,
        routes.legacy.businessOwner,
        routes.legacy.admin,
        "/api/",
      ],
    },
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
