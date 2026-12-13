import type { Metadata } from "next";

import { noIndexMetadata } from "@/lib/config/seo";

import { ForgotPasswordPageContent } from "@/components/auth/auth-pages";

export const metadata: Metadata = noIndexMetadata("পাসওয়ার্ড ভুলে গেছেন?", "OTP কোড দিয়ে বেচাকেনা অ্যাকাউন্টের নতুন পাসওয়ার্ড সেট করুন।");

export default function Page() {
  return <ForgotPasswordPageContent />;
}
