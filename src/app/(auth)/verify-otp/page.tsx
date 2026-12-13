import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { AuthCard } from "@/components/auth/auth-shell";
import { VerifyOtpForm } from "@/components/auth/verify-otp-form";
import { routes } from "@/lib/constants/routes";

export const metadata: Metadata = {
  title: "OTP যাচাই",
  description: "মোবাইলে পাঠানো OTP কোড দিয়ে যাচাই করুন।",
};

export default function VerifyOtpPage() {
  return (
    <AuthCard
      title="OTP যাচাই করুন"
      description="আপনার মোবাইলে পাঠানো ৬ সংখ্যার কোডটি দিন।"
      footer={
        <>
          লগইনে ফিরতে চান?{" "}
          <Link
            href={routes.auth.login}
            className="font-semibold text-emerald-700 transition hover:text-emerald-900"
          >
            লগইন করুন
          </Link>
        </>
      }
    >
      <Suspense fallback={<p className="text-sm text-stone-600">লোড হচ্ছে…</p>}>
        <VerifyOtpForm />
      </Suspense>
    </AuthCard>
  );
}
