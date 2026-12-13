import type { Metadata } from "next";

import { noIndexMetadata } from "@/lib/config/seo";

import { AdminLoginPageContent } from "@/components/auth/auth-pages";

/**
 * Separate admin login (user rule, 2026-12-13): /admin/login.
 * Lives in the (auth) group so it shares the auth shell (logo home
 * link, language toggle, light background); never linked from the
 * navbar or landing page.
 */
export const metadata: Metadata = noIndexMetadata("অ্যাডমিন লগইন", "বেচাকেনা অ্যাডমিন অ্যাকাউন্টে লগইন করুন।");

export default function Page() {
  return <AdminLoginPageContent />;
}
