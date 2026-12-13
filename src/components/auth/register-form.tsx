"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useEffect, useMemo } from "react";
import { useForm, useWatch } from "react-hook-form";

import { FormField, fieldErrorProps } from "@/components/auth/form-field";
import { GoogleAuthButton } from "@/components/auth/google-auth-button";
import { RoleSelect } from "@/components/auth/role-select";
import { PasswordInput } from "@/components/auth/password-input";
import { Button } from "@/components/ui/button";
import { ImageUpload } from "@/components/ui/image-upload";
import { Input } from "@/components/ui/input";
import { authApi, authErrorMessage } from "@/lib/api/auth";
import { useAuth } from "@/lib/auth/auth-context";
import { homeRouteForRole } from "@/lib/auth/session";
import { useLanguage } from "@/lib/i18n/language-context";
import { useToast } from "@/lib/toast/toast-context";
import {
  createRegisterSchema,
  type AuthVariant,
  type RegisterFormInput,
  type RegisterFormValues,
} from "@/lib/auth/validation";
import { ROLES, type Role } from "@/lib/constants/roles";
import { routes } from "@/lib/constants/routes";

/**
 * Self-registration. Public variant (/register): customer or business
 * owner only, chosen from a single select (user rule, 2026-12-13 — no
 * role cards); ADMIN is never offered there. Admin variant
 * (/admin/register, user rule 2026-12-13): same form with the role
 * fixed to ADMIN — no role select, no Google button. Production
 * backend must protect admin registration server-side (see
 * src/types/auth.ts).
 * Compact two-column layout on desktop, one column on mobile.
 * Profile image is OPTIONAL (user rule) — registration works without it.
 */

export function RegisterForm({ variant = "public" }: { variant?: AuthVariant }) {
  const isAdmin = variant === "admin";
  const router = useRouter();
  const { language, t } = useLanguage();
  const toast = useToast();
  const { refresh } = useAuth();
  const form = useForm<RegisterFormInput, unknown, RegisterFormValues>({
    resolver: zodResolver(
      useMemo(() => createRegisterSchema(language, variant), [language, variant]),
    ),
    defaultValues: {
      name: "",
      phone: "",
      email: "",
      password: "",
      confirmPassword: "",
      role: isAdmin ? ROLES.ADMIN : "",
      image: undefined,
    },
  });
  const selectedRole = useWatch({ control: form.control, name: "role" }) as Role | "";
  const selectedImage = useWatch({ control: form.control, name: "image" });
  const enteredName = useWatch({ control: form.control, name: "name" });

  useEffect(() => {
    form.clearErrors();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language]);
  const errors = form.formState.errors;

  const submit = async (values: RegisterFormValues) => {
    try {
      const response = await authApi.register({
        name: values.name,
        phone: values.phone,
        email: values.email,
        password: values.password,
        role: values.role,
        image: values.image,
      });
      if ("otpRequired" in response) {
        toast.info(t.authForm.codeSentTo(response.phone));
        router.push(
          `${routes.auth.verifyOtp}?purpose=register&role=${values.role}&phone=${encodeURIComponent(response.phone)}`,
        );
        return;
      }
      toast.success(t.authForm.accountCreated);
      await refresh();
      router.push(homeRouteForRole(response.user.role));
      router.refresh();
    } catch (error) {
      toast.error(authErrorMessage(error, language));
    }
  };

  return (
    <div className="space-y-3.5">
      <form
        noValidate
        onSubmit={form.handleSubmit(submit, (formErrors) => {
          if (formErrors.role) document.getElementById("role")?.focus();
        })}
        className="space-y-3.5"
      >
        <div className="grid gap-3 sm:grid-cols-2">
          {isAdmin ? null : (
            <RoleSelect
              id="role"
              label={t.authForm.joiningAs}
              value={selectedRole as Exclude<Role, "ADMIN"> | ""}
              error={errors.role?.message}
              onChange={(role) =>
                form.setValue("role", role, { shouldValidate: true, shouldDirty: true })
              }
            />
          )}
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
          <ImageUpload
            id="image"
            label={t.authForm.profilePhoto}
            hint={t.authForm.profilePhotoHint}
            chooseLabel={t.authForm.choosePhoto}
            changeLabel={t.authForm.changePhoto}
            removeLabel={t.authForm.removePhoto}
            value={selectedImage ?? null}
            fallbackText={enteredName}
            error={errors.image?.message}
            onChange={(file) =>
              form.setValue("image", file ?? undefined, {
                shouldValidate: true,
                shouldDirty: true,
              })
            }
          />
        </div>

        <Button
          type="submit"
          className="w-full bg-gradient-to-r from-emerald-700 to-teal-600 py-2.5 text-base hover:from-emerald-800 hover:to-teal-700"
          disabled={form.formState.isSubmitting}
        >
          {form.formState.isSubmitting ? t.authForm.creatingAccount : t.common.registerAction}
        </Button>
      </form>

      {isAdmin ? null : (
        <GoogleAuthButton
          role={selectedRole as Exclude<Role, "ADMIN"> | ""}
          roleSelectId="role"
          onMissingRole={() => form.setError("role", { message: t.validation.role })}
        />
      )}
    </div>
  );
}
