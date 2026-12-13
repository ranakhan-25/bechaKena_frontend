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
import type { AuthResponse, OtpPurpose, RegisterableRole } from "@/types/auth";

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
  const [role, setRole] = useState<RegisterableRole | "">(() => {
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

  const onVerified = async (response: AuthResponse) => {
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

  if (phone) {
    return (
      <div className="space-y-4">
        {purpose === "LOGIN" ? (
          <RoleSelect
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
