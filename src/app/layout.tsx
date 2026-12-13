import type { Metadata, Viewport } from "next";
import { Baloo_Da_2, Hind_Siliguri } from "next/font/google";
import type { ReactNode } from "react";

import { AppProviders } from "@/components/providers/app-providers";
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
  title: {
    default: siteConfig.name,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = {
  themeColor: "#047857",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="bn" className={`${bengaliFont.variable} ${displayFont.variable}`}>
      <body className="min-h-screen max-w-7xl mx-auto bg-stone-50 text-stone-900 antialiased">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
