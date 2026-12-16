"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";

import { FormField, fieldErrorProps } from "@/components/auth/form-field";
import { OtpVerify } from "@/components/auth/otp-verify";
import { RoleSelect } from "@/components/auth/role-select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/lib/auth/auth-context";
import { homeRouteForRole } from "@/lib/auth/session";
import { PUBLIC_ROLES, ROLES } from "@/lib/constants/roles";
import { maskIdentifier } from "@/lib/utils/format";
import { useLanguage } from "@/lib/i18n/language-context";
import { useToast } from "@/lib/toast/toast-context";
import {
  createOtpLoginPhoneSchema,
  type OtpLoginPhoneFormInput,
  type OtpLoginPhoneFormValues,
} from "@/lib/auth/validation";
import type { OtpPurpose, RegisterableRole, VerifyOtpResponse } from "@/types/auth";
import { routes } from "@/lib/constants/routes";
import Link from "next/link";

/**
 * Standalone OTP page: /verify-otp?purpose=login|register&phone=01…
 * (registration redirects here when the backend asks for phone
 * verification). Without a phone in the URL it asks for one first;
 * the code itself is only ever sent/verified through the real API.
 */
export function VerifyOtpForm() {
  const router = useRouter();
  const { language, t } = useLanguage();
  const toast = useToast();
  const { refresh } = useAuth();
  const searchParams = useSearchParams();
  const purpose: OtpPurpose = searchParams.get("purpose") === "register" ? "REGISTER" : "LOGIN";
  const [phone, setPhone] = useState<string | undefined>(
    () => searchParams.get("phone") ?? undefined,
  );
  // Same phone may hold both accounts; role scopes the OTP lookup.
  const [role, setRole] = useState<string>(() => {
    const fromUrl = searchParams.get("role");
    return (PUBLIC_ROLES as readonly string[]).includes(fromUrl ?? "")
      ? (fromUrl as RegisterableRole)
      : "";
  });

  const phoneForm = useForm<OtpLoginPhoneFormInput, unknown, OtpLoginPhoneFormValues>({
    resolver: zodResolver(useMemo(() => createOtpLoginPhoneSchema(language), [language])),
    defaultValues: { phone: "", role: "" },
  });

  useEffect(() => {
    phoneForm.clearErrors();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language]);

  const [approvalPending, setApprovalPending] = useState(false);

  const onVerified = async (response: VerifyOtpResponse) => {
    if (!("user" in response)) {
      // Owner-approval gate (user rule, 2026-12-13): the request is
      // now with the business owner — popup + pending state, never
      // the employee dashboard until the owner approves.
      toast.info(t.authForm.employeeApprovalPending);
      setApprovalPending(true);
      return;
    }
    toast.success(purpose === "REGISTER" ? t.authForm.accountCreated : t.authForm.loginSuccess);
    await refresh();
    router.push(homeRouteForRole(response.user.role));
    router.refresh();
  };

  // Employee registration: OTP was sent to the BUSINESS phone/email.
  const channel = searchParams.get("channel");
  const isEmployeeRegister = purpose === "REGISTER" && role === ROLES.EMPLOYEE;
  const maskedPhone = phone ? maskIdentifier(phone) : "";
  const businessOtpText =
    isEmployeeRegister && channel === "businessEmail"
      ? {
          sentToText: t.authForm.employeeCodeSentToBusinessEmail(maskedPhone),
          newCodeSentText: t.authForm.employeeNewCodeSentToBusinessEmail(maskedPhone),
          previewText: (code: string) =>
            t.authForm.employeeLocalOtpPreviewBusinessEmail(code, maskedPhone),
        }
      : isEmployeeRegister
        ? {
            sentToText: t.authForm.employeeCodeSentToBusinessPhone(maskedPhone),
            newCodeSentText: t.authForm.employeeNewCodeSentToBusinessPhone(maskedPhone),
            previewText: (code: string) =>
              t.authForm.employeeLocalOtpPreviewBusinessPhone(code, maskedPhone),
          }
        : {};

  if (approvalPending) {
    return (
      <div className="space-y-3">
        <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-3 text-sm text-amber-900">
          <span
            aria-hidden="true"
            className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-amber-500 to-orange-600 text-white"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7v5l3 2" />
            </svg>
          </span>
          <div>
            <p className="font-bold">{t.authForm.employeeApprovalPendingTitle}</p>
            <p className="mt-1">{t.authForm.employeeApprovalPendingDescription}</p>
          </div>
        </div>
        <p className="text-xs text-stone-500">{t.authForm.employeeApprovalCheckNote}</p>
        <Link
          href={routes.auth.login}
          className="block rounded-lg bg-gradient-to-r from-emerald-700 to-teal-600 px-4 py-2.5 text-center text-sm font-semibold text-white shadow-sm transition hover:opacity-95"
        >
          {t.common.loginAction}
        </Link>
      </div>
    );
  }

  if (phone) {
    return (
      <div className="space-y-4">
        {purpose === "LOGIN" ? (
          <RoleSelect
          includeDynamicRoles
            id="verify-role"
            label={t.authForm.loggingInAs}
            value={role}
            className="py-2.5"
            onChange={setRole}
          />
        ) : null}
        <OtpVerify
          phone={phone}
          purpose={purpose}
          role={role || undefined}
          roleSelectId="verify-role"
          {...businessOtpText}
          onVerified={(response) => void onVerified(response)}
        />
        <button
          type="button"
          onClick={() => setPhone(undefined)}
          className="w-full text-center text-sm font-medium text-stone-600 transition hover:text-stone-900"
        >
          {t.authForm.useAnotherNumber}
        </button>
      </div>
    );
  }

  const errors = phoneForm.formState.errors;
  return (
    <form
      noValidate
      onSubmit={phoneForm.handleSubmit(
        (values) => {
          // Public schema yields ক্রেতা/ব্যবসায়ী/কর্মচারী here.
          setRole(values.role as RegisterableRole);
          setPhone(values.phone);
        },
        (formErrors) => {
          if (formErrors.role) document.getElementById("verify-role")?.focus();
        },
      )}
      className="space-y-4"
    >
      {purpose === "LOGIN" ? (
        <RoleSelect
          includeDynamicRoles
          id="verify-role"
          label={t.authForm.loggingInAs}
          value={role}
          className="py-2.5"
          error={errors.role?.message}
          onChange={(next) => {
            setRole(next);
            phoneForm.setValue("role", next, { shouldValidate: true });
          }}
        />
      ) : null}
      <FormField
        id="phone"
        label={t.authForm.phone}
        hint={t.authForm.verifyPhoneHint}
        error={errors.phone?.message}
      >
        <Input
          id="phone"
          type="tel"
          inputMode="numeric"
          autoComplete="tel"
          placeholder="01XXXXXXXXX"
          className="py-2.5"
          {...fieldErrorProps("phone", errors.phone?.message)}
          {...phoneForm.register("phone")}
        />
      </FormField>
      <Button type="submit" className="w-full py-3 text-base">
        {t.authForm.continue}
      </Button>
    </form>
  );
}
