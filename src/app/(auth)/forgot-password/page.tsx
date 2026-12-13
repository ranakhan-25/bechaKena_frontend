import type { Metadata } from "next";
import Link from "next/link";

import { AuthCard } from "@/components/auth/auth-shell";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";
import { routes } from "@/lib/constants/routes";

export const metadata: Metadata = {
  title: "পাসওয়ার্ড ভুলে গেছেন?",
  description: "OTP কোড দিয়ে বেচাকেনা অ্যাকাউন্টের নতুন পাসওয়ার্ড সেট করুন।",
};

export default function ForgotPasswordPage() {
  return (
    <AuthCard
      title="পাসওয়ার্ড ভুলে গেছেন?"
      description="চিন্তা নেই — OTP কোড দিয়ে নতুন পাসওয়ার্ড সেট করুন।"
      footer={
        <>
          পাসওয়ার্ড মনে পড়েছে?{" "}
          <Link
            href={routes.auth.login}
            className="font-semibold text-emerald-700 transition hover:text-emerald-900"
          >
            লগইন করুন
          </Link>
        </>
      }
    >
      <ForgotPasswordForm />
    </AuthCard>
  );
}
