import type { Metadata } from "next";
import Link from "next/link";

import { AuthCard } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";
import { routes } from "@/lib/constants/routes";

export const metadata: Metadata = {
  title: "লগইন",
  description: "বেচাকেনায় লগইন করুন — পাসওয়ার্ড বা OTP দিয়ে।",
};

export default function LoginPage() {
  return (
    <AuthCard
      title="লগইন করুন"
      description="ক্রেতা, দোকানদার বা কর্মচারী — আপনার অ্যাকাউন্টে ঢুকুন।"
      footer={
        <>
          অ্যাকাউন্ট নেই?{" "}
          <Link
            href={routes.auth.register}
            className="font-semibold text-emerald-700 transition hover:text-emerald-900"
          >
            রেজিস্টার করুন
          </Link>
        </>
      }
    >
      <LoginForm />
    </AuthCard>
  );
}
