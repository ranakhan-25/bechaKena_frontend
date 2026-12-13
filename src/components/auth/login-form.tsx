"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { AuthAlert } from "@/components/auth/auth-shell";
import { FormField, fieldErrorProps } from "@/components/auth/form-field";
import { OtpVerify } from "@/components/auth/otp-verify";
import { PasswordInput } from "@/components/auth/password-input";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authApi, authErrorMessage } from "@/lib/api/auth";
import { homeRouteForRole } from "@/lib/auth/session";
import {
  loginSchema,
  otpLoginPhoneSchema,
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
  const [method, setMethod] = useState<LoginMethod>("password");
  const [formError, setFormError] = useState<string>();
  const [otpPhone, setOtpPhone] = useState<string>();
  const [otpCountdown, setOtpCountdown] = useState(0);

  const passwordForm = useForm<LoginFormInput, unknown, LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { identifier: "", password: "" },
  });
  const phoneForm = useForm<OtpLoginPhoneFormInput, unknown, OtpLoginPhoneFormValues>({
    resolver: zodResolver(otpLoginPhoneSchema),
    defaultValues: { phone: "" },
  });

  const onLoggedIn = (response: AuthResponse) => {
    router.push(homeRouteForRole(response.user.role));
    router.refresh();
  };

  const submitPassword = async (values: LoginFormValues) => {
    setFormError(undefined);
    try {
      onLoggedIn(await authApi.login(values));
    } catch (error) {
      setFormError(authErrorMessage(error));
    }
  };

  const submitPhone = async (values: OtpLoginPhoneFormValues) => {
    setFormError(undefined);
    try {
      const response = await authApi.sendOtp({ phone: values.phone, purpose: "LOGIN" });
      setOtpCountdown(response.resendAfterSeconds || 60);
      setOtpPhone(values.phone);
    } catch (error) {
      setFormError(authErrorMessage(error));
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
        aria-label="লগইনের মাধ্যম"
        className="grid grid-cols-2 rounded-lg bg-stone-100 p-1"
      >
        {(
          [
            { value: "password", label: "পাসওয়ার্ড দিয়ে" },
            { value: "otp", label: "OTP দিয়ে" },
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

      <div className="mt-6">
        {formError ? (
          <div className="mb-4">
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
              label="মোবাইল নম্বর বা ইমেইল"
              error={passwordForm.formState.errors.identifier?.message}
            >
              <Input
                id="identifier"
                autoComplete="username"
                placeholder="01XXXXXXXXX অথবা you@example.com"
                className="py-2.5"
                {...fieldErrorProps("identifier", passwordForm.formState.errors.identifier?.message)}
                {...passwordForm.register("identifier")}
              />
            </FormField>
            <FormField
              id="password"
              label="পাসওয়ার্ড"
              error={passwordForm.formState.errors.password?.message}
            >
              <PasswordInput
                id="password"
                autoComplete="current-password"
                placeholder="আপনার পাসওয়ার্ড"
                {...fieldErrorProps("password", passwordForm.formState.errors.password?.message)}
                {...passwordForm.register("password")}
              />
            </FormField>
            <div className="text-right">
              <Link
                href={routes.auth.forgotPassword}
                className="text-sm font-medium text-emerald-700 transition hover:text-emerald-900"
              >
                পাসওয়ার্ড ভুলে গেছেন?
              </Link>
            </div>
            <Button
              type="submit"
              className="w-full py-3 text-base"
              disabled={passwordForm.formState.isSubmitting}
            >
              {passwordForm.formState.isSubmitting ? "লগইন করা হচ্ছে…" : "লগইন করুন"}
            </Button>
          </form>
        ) : otpPhone ? (
          <div className="space-y-4">
            <OtpVerify
              phone={otpPhone}
              purpose="LOGIN"
              initialCountdown={otpCountdown}
              submitLabel="যাচাই করে লগইন করুন"
              onVerified={onLoggedIn}
            />
            <button
              type="button"
              onClick={() => setOtpPhone(undefined)}
              className="w-full text-center text-sm font-medium text-stone-600 transition hover:text-stone-900"
            >
              অন্য নম্বর ব্যবহার করুন
            </button>
          </div>
        ) : (
          <form noValidate onSubmit={phoneForm.handleSubmit(submitPhone)} className="space-y-4">
            <FormField
              id="phone"
              label="মোবাইল নম্বর"
              hint="এই নম্বরে ৬ সংখ্যার OTP কোড পাঠানো হবে।"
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
              {phoneForm.formState.isSubmitting ? "কোড পাঠানো হচ্ছে…" : "OTP কোড পাঠান"}
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
