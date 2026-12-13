"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";

import { AuthAlert } from "@/components/auth/auth-shell";
import { FormField, fieldErrorProps } from "@/components/auth/form-field";
import { GoogleAuthButton } from "@/components/auth/google-auth-button";
import { OtpVerify } from "@/components/auth/otp-verify";
import { PasswordInput } from "@/components/auth/password-input";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authApi, authErrorMessage } from "@/lib/api/auth";
import { homeRouteForRole } from "@/lib/auth/session";
import { useLanguage } from "@/lib/i18n/language-context";
import {
  createLoginSchema,
  createOtpLoginPhoneSchema,
  type LoginFormInput,
  type LoginFormValues,
  type OtpLoginPhoneFormInput,
  type OtpLoginPhoneFormValues,
} from "@/lib/auth/validation";
import { routes } from "@/lib/constants/routes";
import { cn } from "@/lib/utils/cn";
import type { AuthResponse } from "@/types/auth";

type LoginMethod = "password" | "otp";

export function LoginForm() {
  const router = useRouter();
  const { language, t } = useLanguage();
  const [method, setMethod] = useState<LoginMethod>("password");
  const [formError, setFormError] = useState<string>();
  const [otpPhone, setOtpPhone] = useState<string>();
  const [otpCountdown, setOtpCountdown] = useState(0);

  const passwordForm = useForm<LoginFormInput, unknown, LoginFormValues>({
    resolver: zodResolver(useMemo(() => createLoginSchema(language), [language])),
    defaultValues: { identifier: "", password: "" },
  });
  const phoneForm = useForm<OtpLoginPhoneFormInput, unknown, OtpLoginPhoneFormValues>({
    resolver: zodResolver(useMemo(() => createOtpLoginPhoneSchema(language), [language])),
    defaultValues: { phone: "" },
  });

  // Validation messages follow the language toggle.
  useEffect(() => {
    passwordForm.clearErrors();
    phoneForm.clearErrors();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language]);

  const onLoggedIn = (response: AuthResponse) => {
    router.push(homeRouteForRole(response.user.role));
    router.refresh();
  };

  const submitPassword = async (values: LoginFormValues) => {
    setFormError(undefined);
    try {
      onLoggedIn(await authApi.login(values));
    } catch (error) {
      setFormError(authErrorMessage(error, language));
    }
  };

  const submitPhone = async (values: OtpLoginPhoneFormValues) => {
    setFormError(undefined);
    try {
      const response = await authApi.sendOtp({ phone: values.phone, purpose: "LOGIN" });
      setOtpCountdown(response.resendAfterSeconds || 60);
      setOtpPhone(values.phone);
    } catch (error) {
      setFormError(authErrorMessage(error, language));
    }
  };

  const switchMethod = (next: LoginMethod) => {
    setMethod(next);
    setFormError(undefined);
    setOtpPhone(undefined);
  };

  return (
    <div>
      <div
        role="tablist"
        aria-label={t.authForm.loginMethod}
        className="grid grid-cols-2 rounded-lg bg-stone-100 p-1"
      >
        {(
          [
            { value: "password", label: t.authForm.withPassword },
            { value: "otp", label: t.authForm.withOtp },
          ] as const
        ).map((tab) => (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={method === tab.value}
            onClick={() => switchMethod(tab.value)}
            className={cn(
              "rounded-md px-3 py-2 text-sm font-semibold transition",
              method === tab.value
                ? "bg-white text-emerald-800 shadow-sm"
                : "text-stone-600 hover:text-stone-900",
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="mt-4">
        {formError ? (
          <div className="mb-3">
            <AuthAlert kind="error" message={formError} />
          </div>
        ) : null}

        {method === "password" ? (
          <form
            noValidate
            onSubmit={passwordForm.handleSubmit(submitPassword)}
            className="space-y-4"
          >
            <FormField
              id="identifier"
              label={t.authForm.identifier}
              error={passwordForm.formState.errors.identifier?.message}
            >
              <Input
                id="identifier"
                autoComplete="username"
                placeholder={t.authForm.identifierPlaceholder}
                className="py-2.5"
                {...fieldErrorProps(
                  "identifier",
                  passwordForm.formState.errors.identifier?.message,
                )}
                {...passwordForm.register("identifier")}
              />
            </FormField>
            <FormField
              id="password"
              label={t.authForm.password}
              error={passwordForm.formState.errors.password?.message}
            >
              <PasswordInput
                id="password"
                autoComplete="current-password"
                placeholder={t.authForm.yourPassword}
                {...fieldErrorProps("password", passwordForm.formState.errors.password?.message)}
                {...passwordForm.register("password")}
              />
            </FormField>
            <div className="text-right">
              <Link
                href={routes.auth.forgotPassword}
                className="text-sm font-medium text-emerald-700 transition hover:text-emerald-900"
              >
                {t.authForm.forgotPassword}
              </Link>
            </div>
            <Button
              type="submit"
              className="w-full py-3 text-base"
              disabled={passwordForm.formState.isSubmitting}
            >
              {passwordForm.formState.isSubmitting ? t.authForm.loggingIn : t.common.loginAction}
            </Button>
          </form>
        ) : otpPhone ? (
          <div className="space-y-4">
            <OtpVerify
              phone={otpPhone}
              purpose="LOGIN"
              initialCountdown={otpCountdown}
              submitLabel={t.authForm.verifyAndLogin}
              onVerified={onLoggedIn}
            />
            <button
              type="button"
              onClick={() => setOtpPhone(undefined)}
              className="w-full text-center text-sm font-medium text-stone-600 transition hover:text-stone-900"
            >
              {t.authForm.useAnotherNumber}
            </button>
          </div>
        ) : (
          <form noValidate onSubmit={phoneForm.handleSubmit(submitPhone)} className="space-y-4">
            <FormField
              id="phone"
              label={t.authForm.phone}
              hint={t.authForm.otpPhoneHint}
              error={phoneForm.formState.errors.phone?.message}
            >
              <Input
                id="phone"
                type="tel"
                inputMode="numeric"
                autoComplete="tel"
                placeholder="01XXXXXXXXX"
                className="py-2.5"
                {...fieldErrorProps("phone", phoneForm.formState.errors.phone?.message)}
                {...phoneForm.register("phone")}
              />
            </FormField>
            <Button
              type="submit"
              className="w-full py-3 text-base"
              disabled={phoneForm.formState.isSubmitting}
            >
              {phoneForm.formState.isSubmitting ? t.authForm.sendingCode : t.authForm.sendOtp}
            </Button>
          </form>
        )}
      </div>

      <div className="mt-4">
        <GoogleAuthButton />
      </div>
    </div>
  );
}
