"use client";

import Link from "next/link";
import { Suspense, type ReactNode } from "react";

import { AuthCard } from "@/components/auth/auth-shell";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";
import { LoginForm } from "@/components/auth/login-form";
import { RegisterForm } from "@/components/auth/register-form";
import { VerifyOtpForm } from "@/components/auth/verify-otp-form";
import { useLanguage } from "@/lib/i18n/language-context";
import { routes } from "@/lib/constants/routes";

/**
 * Bilingual auth page bodies. The route pages keep their (Bangla)
 * metadata and render these, so titles/descriptions/footers follow the
 * বাংলা / English toggle. Login page links to registration (navbar has
 * only the login button — user rule, 2026-12-13).
 */
function FooterLink({ text, href, label }: { text: string; href: string; label: string }) {
  return (
    <>
      {text}{" "}
      <Link
        href={href}
        className="font-semibold text-emerald-700 transition hover:text-emerald-900"
      >
        {label}
      </Link>
    </>
  );
}

function PageShell({
  title,
  description,
  footer,
  wide,
  children,
}: {
  title: string;
  description: string;
  footer: ReactNode;
  /** Wider card (registration's two-column form); others stay narrow. */
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <AuthCard
      title={title}
      description={description}
      footer={footer}
      className={wide ? "max-w-xl" : undefined}
    >
      {children}
    </AuthCard>
  );
}

export function LoginPageContent() {
  const { t } = useLanguage();
  return (
    <PageShell
      title={t.authPages.loginTitle}
      description={t.authPages.loginDescription}
      footer={
        <FooterLink
          text={t.authPages.noAccount}
          href={routes.auth.register}
          label={t.common.registerAction}
        />
      }
    >
      <LoginForm />
    </PageShell>
  );
}

export function RegisterPageContent() {
  const { t } = useLanguage();
  return (
    <PageShell
      wide
      title={t.authPages.registerTitle}
      description={t.authPages.registerDescription}
      footer={
        <FooterLink
          text={t.authPages.haveAccount}
          href={routes.auth.login}
          label={t.common.loginAction}
        />
      }
    >
      <RegisterForm />
    </PageShell>
  );
}

export function AdminLoginPageContent() {
  const { t } = useLanguage();
  return (
    <PageShell
      title={t.authPages.adminLoginTitle}
      description={t.authPages.adminLoginDescription}
      footer={
        <FooterLink
          text={t.authPages.noAccount}
          href={routes.adminAuth.register}
          label={t.common.registerAction}
        />
      }
    >
      <LoginForm variant="admin" />
    </PageShell>
  );
}

export function AdminRegisterPageContent() {
  const { t } = useLanguage();
  return (
    <PageShell
      wide
      title={t.authPages.adminRegisterTitle}
      description={t.authPages.adminRegisterDescription}
      footer={
        <FooterLink
          text={t.authPages.haveAccount}
          href={routes.adminAuth.login}
          label={t.common.loginAction}
        />
      }
    >
      <RegisterForm variant="admin" />
    </PageShell>
  );
}

export function ForgotPasswordPageContent() {
  const { t } = useLanguage();
  return (
    <PageShell
      title={t.authPages.forgotTitle}
      description={t.authPages.forgotDescription}
      footer={
        <FooterLink
          text={t.authPages.rememberedPassword}
          href={routes.auth.login}
          label={t.common.loginAction}
        />
      }
    >
      <ForgotPasswordForm />
    </PageShell>
  );
}

export function VerifyOtpPageContent() {
  const { t } = useLanguage();
  return (
    <PageShell
      title={t.authPages.verifyOtpTitle}
      description={t.authPages.verifyOtpDescription}
      footer={
        <FooterLink
          text={t.authPages.backToLogin}
          href={routes.auth.login}
          label={t.common.loginAction}
        />
      }
    >
      <Suspense fallback={<p className="text-sm text-stone-600">{t.common.loading}</p>}>
        <VerifyOtpForm />
      </Suspense>
    </PageShell>
  );
}
