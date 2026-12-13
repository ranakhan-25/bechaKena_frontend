import type { Metadata } from "next";

import { AdminLoginPageContent } from "@/components/auth/auth-pages";

/**
 * Separate admin login (user rule, 2026-12-13): /admin/login.
 * Lives in the (auth) group so it shares the auth shell (logo home
 * link, language toggle, light background); never linked from the
 * navbar or landing page.
 */
export const metadata: Metadata = {
  title: "অ্যাডমিন লগইন",
  description: "বেচাকেনা অ্যাডমিন অ্যাকাউন্টে লগইন করুন।",
};

export default function Page() {
  return <AdminLoginPageContent />;
}
