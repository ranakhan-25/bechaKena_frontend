"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { AuthAlert } from "@/components/auth/auth-shell";
import { FormField, fieldErrorProps } from "@/components/auth/form-field";
import { OtpVerify } from "@/components/auth/otp-verify";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { homeRouteForRole } from "@/lib/auth/session";
import {
  otpLoginPhoneSchema,
  type OtpLoginPhoneFormInput,
  type OtpLoginPhoneFormValues,
} from "@/lib/auth/validation";
import type { AuthResponse, OtpPurpose } from "@/types/auth";

/**
 * Standalone OTP page: /verify-otp?purpose=login|register&phone=01…
 * (registration redirects here when the backend asks for phone
 * verification). Without a phone in the URL it asks for one first;
 * the code itself is only ever sent/verified through the real API.
 */
export function VerifyOtpForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const purpose: OtpPurpose =
    searchParams.get("purpose") === "register" ? "REGISTER" : "LOGIN";
  const [phone, setPhone] = useState<string | undefined>(
    () => searchParams.get("phone") ?? undefined,
  );
  const [formError, setFormError] = useState<string>();

  const phoneForm = useForm<OtpLoginPhoneFormInput, unknown, OtpLoginPhoneFormValues>({
    resolver: zodResolver(otpLoginPhoneSchema),
    defaultValues: { phone: "" },
  });

  const onVerified = (response: AuthResponse) => {
    router.push(homeRouteForRole(response.user.role));
    router.refresh();
  };

  if (phone) {
    return (
      <div className="space-y-4">
        <OtpVerify phone={phone} purpose={purpose} onVerified={onVerified} />
        <button
          type="button"
          onClick={() => setPhone(undefined)}
          className="w-full text-center text-sm font-medium text-stone-600 transition hover:text-stone-900"
        >
          অন্য নম্বর ব্যবহার করুন
        </button>
      </div>
    );
  }

  const errors = phoneForm.formState.errors;
  return (
    <form
      noValidate
      onSubmit={phoneForm.handleSubmit((values) => {
        setFormError(undefined);
        setPhone(values.phone);
      })}
      className="space-y-4"
    >
      {formError ? <AuthAlert kind="error" message={formError} /> : null}
      <FormField
        id="phone"
        label="মোবাইল নম্বর"
        hint="যে নম্বরে OTP কোড পাঠানো হয়েছে, সেটি দিন। কোড না পেলে পরের ধাপে আবার পাঠাতে পারবেন।"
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
        এগিয়ে যান
      </Button>
    </form>
  );
}
