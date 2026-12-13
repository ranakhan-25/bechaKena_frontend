import type { Metadata } from "next";

import { RegisterPageContent } from "@/components/auth/auth-pages";

export const metadata: Metadata = {
  title: "রেজিস্টার",
  description: "বেচাকেনায় ক্রেতা বা ব্যবসায়ী হিসেবে অ্যাকাউন্ট খুলুন।",
};

export default function Page() {
  return <RegisterPageContent />;
}
