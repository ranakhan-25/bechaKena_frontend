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
import { Select } from "@/components/ui/select";
import { VideoUpload } from "@/components/ui/video-upload";
import { menuMotionClass } from "@/components/ui/motion";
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
import { businessCategories } from "@/lib/config/business-categories";
import { ROLES, type Role } from "@/lib/constants/roles";
import { cn } from "@/lib/utils/cn";
import { routes } from "@/lib/constants/routes";

/**
 * Self-registration. Public variant (/register): customer, business
 * owner or employee, chosen from a single select (user rule — no
 * role cards); ADMIN is never offered there. Admin variant
 * (/admin/register, user rule 2026-12-13): same form with the role
 * fixed to ADMIN — no role select, no Google button. Production
 * backend must protect admin registration server-side (see
 * src/types/auth.ts).
 * Compact two-column layout on desktop, one column on mobile.
 * Profile image is OPTIONAL (user rule) — registration works without it.
 *
 * Business info (user rule, 2026-12-13): choosing ব্যবসায়ী smoothly
 * reveals an extra "ব্যবসার তথ্য" section (business name, category,
 * owner name, business phone, লোকেশন, optional business photo and
 * optional business video) between the account fields and the
 * password fields. ক্রেতা/unselected: hidden and not required.
 * Admin variant never shows it. Choosing কর্মচারী instead reveals
 * "কর্মচারীর তথ্য" (business name OR business email OR business
 * phone, at least one) and registration then requires OTP
 * verification to the employee's own phone/email.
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
      business: { name: "", category: "", ownerName: "", phone: "", location: "" },
      employee: { businessName: "", businessEmail: "", businessPhone: "" },
      businessImage: undefined,
      businessVideo: undefined,
    },
  });
  const selectedRole = useWatch({ control: form.control, name: "role" }) as Role | "";
  const selectedImage = useWatch({ control: form.control, name: "image" });
  const selectedBusinessImage = useWatch({ control: form.control, name: "businessImage" });
  const selectedBusinessVideo = useWatch({ control: form.control, name: "businessVideo" });
  const selectedBusinessCategory = useWatch({
    control: form.control,
    name: "business.category",
  });
  const isBusiness = !isAdmin && selectedRole === ROLES.SHOPKEEPER;
  const isEmployee = !isAdmin && selectedRole === ROLES.EMPLOYEE;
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
        // Business info only travels for ব্যবসায়ী registrations.
        ...(values.role === ROLES.SHOPKEEPER
          ? {
              business: values.business,
              businessImage: values.businessImage,
              businessVideo: values.businessVideo,
            }
          : {}),
        // Employee business link only travels for কর্মচারী.
        ...(values.role === ROLES.EMPLOYEE ? { employee: values.employee } : {}),
      });
      if ("otpRequired" in response) {
        toast.info(t.authForm.codeSentTo(response.phone));
        if (response.previewCode) {
          toast.info(t.authForm.localOtpPreview(response.previewCode));
        }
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
              onChange={(role) => {
                form.setValue("role", role, { shouldValidate: true, shouldDirty: true });
                // Prefill owner name from the account name if already
                // typed; the field stays fully editable.
                if (role === ROLES.SHOPKEEPER && !form.getValues("business.ownerName")) {
                  const accountName = form.getValues("name").trim();
                  if (accountName) form.setValue("business.ownerName", accountName);
                }
              }}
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
        </div>

        {/*
          Business info section (user rule, 2026-12-13): stays mounted
          so opening AND closing animate smoothly (grid 0fr -> 1fr +
          fade, same motion as the mobile menu); inert + visibility
          keep it unfocusable while hidden. Only ব্যবসায়ী sees it.
        */}
        {isAdmin ? null : (
          <div
            inert={!isBusiness}
            aria-hidden={!isBusiness}
            style={isBusiness ? undefined : { marginTop: 0 }}
            className={cn(
              "grid transition-[grid-template-rows,opacity,visibility,margin]",
              menuMotionClass,
              isBusiness
                ? "visible grid-rows-[1fr] opacity-100"
                : "invisible grid-rows-[0fr] opacity-0",
            )}
          >
            <div className="min-h-0 overflow-hidden">
              <section
                aria-label={t.authForm.businessInfoTitle}
                className="rounded-lg border border-emerald-900/10 bg-gradient-to-br from-emerald-50 via-teal-50 to-amber-50 p-3 sm:p-4"
              >
                <h2 className="bg-gradient-to-r from-emerald-700 to-amber-600 bg-clip-text text-sm font-bold text-transparent sm:text-base">
                  {t.authForm.businessInfoTitle}
                </h2>
                <p className="mt-0.5 text-xs text-stone-600 sm:text-sm">
                  {t.authForm.businessInfoDescription}
                </p>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <FormField
                    id="businessName"
                    label={t.authForm.businessName}
                    error={errors.business?.name?.message}
                  >
                    <Input
                      id="businessName"
                      autoComplete="organization"
                      placeholder={t.authForm.businessNamePlaceholder}
                      className="py-2"
                      {...fieldErrorProps("businessName", errors.business?.name?.message)}
                      {...form.register("business.name")}
                    />
                  </FormField>
                  <FormField
                    id="businessCategory"
                    label={t.authForm.businessCategory}
                    error={errors.business?.category?.message}
                  >
                    <Select
                      id="businessCategory"
                      className={cn(
                        "py-2",
                        errors.business?.category ? "border-red-500 ring-2 ring-red-100" : null,
                      )}
                      value={selectedBusinessCategory ?? ""}
                      onChange={(event) =>
                        form.setValue("business.category", event.target.value, {
                          shouldValidate: true,
                          shouldDirty: true,
                        })
                      }
                      {...fieldErrorProps("businessCategory", errors.business?.category?.message)}
                    >
                      <option value="" disabled>
                        {t.authForm.selectCategory}
                      </option>
                      {businessCategories.map((category) => (
                        <option key={category.key} value={category.key}>
                          {category.label[language]}
                        </option>
                      ))}
                    </Select>
                  </FormField>
                  <FormField
                    id="ownerName"
                    label={t.authForm.ownerName}
                    error={errors.business?.ownerName?.message}
                  >
                    <Input
                      id="ownerName"
                      autoComplete="name"
                      placeholder={t.authForm.ownerNamePlaceholder}
                      className="py-2"
                      {...fieldErrorProps("ownerName", errors.business?.ownerName?.message)}
                      {...form.register("business.ownerName")}
                    />
                  </FormField>
                  <FormField
                    id="businessPhone"
                    label={t.authForm.businessPhone}
                    error={errors.business?.phone?.message}
                  >
                    <Input
                      id="businessPhone"
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel"
                      placeholder="01XXXXXXXXX"
                      className="py-2"
                      {...fieldErrorProps("businessPhone", errors.business?.phone?.message)}
                      {...form.register("business.phone")}
                    />
                  </FormField>
                  <div className="sm:col-span-2">
                    <FormField
                      id="businessLocation"
                      label={t.authForm.businessLocation}
                      error={errors.business?.location?.message}
                    >
                      <Input
                        id="businessLocation"
                        autoComplete="address-level2"
                        placeholder={t.authForm.businessLocationPlaceholder}
                        className="py-2"
                        {...fieldErrorProps("businessLocation", errors.business?.location?.message)}
                        {...form.register("business.location")}
                      />
                    </FormField>
                  </div>
                  <ImageUpload
                    id="businessImage"
                    label={t.authForm.businessPhoto}
                    hint={t.authForm.businessPhotoHint}
                    chooseLabel={t.authForm.chooseBusinessPhoto}
                    changeLabel={t.authForm.changePhoto}
                    removeLabel={t.authForm.removePhoto}
                    value={selectedBusinessImage ?? null}
                    error={errors.businessImage?.message}
                    onChange={(file) =>
                      form.setValue("businessImage", file ?? undefined, {
                        shouldValidate: true,
                        shouldDirty: true,
                      })
                    }
                  />
                  <VideoUpload
                    id="businessVideo"
                    label={t.authForm.businessVideo}
                    hint={t.authForm.businessVideoHint}
                    chooseLabel={t.authForm.chooseBusinessVideo}
                    changeLabel={t.authForm.changeVideo}
                    removeLabel={t.authForm.removeVideo}
                    value={selectedBusinessVideo ?? null}
                    error={errors.businessVideo?.message}
                    onChange={(file) =>
                      form.setValue("businessVideo", file ?? undefined, {
                        shouldValidate: true,
                        shouldDirty: true,
                      })
                    }
                  />
                </div>
              </section>
            </div>
          </div>
        )}


        {/*
          Employee info section (user rule, 2026-12-13): কর্মচারী gives
          the business name OR business email OR business phone (at
          least one) to link to that seller; OTP then goes to their
          own phone/email. Same smooth motion as the business section.
        */}
        {isAdmin ? null : (
          <div
            inert={!isEmployee}
            aria-hidden={!isEmployee}
            style={isEmployee ? undefined : { marginTop: 0 }}
            className={cn(
              "grid transition-[grid-template-rows,opacity,visibility,margin]",
              menuMotionClass,
              isEmployee
                ? "visible grid-rows-[1fr] opacity-100"
                : "invisible grid-rows-[0fr] opacity-0",
            )}
          >
            <div className="min-h-0 overflow-hidden">
              <section
                aria-label={t.authForm.employeeInfoTitle}
                className="rounded-lg border border-emerald-900/10 bg-gradient-to-br from-amber-50 via-orange-50 to-emerald-50 p-3 sm:p-4"
              >
                <h2 className="bg-gradient-to-r from-amber-700 to-emerald-700 bg-clip-text text-sm font-bold text-transparent sm:text-base">
                  {t.authForm.employeeInfoTitle}
                </h2>
                <p className="mt-0.5 text-xs text-stone-600 sm:text-sm">
                  {t.authForm.employeeInfoDescription}
                </p>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <FormField
                    id="employeeBusinessName"
                    label={t.authForm.businessName}
                    error={errors.employee?.businessName?.message}
                  >
                    <Input
                      id="employeeBusinessName"
                      autoComplete="organization"
                      placeholder={t.authForm.businessNamePlaceholder}
                      className="py-2"
                      {...fieldErrorProps(
                        "employeeBusinessName",
                        errors.employee?.businessName?.message,
                      )}
                      {...form.register("employee.businessName")}
                    />
                  </FormField>
                  <FormField
                    id="employeeBusinessEmail"
                    label={t.authForm.employeeBusinessEmail}
                    error={errors.employee?.businessEmail?.message}
                  >
                    <Input
                      id="employeeBusinessEmail"
                      type="email"
                      autoComplete="email"
                      placeholder={t.authForm.employeeBusinessEmailPlaceholder}
                      className="py-2"
                      {...fieldErrorProps(
                        "employeeBusinessEmail",
                        errors.employee?.businessEmail?.message,
                      )}
                      {...form.register("employee.businessEmail")}
                    />
                  </FormField>
                  <FormField
                    id="employeeBusinessPhone"
                    label={t.authForm.businessPhone}
                    error={errors.employee?.businessPhone?.message}
                  >
                    <Input
                      id="employeeBusinessPhone"
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel"
                      placeholder="01XXXXXXXXX"
                      className="py-2"
                      {...fieldErrorProps(
                        "employeeBusinessPhone",
                        errors.employee?.businessPhone?.message,
                      )}
                      {...form.register("employee.businessPhone")}
                    />
                  </FormField>
                </div>
              </section>
            </div>
          </div>
        )}

        <div className="grid gap-3 sm:grid-cols-2">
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
