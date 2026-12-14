"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, type ReactNode } from "react";

import { AuthCard } from "@/components/auth/auth-shell";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";
import { LoginForm } from "@/components/auth/login-form";
import { RegisterForm } from "@/components/auth/register-form";
import { VerifyOtpForm } from "@/components/auth/verify-otp-form";
import { useLanguage } from "@/lib/i18n/language-context";
import { publicRoleFromQuery, safeNextPath, authHref } from "@/lib/auth/return-path";
import { routes } from "@/lib/constants/routes";

/**
 * Login <-> register footer link that carries the create-flow
 * gate's ?role=&next= across, so switching pages never loses the
 * return path back to the create form (user rule, 2026-12-14).
 */
function AuthSwitchLink({ page, label }: { page: "login" | "register"; label: string }) {
  const searchParams = useSearchParams();
  const role = publicRoleFromQuery(searchParams.get("role"));
  const next = safeNextPath(searchParams.get("next"));
  const href = role
    ? authHref(page, role, next)
    : page === "login"
      ? routes.auth.login
      : routes.auth.register;
  return (
    <Link href={href} className="font-semibold text-emerald-700 transition hover:text-emerald-900">
      {label}
    </Link>
  );
}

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
        <>
          {t.authPages.noAccount}{" "}
          <Suspense fallback={null}>
            <AuthSwitchLink page="register" label={t.common.registerAction} />
          </Suspense>
        </>
      }
    >
      <Suspense fallback={<p className="text-sm text-stone-600">{t.common.loading}</p>}>
        <LoginForm />
      </Suspense>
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
        <>
          {t.authPages.haveAccount}{" "}
          <Suspense fallback={null}>
            <AuthSwitchLink page="login" label={t.common.loginAction} />
          </Suspense>
        </>
      }
    >
      <Suspense fallback={<p className="text-sm text-stone-600">{t.common.loading}</p>}>
        <RegisterForm />
      </Suspense>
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
      <Suspense fallback={<p className="text-sm text-stone-600">{t.common.loading}</p>}>
        <LoginForm variant="admin" />
      </Suspense>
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
      <Suspense fallback={<p className="text-sm text-stone-600">{t.common.loading}</p>}>
        <RegisterForm variant="admin" />
      </Suspense>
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
