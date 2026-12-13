import type { Metadata, Viewport } from "next";
import { Baloo_Da_2, Hind_Siliguri } from "next/font/google";
import type { ReactNode } from "react";

import { AppProviders } from "@/components/providers/app-providers";
import { StructuredData } from "@/components/seo/structured-data";
import { absoluteUrl } from "@/lib/config/seo";
import { siteConfig } from "@/lib/config/site";

import "./globals.css";

/**
 * Unique display font for section titles (user design, 2026-12-13):
 * Baloo Da 2 supports Bangla + Latin with a distinctive rounded
 * display look; body text stays Hind Siliguri for readability.
 */
const displayFont = Baloo_Da_2({
  subsets: ["bengali", "latin"],
  weight: ["600", "700", "800"],
  variable: "--font-display",
  display: "swap",
});

const bengaliFont = Hind_Siliguri({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-bengali",
  display: "swap",
});

export const metadata: Metadata = {
  // Canonical/OG URLs resolve against the real domain once
  // NEXT_PUBLIC_SITE_URL is set in production .env.
  metadataBase: new URL(siteConfig.url),
  title: {
    default: siteConfig.name,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  authors: [{ name: siteConfig.name }],
  creator: siteConfig.name,
  publisher: siteConfig.name,
  manifest: "/manifest.webmanifest",
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    locale: "bn_BD",
    siteName: siteConfig.name,
    title: siteConfig.name,
    description: siteConfig.description,
    url: absoluteUrl("/"),
    images: [{ url: absoluteUrl(siteConfig.ogImage), alt: siteConfig.name }],
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.name,
    description: siteConfig.description,
    images: [absoluteUrl(siteConfig.ogImage)],
  },
};

export const viewport: Viewport = {
  themeColor: "#047857",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="bn" className={`${bengaliFont.variable} ${displayFont.variable}`}>
      <body className="min-h-screen bg-stone-50 text-stone-900 antialiased">
        <StructuredData />
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
