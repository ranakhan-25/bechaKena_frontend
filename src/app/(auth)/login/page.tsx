import type { Metadata } from "next";

import { LoginPageContent } from "@/components/auth/auth-pages";

export const metadata: Metadata = {
  title: "লগইন",
  description: "বেচাকেনায় লগইন করুন — পাসওয়ার্ড বা OTP দিয়ে।",
};

export default function Page() {
  return <LoginPageContent />;
}
