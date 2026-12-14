"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";

import { FormField, fieldErrorProps } from "@/components/auth/form-field";
import { OtpInput } from "@/components/auth/otp-input";
import { PasswordInput } from "@/components/auth/password-input";
import { RoleSelect } from "@/components/auth/role-select";
import { Button } from "@/components/ui/button";
import { buttonClassName } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authApi, authErrorMessage } from "@/lib/api/auth-api";
import { useLanguage } from "@/lib/i18n/language-context";
import { useToast } from "@/lib/toast/toast-context";
import {
  createForgotPasswordSchema,
  createResetPasswordSchema,
  type ForgotPasswordFormInput,
  type ForgotPasswordFormValues,
  type ResetPasswordFormInput,
  type ResetPasswordFormValues,
} from "@/lib/auth/validation";
import { routes } from "@/lib/constants/routes";
import type { RegisterableRole } from "@/types/auth";

/**
 * Forgot password, one page, two steps:
 * 1) mobile/email -> OTP sent   2) OTP + new password -> reset.
 * Nothing succeeds silently: every step is a real API call and failures
 * show an honest Bangla error.
 */
export function ForgotPasswordForm() {
  const { language, t, formatNumber } = useLanguage();
  const toast = useToast();
  const [identifier, setIdentifier] = useState<string>();
  const [role, setRole] = useState<string>("");
  const [done, setDone] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [resending, setResending] = useState(false);

  const requestForm = useForm<ForgotPasswordFormInput, unknown, ForgotPasswordFormValues>({
    resolver: zodResolver(useMemo(() => createForgotPasswordSchema(language), [language])),
    defaultValues: { identifier: "", role: "" },
  });
  const resetForm = useForm<ResetPasswordFormInput, unknown, ResetPasswordFormValues>({
    resolver: zodResolver(useMemo(() => createResetPasswordSchema(language), [language])),
    defaultValues: { otp: "", newPassword: "", confirmPassword: "", role: "" },
  });

  useEffect(() => {
    requestForm.clearErrors();
    resetForm.clearErrors();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language]);

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = window.setInterval(() => setCountdown((value) => Math.max(value - 1, 0)), 1000);
    return () => window.clearInterval(timer);
  }, [countdown]);

  const requestOtp = async (values: ForgotPasswordFormValues) => {
    try {
      const response = await authApi.forgotPassword(values);
      setCountdown(response.resendAfterSeconds || 60);
      setIdentifier(values.identifier);
      setRole(values.role);
      resetForm.setValue("role", values.role);
      if (response.previewCode) {
        toast.info(t.authForm.localOtpPreview(response.previewCode));
      } else {
        toast.success(t.authForm.otpSent);
      }
    } catch (error) {
      toast.error(authErrorMessage(error, language));
    }
  };

  const resend = async () => {
    if (!identifier) return;
    setResending(true);
    try {
      const response = await authApi.forgotPassword({ identifier, role: role as RegisterableRole });
      setCountdown(response.resendAfterSeconds || 60);
      if (response.previewCode) {
        toast.info(t.authForm.localOtpPreview(response.previewCode));
      } else {
        toast.success(t.authForm.newCodeSent);
      }
    } catch (error) {
      toast.error(authErrorMessage(error, language));
    } finally {
      setResending(false);
    }
  };

  const resetPassword = async (values: ResetPasswordFormValues) => {
    if (!identifier) return;
    try {
      await authApi.resetPassword({
        identifier,
        otp: values.otp,
        newPassword: values.newPassword,
        role: values.role,
      });
      setDone(true);
      toast.success(t.authForm.passwordChanged);
    } catch (error) {
      toast.error(authErrorMessage(error, language));
    }
  };

  if (done) {
    return (
      <div className="space-y-4">
        <p className="text-center text-sm text-stone-600">{t.authForm.passwordChanged}</p>
        <Link
          href={routes.auth.login}
          className={buttonClassName("primary", "w-full py-3 text-base")}
        >
          {t.common.loginAction}
        </Link>
      </div>
    );
  }

  if (!identifier) {
    const errors = requestForm.formState.errors;
    return (
      <form
        noValidate
        onSubmit={requestForm.handleSubmit(requestOtp, (formErrors) => {
          if (formErrors.role) document.getElementById("forgot-role")?.focus();
        })}
        className="space-y-4"
      >
        <RoleSelect
          includeDynamicRoles
          id="forgot-role"
          label={t.authForm.accountRole}
          value={role}
          className="py-2.5"
          error={errors.role?.message}
          onChange={(next) => {
            setRole(next);
            requestForm.setValue("role", next, { shouldValidate: true });
          }}
        />
        <FormField
          id="identifier"
          label={t.authForm.identifier}
          hint={t.authForm.forgotIdentifierHint}
          error={errors.identifier?.message}
        >
          <Input
            id="identifier"
            autoComplete="username"
            placeholder={t.authForm.identifierPlaceholder}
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
          {requestForm.formState.isSubmitting ? t.authForm.sendingCode : t.authForm.sendOtp}
        </Button>
      </form>
    );
  }

  const errors = resetForm.formState.errors;
  return (
    <form noValidate onSubmit={resetForm.handleSubmit(resetPassword)} className="space-y-4">
      <p className="text-sm text-stone-600">{t.authForm.resetCodeFor(identifier)}</p>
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
        label={t.authForm.newPassword}
        hint={t.authForm.passwordHint}
        error={errors.newPassword?.message}
      >
        <PasswordInput
          id="newPassword"
          autoComplete="new-password"
          placeholder={t.authForm.newPassword}
          {...fieldErrorProps("newPassword", errors.newPassword?.message)}
          {...resetForm.register("newPassword")}
        />
      </FormField>
      <FormField
        id="confirmPassword"
        label={t.authForm.confirmNewPassword}
        error={errors.confirmPassword?.message}
      >
        <PasswordInput
          id="confirmPassword"
          autoComplete="new-password"
          placeholder={t.authForm.confirmNewPasswordPlaceholder}
          {...fieldErrorProps("confirmPassword", errors.confirmPassword?.message)}
          {...resetForm.register("confirmPassword")}
        />
      </FormField>
      <Button
        type="submit"
        className="w-full py-3 text-base"
        disabled={resetForm.formState.isSubmitting}
      >
        {resetForm.formState.isSubmitting ? t.authForm.changingPassword : t.authForm.changePassword}
      </Button>
      <p className="text-center text-sm text-stone-600">
        {t.authForm.noCode}{" "}
        {countdown > 0 ? (
          <span className="font-medium text-stone-500">
            {t.authForm.resendIn(formatNumber(countdown))}
          </span>
        ) : (
          <button
            type="button"
            disabled={resending}
            onClick={() => void resend()}
            className="font-semibold text-emerald-700 transition hover:text-emerald-900 disabled:opacity-50"
          >
            {resending ? t.authForm.sending : t.authForm.resendCode}
          </button>
        )}
      </p>
      <button
        type="button"
        onClick={() => setIdentifier(undefined)}
        className="w-full text-center text-sm font-medium text-stone-600 transition hover:text-stone-900"
      >
        {t.authForm.useAnotherIdentifier}
      </button>
    </form>
  );
}
