"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";

import { AuthAlert } from "@/components/auth/auth-shell";
import { FormField, fieldErrorProps } from "@/components/auth/form-field";
import { PasswordInput } from "@/components/auth/password-input";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authApi, authErrorMessage } from "@/lib/api/auth";
import { homeRouteForRole } from "@/lib/auth/session";
import {
  registerSchema,
  type RegisterFormInput,
  type RegisterFormValues,
} from "@/lib/auth/validation";
import { ROLES } from "@/lib/constants/roles";
import { routes } from "@/lib/constants/routes";
import { cn } from "@/lib/utils/cn";

/**
 * Self-registration: customer or shopkeeper only. ADMIN can never
 * register (project-owner rule) and is not offered here.
 */
const roleOptions = [
  {
    value: ROLES.CUSTOMER,
    title: "ক্রেতা",
    description: "দোকান থেকে কেনাকাটা ও নিজের হিসাব দেখব",
  },
  {
    value: ROLES.SHOPKEEPER,
    title: "দোকানদার",
    description: "নিজের দোকান খুলে বিক্রি ও হিসাব রাখব",
  },
] as const;

export function RegisterForm() {
  const router = useRouter();
  const [formError, setFormError] = useState<string>();
  const form = useForm<RegisterFormInput, unknown, RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      phone: "",
      email: "",
      password: "",
      confirmPassword: "",
      role: ROLES.CUSTOMER,
    },
  });
  const selectedRole = useWatch({ control: form.control, name: "role" });
  const errors = form.formState.errors;

  const submit = async (values: RegisterFormValues) => {
    setFormError(undefined);
    try {
      const response = await authApi.register({
        name: values.name,
        phone: values.phone,
        email: values.email,
        password: values.password,
        role: values.role,
      });
      if ("otpRequired" in response) {
        router.push(
          `${routes.auth.verifyOtp}?purpose=register&phone=${encodeURIComponent(response.phone)}`,
        );
        return;
      }
      router.push(homeRouteForRole(response.user.role));
      router.refresh();
    } catch (error) {
      setFormError(authErrorMessage(error));
    }
  };

  return (
    <form noValidate onSubmit={form.handleSubmit(submit)} className="space-y-4">
      {formError ? <AuthAlert kind="error" message={formError} /> : null}

      <fieldset>
        <legend className="text-sm font-medium text-stone-700">আপনি কে হিসেবে যোগ দিচ্ছেন?</legend>
        <div className="mt-2 grid grid-cols-2 gap-3">
          {roleOptions.map((option) => (
            <label
              key={option.value}
              className={cn(
                "cursor-pointer rounded-lg border p-3.5 transition",
                selectedRole === option.value
                  ? "border-emerald-600 bg-emerald-50 ring-2 ring-emerald-100"
                  : "border-stone-300 bg-white hover:border-emerald-300",
              )}
            >
              <input
                type="radio"
                value={option.value}
                className="sr-only"
                {...form.register("role")}
              />
              <span className="block font-semibold text-stone-900">{option.title}</span>
              <span className="mt-1 block text-xs leading-relaxed text-stone-600">
                {option.description}
              </span>
            </label>
          ))}
        </div>
        {errors.role?.message ? (
          <p role="alert" className="mt-1.5 text-sm text-red-700">
            {errors.role.message}
          </p>
        ) : null}
      </fieldset>

      <FormField id="name" label="আপনার নাম" error={errors.name?.message}>
        <Input
          id="name"
          autoComplete="name"
          placeholder="পুরো নাম"
          className="py-2.5"
          {...fieldErrorProps("name", errors.name?.message)}
          {...form.register("name")}
        />
      </FormField>
      <FormField id="phone" label="মোবাইল নম্বর" error={errors.phone?.message}>
        <Input
          id="phone"
          type="tel"
          inputMode="numeric"
          autoComplete="tel"
          placeholder="01XXXXXXXXX"
          className="py-2.5"
          {...fieldErrorProps("phone", errors.phone?.message)}
          {...form.register("phone")}
        />
      </FormField>
      <FormField id="email" label="ইমেইল" error={errors.email?.message}>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          className="py-2.5"
          {...fieldErrorProps("email", errors.email?.message)}
          {...form.register("email")}
        />
      </FormField>
      <FormField
        id="password"
        label="পাসওয়ার্ড"
        hint="কমপক্ষে ৮ অক্ষর।"
        error={errors.password?.message}
      >
        <PasswordInput
          id="password"
          autoComplete="new-password"
          placeholder="নতুন পাসওয়ার্ড"
          {...fieldErrorProps("password", errors.password?.message)}
          {...form.register("password")}
        />
      </FormField>
      <FormField id="confirmPassword" label="পাসওয়ার্ড আবার দিন" error={errors.confirmPassword?.message}>
        <PasswordInput
          id="confirmPassword"
          autoComplete="new-password"
          placeholder="পাসওয়ার্ডটি আবার লিখুন"
          {...fieldErrorProps("confirmPassword", errors.confirmPassword?.message)}
          {...form.register("confirmPassword")}
        />
      </FormField>

      <Button type="submit" className="w-full py-3 text-base" disabled={form.formState.isSubmitting}>
        {form.formState.isSubmitting ? "অ্যাকাউন্ট তৈরি হচ্ছে…" : "রেজিস্টার করুন"}
      </Button>
    </form>
  );
}
