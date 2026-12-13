import type { Metadata } from "next";

import { noIndexMetadata } from "@/lib/config/seo";

import { VerifyOtpPageContent } from "@/components/auth/auth-pages";

export const metadata: Metadata = noIndexMetadata("OTP যাচাই", "মোবাইলে পাঠানো OTP কোড দিয়ে যাচাই করুন।");

export default function Page() {
  return <VerifyOtpPageContent />;
}
