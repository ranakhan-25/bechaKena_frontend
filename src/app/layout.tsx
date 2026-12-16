import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";

import { AppProviders } from "@/components/providers/app-providers";
import { StructuredData } from "@/components/seo/structured-data";
import { absoluteUrl } from "@/lib/config/seo";
import { siteConfig } from "@/lib/config/site";

import "./globals.css";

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
    <html lang="bn">
      {/* suppressHydrationWarning: browser extensions (e.g. ColorZilla
          cz-shortcut-listen) inject attributes on <body> before React
          hydrates — that mismatch is not an app bug. */}
      <body
        suppressHydrationWarning
        className="min-h-screen bg-stone-50 text-stone-900 antialiased"
      >
        <StructuredData />
        {/* Main layout width (user rule, 2026-12-13): the whole site
            lives inside max-w-7xl with margin-x auto, so banner/hero/
            section backgrounds never bleed past the content width.
            No horizontal padding here — inner containers
            (landingContainerClass: max-w-7xl px-4 sm:px-6 lg:px-8)
            already provide it, so content is not double-shrunk. */}
        <div className="mx-auto w-full max-w-7xl">
          <AppProviders>{children}</AppProviders>
        </div>
      </body>
    </html>
  );
}
