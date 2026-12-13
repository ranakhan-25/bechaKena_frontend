"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";

import { AuthAlert } from "@/components/auth/auth-shell";
import { FormField, fieldErrorProps } from "@/components/auth/form-field";
import { OtpInput } from "@/components/auth/otp-input";
import { PasswordInput } from "@/components/auth/password-input";
import { Button } from "@/components/ui/button";
import { buttonClassName } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authApi, authErrorMessage } from "@/lib/api/auth";
import {
  forgotPasswordSchema,
  resetPasswordSchema,
  type ForgotPasswordFormInput,
  type ForgotPasswordFormValues,
  type ResetPasswordFormInput,
  type ResetPasswordFormValues,
} from "@/lib/auth/validation";
import { routes } from "@/lib/constants/routes";

const banglaDigits = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
const toBanglaNumber = (value: number) =>
  String(value).replace(/\d/g, (digit) => banglaDigits[Number(digit)]);

/**
 * Forgot password, one page, two steps:
 * 1) mobile/email -> OTP sent   2) OTP + new password -> reset.
 * Nothing succeeds silently: every step is a real API call and failures
 * show an honest Bangla error.
 */
export function ForgotPasswordForm() {
  const [identifier, setIdentifier] = useState<string>();
  const [done, setDone] = useState(false);
  const [formError, setFormError] = useState<string>();
  const [notice, setNotice] = useState<string>();
  const [countdown, setCountdown] = useState(0);
  const [resending, setResending] = useState(false);

  const requestForm = useForm<ForgotPasswordFormInput, unknown, ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { identifier: "" },
  });
  const resetForm = useForm<ResetPasswordFormInput, unknown, ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { otp: "", newPassword: "", confirmPassword: "" },
  });

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = window.setInterval(() => setCountdown((value) => Math.max(value - 1, 0)), 1000);
    return () => window.clearInterval(timer);
  }, [countdown]);

  const requestOtp = async (values: ForgotPasswordFormValues) => {
    setFormError(undefined);
    try {
      const response = await authApi.forgotPassword(values);
      setCountdown(response.resendAfterSeconds || 60);
      setIdentifier(values.identifier);
    } catch (error) {
      setFormError(authErrorMessage(error));
    }
  };

  const resend = async () => {
    if (!identifier) return;
    setFormError(undefined);
    setNotice(undefined);
    setResending(true);
    try {
      const response = await authApi.forgotPassword({ identifier });
      setCountdown(response.resendAfterSeconds || 60);
      setNotice("নতুন OTP কোড পাঠানো হয়েছে।");
    } catch (error) {
      setFormError(authErrorMessage(error));
    } finally {
      setResending(false);
    }
  };

  const resetPassword = async (values: ResetPasswordFormValues) => {
    if (!identifier) return;
    setFormError(undefined);
    try {
      await authApi.resetPassword({
        identifier,
        otp: values.otp,
        newPassword: values.newPassword,
      });
      setDone(true);
    } catch (error) {
      setFormError(authErrorMessage(error));
    }
  };

  if (done) {
    return (
      <div className="space-y-4">
        <AuthAlert kind="success" message="পাসওয়ার্ড বদলানো হয়েছে। এখন নতুন পাসওয়ার্ড দিয়ে লগইন করুন।" />
        <Link href={routes.auth.login} className={buttonClassName("primary", "w-full py-3 text-base")}>
          লগইন করুন
        </Link>
      </div>
    );
  }

  if (!identifier) {
    const errors = requestForm.formState.errors;
    return (
      <form noValidate onSubmit={requestForm.handleSubmit(requestOtp)} className="space-y-4">
        {formError ? <AuthAlert kind="error" message={formError} /> : null}
        <FormField
          id="identifier"
          label="মোবাইল নম্বর বা ইমেইল"
          hint="আপনার অ্যাকাউন্টের নম্বর/ইমেইলে OTP কোড পাঠানো হবে।"
          error={errors.identifier?.message}
        >
          <Input
            id="identifier"
            autoComplete="username"
            placeholder="01XXXXXXXXX অথবা you@example.com"
            className="py-2.5"
            {...fieldErrorProps("identifier", errors.identifier?.message)}
            {...requestForm.register("identifier")}
          />
        </FormField>
        <Button
          type="submit"
          className="w-full py-3 text-base"
          disabled={requestForm.formState.isSubmitting}
        >
          {requestForm.formState.isSubmitting ? "কোড পাঠানো হচ্ছে…" : "OTP কোড পাঠান"}
        </Button>
      </form>
    );
  }

  const errors = resetForm.formState.errors;
  return (
    <form noValidate onSubmit={resetForm.handleSubmit(resetPassword)} className="space-y-4">
      <p className="text-sm text-stone-600">
        <span className="font-semibold text-stone-800">{identifier}</span>-এ পাঠানো কোড ও নতুন
        পাসওয়ার্ড দিন।
      </p>
      {formError ? <AuthAlert kind="error" message={formError} /> : null}
      {notice ? <AuthAlert kind="success" message={notice} /> : null}
      <Controller
        control={resetForm.control}
        name="otp"
        render={({ field }) => (
          <OtpInput
            id="otp"
            value={field.value}
            onChange={field.onChange}
            disabled={resetForm.formState.isSubmitting}
            error={errors.otp?.message}
          />
        )}
      />
      <FormField
        id="newPassword"
        label="নতুন পাসওয়ার্ড"
        hint="কমপক্ষে ৮ অক্ষর।"
        error={errors.newPassword?.message}
      >
        <PasswordInput
          id="newPassword"
          autoComplete="new-password"
          placeholder="নতুন পাসওয়ার্ড"
          {...fieldErrorProps("newPassword", errors.newPassword?.message)}
          {...resetForm.register("newPassword")}
        />
      </FormField>
      <FormField id="confirmPassword" label="নতুন পাসওয়ার্ড আবার দিন" error={errors.confirmPassword?.message}>
        <PasswordInput
          id="confirmPassword"
          autoComplete="new-password"
          placeholder="নতুন পাসওয়ার্ডটি আবার লিখুন"
          {...fieldErrorProps("confirmPassword", errors.confirmPassword?.message)}
          {...resetForm.register("confirmPassword")}
        />
      </FormField>
      <Button
        type="submit"
        className="w-full py-3 text-base"
        disabled={resetForm.formState.isSubmitting}
      >
        {resetForm.formState.isSubmitting ? "পাসওয়ার্ড বদলানো হচ্ছে…" : "পাসওয়ার্ড বদলান"}
      </Button>
      <p className="text-center text-sm text-stone-600">
        কোড পাননি?{" "}
        {countdown > 0 ? (
          <span className="font-medium text-stone-500">
            {toBanglaNumber(countdown)} সেকেন্ড পরে আবার পাঠাতে পারবেন
          </span>
        ) : (
          <button
            type="button"
            disabled={resending}
            onClick={() => void resend()}
            className="font-semibold text-emerald-700 transition hover:text-emerald-900 disabled:opacity-50"
          >
            {resending ? "পাঠানো হচ্ছে…" : "আবার কোড পাঠান"}
          </button>
        )}
      </p>
      <button
        type="button"
        onClick={() => {
          setIdentifier(undefined);
          setFormError(undefined);
          setNotice(undefined);
        }}
        className="w-full text-center text-sm font-medium text-stone-600 transition hover:text-stone-900"
      >
        অন্য নম্বর/ইমেইল ব্যবহার করুন
      </button>
    </form>
  );
}
