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
<<<<<<< HEAD
    <html lang="bn" className={`${bengaliFont.variable} ${displayFont.variable}`}>
      <body className="min-h-screen max-w-7xl mx-auto bg-stone-50 text-stone-900 antialiased">
=======
    <html lang="bn">
      <body className="min-h-screen bg-stone-50 text-stone-900 antialiased">
        <StructuredData />
>>>>>>> 5d1869ac7d91f5d625f3082c2e4af1ad27d9396f
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
