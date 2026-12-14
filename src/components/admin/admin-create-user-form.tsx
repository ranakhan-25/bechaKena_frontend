"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";

import { useAdminConfirm } from "@/components/admin/admin-shared";
import { PermissionMenuTicks } from "@/components/admin/permission-menu-ticks";
import { defaultMenusForRole, defaultPermissionsForRole } from "@/lib/config/permissions";
import { useAdminRoles } from "@/components/admin/admin-management-roles";
import { FormField, fieldErrorProps } from "@/components/auth/form-field";
import { PasswordInput } from "@/components/auth/password-input";
import { BusinessInfoFields } from "@/components/business/business-info-fields";
import { ImageUpload } from "@/components/ui/image-upload";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { adminService } from "@/lib/api/project-api";
import { businessCategoryKeys } from "@/lib/config/business-categories";
import { isAcceptedImageType, isWithinImageSizeLimit } from "@/lib/constants/image-upload";
import { ROLES } from "@/lib/constants/roles";
import { isAcceptedVideoType, isWithinVideoSizeLimit } from "@/lib/constants/video-upload";
import { dictionaries } from "@/lib/i18n/dictionary";
import { useLanguage } from "@/lib/i18n/language-context";
import type { Language } from "@/types/i18n";

/**
 * Admin creates a new user under ANY role (user rule, 2026-12-14):
 * ক্রেতা / ব্যবসায়ী / কর্মচারী / অ্যাডমিন / admin-created dynamic
 * roles (loaded from GET /admin/roles, never hardcoded beyond the
 * built-ins). ব্যবসায়ী reuses the shared ব্যবসার তথ্য fields;
 * কর্মচারী gives the business email OR phone link scoped to that
 * seller UUID. Per-role uniqueness (email+role, phone+role) is
 * enforced server-side; a same-role duplicate shows the big centre
 * modal error. The initial password is sent once to the API and
 * hashed server-side — never displayed back or stored in client
 * state/localStorage. Contract: src/types/admin.ts.
 */

function createAdminUserSchema(language: Language) {
  const a = dictionaries[language].adminManage.validation;
  const v = dictionaries[language].validation;
  const bdPhone = z
    .string()
    .trim()
    .transform((value) => value.replace(/^\+?880/, "0").replace(/[\s-]/g, ""))
    .pipe(z.string().regex(/^01[3-9]\d{8}$/, a.phone));
  return z
    .object({
      name: z.string().trim().min(2, a.name),
      email: z.string().trim().email(a.email),
      phone: bdPhone,
      password: z.string().min(6, a.password),
      role: z.string().min(1, a.role),
      image: z
        .custom<File>((value) => value instanceof File)
        .refine(isAcceptedImageType, v.imageType)
        .refine(isWithinImageSizeLimit, v.imageSize)
        .optional(),
      business: z.object({
        name: z.string().trim().optional(),
        category: z.string().optional(),
        ownerName: z.string().trim().optional(),
        phone: z.string().trim().optional(),
        location: z.string().trim().optional(),
      }),
      businessImage: z
        .custom<File>((value) => value instanceof File)
        .refine(isAcceptedImageType, v.imageType)
        .refine(isWithinImageSizeLimit, v.imageSize)
        .optional(),
      businessVideo: z
        .custom<File>((value) => value instanceof File)
        .refine(isAcceptedVideoType, v.videoType)
        .refine(isWithinVideoSizeLimit, v.videoSize)
        .optional(),
      employee: z.object({
        businessEmail: z.string().trim().optional(),
        businessPhone: z.string().trim().optional(),
      }),
    })
    .superRefine((values, ctx) => {
      if (values.role === ROLES.SHOPKEEPER) {
        // ব্যবসার তথ্য is required for a ব্যবসায়ী, same rules as
        // registration (business photo required, video optional).
        if (!values.business.name || values.business.name.length < 2) {
          ctx.addIssue({ code: "custom", path: ["business", "name"], message: v.businessName });
        }
        if (
          !values.business.category ||
          !(businessCategoryKeys as readonly string[]).includes(values.business.category)
        ) {
          ctx.addIssue({
            code: "custom",
            path: ["business", "category"],
            message: v.businessCategory,
          });
        }
        if (!values.business.ownerName || values.business.ownerName.length < 2) {
          ctx.addIssue({
            code: "custom",
            path: ["business", "ownerName"],
            message: v.ownerName,
          });
        }
        const phone = (values.business.phone ?? "").replace(/^\+?880/, "0").replace(/[\s-]/g, "");
        if (!/^01[3-9]\d{8}$/.test(phone)) {
          ctx.addIssue({ code: "custom", path: ["business", "phone"], message: v.phone });
        }
        if (!values.business.location || values.business.location.length < 2) {
          ctx.addIssue({
            code: "custom",
            path: ["business", "location"],
            message: v.businessLocation,
          });
        }
        if (!values.businessImage) {
          ctx.addIssue({
            code: "custom",
            path: ["businessImage"],
            message: v.businessImageRequired,
          });
        }
      }
      if (values.role === ROLES.EMPLOYEE) {
        if (!values.employee.businessEmail && !values.employee.businessPhone) {
          ctx.addIssue({
            code: "custom",
            path: ["employee", "businessPhone"],
            message: a.employeeLink,
          });
        }
      }
    });
}

