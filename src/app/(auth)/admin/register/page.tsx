import type { Metadata } from "next";

import { AdminRegisterPageContent } from "@/components/auth/auth-pages";

/**
 * Separate admin registration (user rule, 2026-12-13):
 * /admin/register. Shares the auth shell via the (auth) group; never
 * linked from the navbar or landing page, and admin is not offered in
 * the public role select. Production backend must protect admin
 * registration server-side (see src/types/auth.ts).
 */
export const metadata: Metadata = {
  title: "অ্যাডমিন রেজিস্টার",
  description: "বেচাকেনা অ্যাডমিন অ্যাকাউন্ট খুলুন।",
};

export default function Page() {
  return <AdminRegisterPageContent />;
}
