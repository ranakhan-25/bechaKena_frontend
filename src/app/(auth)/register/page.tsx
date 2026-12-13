import type { Metadata } from "next";
import Link from "next/link";

import { AuthCard } from "@/components/auth/auth-shell";
import { RegisterForm } from "@/components/auth/register-form";
import { routes } from "@/lib/constants/routes";

export const metadata: Metadata = {
  title: "রেজিস্টার",
  description: "বেচাকেনায় ক্রেতা বা দোকানদার হিসেবে অ্যাকাউন্ট খুলুন।",
};

export default function RegisterPage() {
  return (
    <AuthCard
      title="অ্যাকাউন্ট খুলুন"
      description="ক্রেতা বা দোকানদার হিসেবে বেচাকেনায় যোগ দিন।"
      footer={
        <>
          আগে থেকেই অ্যাকাউন্ট আছে?{" "}
          <Link
            href={routes.auth.login}
            className="font-semibold text-emerald-700 transition hover:text-emerald-900"
          >
            লগইন করুন
          </Link>
        </>
      }
    >
      <RegisterForm />
    </AuthCard>
  );
}