type AdminUserFormInput = z.input<ReturnType<typeof createAdminUserSchema>>;
type AdminUserFormValues = z.output<ReturnType<typeof createAdminUserSchema>>;

export function AdminCreateUserForm({ onCreated }: { onCreated: () => void | Promise<void> }) {
  const { language, t } = useLanguage();
  const a = t.adminManage;
  const { showSuccess, showError, modals } = useAdminConfirm();
  const rolesQuery = useAdminRoles();
  const form = useForm<AdminUserFormInput, unknown, AdminUserFormValues>({
    resolver: zodResolver(useMemo(() => createAdminUserSchema(language), [language])),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      password: "",
      role: "",
      image: undefined,
      business: { name: "", category: "", ownerName: "", phone: "", location: "" },
      businessImage: undefined,
      businessVideo: undefined,
      employee: { businessEmail: "", businessPhone: "" },
    },
  });
  const errors = form.formState.errors;
  const selectedRole = useWatch({ control: form.control, name: "role" });
  const selectedImage = useWatch({ control: form.control, name: "image" });
  const selectedBusinessImage = useWatch({ control: form.control, name: "businessImage" });
  const selectedBusinessVideo = useWatch({ control: form.control, name: "businessVideo" });
  const selectedCategory = useWatch({ control: form.control, name: "business.category" });

  const dynamicRoles = (rolesQuery.data?.items ?? []).filter((role) => !role.isBuiltIn);
  // Permission + sidebar-menu ticks (user rule, 2026-12-14): role
  // defaults prefilled on role select, admin overrides per user.
  const [permissions, setPermissions] = useState<string[]>([]);
  const [menus, setMenus] = useState<string[]>([]);
  const applyRoleDefaults = (roleKey: string) => {
    const dynamic = dynamicRoles.find((role) => role.key === roleKey);
    setPermissions(
      dynamic?.permissions.length ? dynamic.permissions : defaultPermissionsForRole(roleKey),
    );
    setMenus(dynamic?.menus.length ? dynamic.menus : defaultMenusForRole(roleKey));
  };

  const submit = async (values: AdminUserFormValues) => {
    try {
      await adminService.createUser({
        name: values.name,
        email: values.email,
        phone: values.phone,
        password: values.password,
        role: values.role,
        permissions,
        menus,
        image: values.image,
        ...(values.role === ROLES.SHOPKEEPER
          ? {
              business: {
                name: values.business.name ?? "",
                category: values.business.category ?? "",
                ownerName: values.business.ownerName ?? "",
                phone: (values.business.phone ?? "").replace(/^\+?880/, "0").replace(/[\s-]/g, ""),
                location: values.business.location ?? "",
              },
              businessImage: values.businessImage,
              businessVideo: values.businessVideo,
            }
          : {}),
        ...(values.role === ROLES.EMPLOYEE
          ? {
              employee: {
                businessEmail: values.employee.businessEmail || undefined,
                businessPhone: values.employee.businessPhone
                  ? values.employee.businessPhone.replace(/^\+?880/, "0").replace(/[\s-]/g, "")
                  : undefined,
              },
            }
          : {}),
      });
      form.reset();
      setPermissions([]);
      setMenus([]);
      showSuccess(a.userCreated);
      await onCreated();
    } catch (error) {
      showError(error);
    }
  };

  return (
    <section className="rounded-lg border border-emerald-100 bg-emerald-50/60 p-3 sm:p-4">
      <h3 className="text-sm font-bold text-stone-900 sm:text-base">{a.createUserTitle}</h3>
      <p className="mt-0.5 text-xs leading-relaxed text-stone-600 sm:text-sm">
        {a.createUserDescription}
      </p>
      {rolesQuery.isError ? (
        <p className="mt-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-900 sm:text-sm">
          {a.dynamicRolesUnavailable}
        </p>
      ) : null}
      <form noValidate onSubmit={form.handleSubmit(submit)} className="mt-3 space-y-3.5">
        <div className="grid gap-3 sm:grid-cols-2">
          <FormField id="admin-user-role" label={a.role} error={errors.role?.message}>
            <Select
              id="admin-user-role"
              className="py-2"
              value={selectedRole ?? ""}
              onChange={(event) => {
                form.setValue("role", event.target.value, {
                  shouldValidate: true,
                  shouldDirty: true,
                });
                applyRoleDefaults(event.target.value);
              }}
              {...fieldErrorProps("admin-user-role", errors.role?.message)}
            >
              <option value="" disabled>
                {a.selectRole}
              </option>
              <option value={ROLES.CUSTOMER}>{a.roleCustomer}</option>
              <option value={ROLES.SHOPKEEPER}>{a.roleBusiness}</option>
              <option value={ROLES.EMPLOYEE}>{a.roleEmployee}</option>
              <option value={ROLES.ADMIN}>{a.roleAdmin}</option>
              {dynamicRoles.map((role) => (
                <option key={role.key} value={role.key}>
                  {role.name}
                </option>
              ))}
            </Select>
          </FormField>
          <FormField id="admin-user-name" label={a.name} error={errors.name?.message}>
            <Input
              id="admin-user-name"
              autoComplete="name"
              placeholder={t.authForm.fullNamePlaceholder}
              className="py-2"
              {...fieldErrorProps("admin-user-name", errors.name?.message)}
              {...form.register("name")}
            />
          </FormField>
          <FormField id="admin-user-email" label={a.email} error={errors.email?.message}>
            <Input
              id="admin-user-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              className="py-2"
              {...fieldErrorProps("admin-user-email", errors.email?.message)}
              {...form.register("email")}
            />
          </FormField>
          <FormField id="admin-user-phone" label={a.phone} error={errors.phone?.message}>
            <Input
              id="admin-user-phone"
              type="tel"
              inputMode="numeric"
              autoComplete="tel"
              placeholder="01XXXXXXXXX"
              className="py-2"
              {...fieldErrorProps("admin-user-phone", errors.phone?.message)}
              {...form.register("phone")}
            />
          </FormField>
          <FormField
            id="admin-user-password"
            label={a.password}
            error={errors.password?.message}
            hint={a.passwordHint}
          >
            <PasswordInput
              id="admin-user-password"
              autoComplete="new-password"
              placeholder={t.authForm.yourPassword}
              {...fieldErrorProps("admin-user-password", errors.password?.message)}
              {...form.register("password")}
            />
          </FormField>
          <ImageUpload
            id="admin-user-image"
            label={a.profileImage}
            hint={t.authForm.profilePhotoHint}
            chooseLabel={a.chooseProfileImage}
            changeLabel={t.authForm.changePhoto}
            removeLabel={t.authForm.removePhoto}
            value={selectedImage ?? null}
            error={errors.image?.message}
            onChange={(file) =>
              form.setValue("image", file ?? undefined, {
                shouldValidate: true,
                shouldDirty: true,
              })
            }
          />
        </div>

        {selectedRole === ROLES.ADMIN ? (
          <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-900 sm:text-sm">
            {a.adminRoleWarning}
          </p>
        ) : null}

        {selectedRole === ROLES.SHOPKEEPER ? (
          <BusinessInfoFields
            form={form as never}
            selectedCategory={selectedCategory}
            selectedImage={selectedBusinessImage}
            selectedVideo={selectedBusinessVideo}
          />
        ) : null}

        {selectedRole === ROLES.EMPLOYEE ? (
          <fieldset className="rounded-lg border border-stone-200 bg-white p-3 sm:p-4">
            <legend className="px-1 text-sm font-semibold text-stone-800">
              {t.authForm.employeeInfoTitle}
            </legend>
            <p className="text-xs leading-relaxed text-stone-500 sm:text-sm">
              {a.employeeLinkHint}
            </p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <FormField
                id="admin-employee-business-email"
                label={a.employeeBusinessEmail}
                error={errors.employee?.businessEmail?.message}
              >
                <Input
                  id="admin-employee-business-email"
                  type="email"
                  placeholder="business@example.com"
                  className="py-2"
                  {...form.register("employee.businessEmail")}
                />
              </FormField>
              <FormField
                id="admin-employee-business-phone"
                label={a.employeeBusinessPhone}
                error={errors.employee?.businessPhone?.message}
              >
                <Input
                  id="admin-employee-business-phone"
                  type="tel"
                  inputMode="numeric"
                  placeholder="01XXXXXXXXX"
                  className="py-2"
                  {...fieldErrorProps(
                    "admin-employee-business-phone",
                    errors.employee?.businessPhone?.message,
                  )}
                  {...form.register("employee.businessPhone")}
                />
              </FormField>
            </div>
          </fieldset>
        ) : null}

        {selectedRole ? (
          <PermissionMenuTicks
            permissions={permissions}
            menus={menus}
            onPermissionsChange={setPermissions}
            onMenusChange={setMenus}
          />
        ) : null}

        <button
          type="submit"
          disabled={form.formState.isSubmitting}
          className="inline-flex w-full items-center justify-center rounded-lg bg-gradient-to-r from-emerald-700 via-teal-600 to-amber-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md transition hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto sm:text-base"
        >
          {form.formState.isSubmitting ? t.common.loading : a.createUser}
        </button>
      </form>
      {modals}
    </section>
  );
}
