import type { Metadata } from "next";

import { VerifyOtpPageContent } from "@/components/auth/auth-pages";

export const metadata: Metadata = {
  title: "OTP যাচাই",
  description: "মোবাইলে পাঠানো OTP কোড দিয়ে যাচাই করুন।",
};

export default function Page() {
  return <VerifyOtpPageContent />;
}
