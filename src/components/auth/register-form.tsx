"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";

import { AuthAlert } from "@/components/auth/auth-shell";
import { FormField, fieldErrorProps } from "@/components/auth/form-field";
import { GoogleAuthButton } from "@/components/auth/google-auth-button";
import { PasswordInput } from "@/components/auth/password-input";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { authApi, authErrorMessage } from "@/lib/api/auth";
import { homeRouteForRole } from "@/lib/auth/session";
import { useLanguage } from "@/lib/i18n/language-context";
import {
  createRegisterSchema,
  type RegisterFormInput,
  type RegisterFormValues,
} from "@/lib/auth/validation";
import { ROLES } from "@/lib/constants/roles";
import { routes } from "@/lib/constants/routes";

/**
 * Self-registration: customer or business owner only, chosen from a
 * single select (user rule, 2026-12-13 — no role cards). ADMIN can
 * never register (project-owner rule) and is not offered here.
 * Compact two-column layout on desktop, one column on mobile.
 */

export function RegisterForm() {
  const router = useRouter();
  const { language, t } = useLanguage();
  const [formError, setFormError] = useState<string>();
  const form = useForm<RegisterFormInput, unknown, RegisterFormValues>({
    resolver: zodResolver(useMemo(() => createRegisterSchema(language), [language])),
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

  useEffect(() => {
    form.clearErrors();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language]);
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
      setFormError(authErrorMessage(error, language));
    }
  };

  return (
    <div className="space-y-3.5">
      <form noValidate onSubmit={form.handleSubmit(submit)} className="space-y-3.5">
        {formError ? <AuthAlert kind="error" message={formError} /> : null}

        <div className="grid gap-3 sm:grid-cols-2">
          <FormField id="role" label={t.authForm.joiningAs} error={errors.role?.message}>
            <Select
              id="role"
              className="py-2"
              {...fieldErrorProps("role", errors.role?.message)}
              {...form.register("role")}
            >
              <option value={ROLES.CUSTOMER}>{t.authForm.customer}</option>
              <option value={ROLES.SHOPKEEPER}>{t.authForm.businessOwner}</option>
            </Select>
          </FormField>
          <FormField id="name" label={t.authForm.yourName} error={errors.name?.message}>
            <Input
              id="name"
              autoComplete="name"
              placeholder={t.authForm.fullNamePlaceholder}
              className="py-2"
              {...fieldErrorProps("name", errors.name?.message)}
              {...form.register("name")}
            />
          </FormField>
          <FormField id="phone" label={t.authForm.phone} error={errors.phone?.message}>
            <Input
              id="phone"
              type="tel"
              inputMode="numeric"
              autoComplete="tel"
              placeholder="01XXXXXXXXX"
              className="py-2"
              {...fieldErrorProps("phone", errors.phone?.message)}
              {...form.register("phone")}
            />
          </FormField>
          <FormField id="email" label={t.authForm.email} error={errors.email?.message}>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              className="py-2"
              {...fieldErrorProps("email", errors.email?.message)}
              {...form.register("email")}
            />
          </FormField>
          <FormField
            id="password"
            label={t.authForm.password}
            hint={t.authForm.passwordHint}
            error={errors.password?.message}
          >
            <PasswordInput
              id="password"
              autoComplete="new-password"
              placeholder={t.authForm.newPassword}
              {...fieldErrorProps("password", errors.password?.message)}
              {...form.register("password")}
            />
          </FormField>
          <FormField
            id="confirmPassword"
            label={t.authForm.confirmPassword}
            error={errors.confirmPassword?.message}
          >
            <PasswordInput
              id="confirmPassword"
              autoComplete="new-password"
              placeholder={t.authForm.confirmPasswordPlaceholder}
              {...fieldErrorProps("confirmPassword", errors.confirmPassword?.message)}
              {...form.register("confirmPassword")}
            />
          </FormField>
        </div>

        <Button
          type="submit"
          className="w-full bg-gradient-to-r from-emerald-700 to-teal-600 py-2.5 text-base hover:from-emerald-800 hover:to-teal-700"
          disabled={form.formState.isSubmitting}
        >
          {form.formState.isSubmitting ? t.authForm.creatingAccount : t.common.registerAction}
        </Button>
      </form>

      <GoogleAuthButton role={selectedRole} />
    </div>
  );
}
