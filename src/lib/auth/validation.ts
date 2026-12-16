import { z } from "zod";

import { businessCategoryKeys } from "@/lib/config/business-categories";
import { isAcceptedImageType, isWithinImageSizeLimit } from "@/lib/constants/image-upload";
import { isAcceptedVideoType, isWithinVideoSizeLimit } from "@/lib/constants/video-upload";
import { ROLES } from "@/lib/constants/roles";
import { dictionaries, type Dictionary } from "@/lib/i18n/dictionary";
import type { RegisterableRole } from "@/types/auth";
import type { Language } from "@/types/i18n";

/**
 * Shared auth validation (React Hook Form + Zod). Every auth form imports
 * from here so phone/password rules exist once. Messages come from the
 * i18n dictionary, so validation follows the বাংলা / English toggle:
 * forms build their schema with createXSchema(language) and rebuild it
 * when the language changes. The plain exports below are the Bangla
 * defaults (also the source of the form value types).
 */

type ValidationMessages = Dictionary["validation"];

function createBdPhoneSchema(m: ValidationMessages) {
  /** Bangladeshi mobile: 01XXXXXXXXX (also accepts +8801… and normalises). */
  return z
    .string()
    .trim()
    .transform((value) => value.replace(/^\+?880/, "0").replace(/[\s-]/g, ""))
    .pipe(z.string().regex(/^01[3-9]\d{8}$/, m.phone));
}

function createIdentifierSchema(m: ValidationMessages) {
  /** Login / forgot-password identifier: mobile number or email. */
  return z
    .string()
    .trim()
    .min(1, m.identifierRequired)
    .refine(
      (value) =>
        /^01[3-9]\d{8}$/.test(value.replace(/^\+?880/, "0").replace(/[\s-]/g, "")) ||
        z.email().safeParse(value).success,
      m.identifierInvalid,
    )
    .transform((value) =>
      value.includes("@")
        ? value.toLowerCase()
        : value.replace(/^\+?880/, "0").replace(/[\s-]/g, ""),
    );
}

function createEmailSchema(m: ValidationMessages) {
  return z
    .string()
    .trim()
    .min(1, m.emailRequired)
    .pipe(z.email(m.emailInvalid))
    .transform((value) => value.toLowerCase());
}

function createPasswordSchema(m: ValidationMessages) {
  return z.string().min(8, m.passwordMin).max(72, m.passwordMax);
}

function createOptionalImageSchema(m: ValidationMessages) {
  /** Optional profile image: absent is always valid; if given, type+size checked. */
  return z
    .custom<File>((value) => value instanceof File)
    .refine(isAcceptedImageType, m.imageType)
    .refine(isWithinImageSizeLimit, m.imageSize)
    .optional();
}

function createOptionalVideoSchema(m: ValidationMessages) {
  /** Optional business video: absent is always valid; if given, type+size checked. */
  return z
    .custom<File>((value) => value instanceof File)
    .refine(isAcceptedVideoType, m.videoType)
    .refine(isWithinVideoSizeLimit, m.videoSize)
    .optional();
}

function createOtpSchema(m: ValidationMessages) {
  return z.string().regex(/^\d{6}$/, m.otp);
}

function createRoleSchema(m: ValidationMessages) {
  // Public pages: ক্রেতা / ব্যবসায়ী / কর্মচারী only — ADMIN never here;
  // admin uses the separate /admin/login + /admin/register pages.
  // The select starts unselected ("") so the choice is explicit (user
  // rule: pick a role before Google sign-in / submit); "" fails here.
  return z
    .union([z.enum([ROLES.CUSTOMER, ROLES.SHOPKEEPER, ROLES.EMPLOYEE]), z.literal("")])
    .refine((value) => value !== "", { message: m.role })
    .transform((value) => value as RegisterableRole);
}

/**
 * Login-family role schema: built-in roles PLUS admin-created
 * dynamic role keys (the login select is fed from GET /roles).
 * Registration keeps the built-in-only schema above.
 */
function createLoginRoleSchema(m: ValidationMessages) {
  return z
    .string()
    .refine((value) => value !== "", { message: m.role })
    .transform((value) => value as RegisterableRole);
}

/** Which auth surface a form is on: public pages or the admin pages. */
export type AuthVariant = "public" | "admin";

function createVariantRoleSchema(m: ValidationMessages, variant: AuthVariant) {
  // Admin pages fix the role to ADMIN (no select is shown there).
  return variant === "admin" ? z.literal(ROLES.ADMIN) : createLoginRoleSchema(m);
}

export function createLoginSchema(language: Language, variant: AuthVariant = "public") {
  const m = dictionaries[language].validation;
  return z.object({
    identifier: createIdentifierSchema(m),
    password: createPasswordSchema(m),
    role: createVariantRoleSchema(m, variant),
  });
}

export function createOtpLoginPhoneSchema(language: Language, variant: AuthVariant = "public") {
  const m = dictionaries[language].validation;
  return z.object({ phone: createBdPhoneSchema(m), role: createVariantRoleSchema(m, variant) });
}

export function createRegisterSchema(language: Language, variant: AuthVariant = "public") {
  const m = dictionaries[language].validation;
  return z
    .object({
      name: z.string().trim().min(2, m.name),
      phone: createBdPhoneSchema(m),
      email: createEmailSchema(m),
      password: createPasswordSchema(m),
      confirmPassword: z.string().min(1, m.confirmPasswordRequired),
      role: variant === "admin" ? z.literal(ROLES.ADMIN) : createRoleSchema(m),
      // Profile image is optional (user rule) — never required to register.
      image: createOptionalImageSchema(m),
      // Business info (user rule, 2026-12-13): the extra ব্যবসার তথ্য
      // section on /register. Fields stay in the form state for every
      // role but are only REQUIRED when role is ব্যবসায়ী/SHOPKEEPER
      // (superRefine below); customer/admin submit ignores them.
      // Business photo is REQUIRED for ব্যবসায়ী (user rule,
      // 2026-12-13, superRefine below); business video stays optional.
      business: z.object({
        name: z.string().trim(),
        category: z.string(),
        ownerName: z.string().trim(),
        phone: z.string().trim(),
        email: z.string().trim(),
        location: z.string().trim(),
      }),
      businessImages: z.array(
        z.custom<File>((value) => value instanceof File)
          .refine(isAcceptedImageType, m.imageType)
          .refine(isWithinImageSizeLimit, m.imageSize),
      ).max(10, m.imageSize).default([]),
      businessVideo: createOptionalVideoSchema(m),
      // Employee business validation (user rule, 2026-12-13): কর্মচারী
      // gives the BUSINESS's email OR the BUSINESS's phone — any one
      // is enough (superRefine) — and the OTP goes to that business
      // contact. Own name/email/phone/password are the standard
      // account fields above.
      employee: z.object({
        businessEmail: z.string().trim(),
        businessPhone: z.string().trim(),
        // Required only when businessEmail is given (superRefine).
        businessPassword: z.string(),
      }),
    })
    .refine((values) => values.password === values.confirmPassword, {
      message: m.passwordMismatch,
      path: ["confirmPassword"],
    })
    .superRefine((values, ctx) => {
      if (values.role === ROLES.EMPLOYEE) {
        const link = values.employee;
        const phone = link.businessPhone.replace(/^\+?880/, "0").replace(/[\s-]/g, "");
        const hasEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(link.businessEmail);
        const hasPhone = /^01[3-9]\d{8}$/.test(phone);
        if (link.businessEmail && !hasEmail) {
          ctx.addIssue({ code: "custom", message: m.emailInvalid, path: ["employee", "businessEmail"] });
        }
        if (link.businessPhone && !hasPhone) {
          ctx.addIssue({ code: "custom", message: m.phone, path: ["employee", "businessPhone"] });
        }
        if (!hasEmail && !hasPhone) {
          ctx.addIssue({
            code: "custom",
            message: m.employeeBusinessRequired,
            path: ["employee", "businessEmail"],
          });
        }
        // Business email given → business password also required
        // (user rule, 2026-12-13). Phone-only needs no password.
        if (link.businessEmail && link.businessPassword.length < 8) {
          ctx.addIssue({
            code: "custom",
            message:
              link.businessPassword.length === 0
                ? m.employeeBusinessPasswordRequired
                : m.passwordMin,
            path: ["employee", "businessPassword"],
          });
        }
        return;
      }
      if (values.role !== ROLES.SHOPKEEPER) return;
      const business = values.business;
      if (business.name.length < 2) {
        ctx.addIssue({ code: "custom", message: m.businessName, path: ["business", "name"] });
      }
      if (!(businessCategoryKeys as readonly string[]).includes(business.category)) {
        ctx.addIssue({
          code: "custom",
          message: m.businessCategory,
          path: ["business", "category"],
        });
      }
      if (business.ownerName.length < 2) {
        ctx.addIssue({
          code: "custom",
          message: m.ownerName,
          path: ["business", "ownerName"],
        });
      }
      const businessPhone = business.phone.replace(/^\+?880/, "0").replace(/[\s-]/g, "");
      if (!/^01[3-9]\d{8}$/.test(businessPhone)) {
        ctx.addIssue({ code: "custom", message: m.phone, path: ["business", "phone"] });
      }
      if (business.location.length < 2) {
        ctx.addIssue({
          code: "custom",
          message: m.businessLocation,
          path: ["business", "location"],
        });
      }
      // Business photo REQUIRED for ব্যবসায়ী (user rule, 2026-12-13);
      // business video remains optional.
      if (!values.businessImages?.length) {
        ctx.addIssue({
          code: "custom",
          message: m.businessImageRequired,
          path: ["businessImages"],
        });
      }
    });
}

export function createForgotPasswordSchema(language: Language) {
  const m = dictionaries[language].validation;
  return z.object({ identifier: createIdentifierSchema(m), role: createLoginRoleSchema(m) });
}

export function createResetPasswordSchema(language: Language) {
  const m = dictionaries[language].validation;
  return z
    .object({
      otp: createOtpSchema(m),
      role: createLoginRoleSchema(m),
      newPassword: createPasswordSchema(m),
      confirmPassword: z.string().min(1, m.confirmNewPasswordRequired),
    })
    .refine((values) => values.newPassword === values.confirmPassword, {
      message: m.passwordMismatch,
      path: ["confirmPassword"],
    });
}

/** Bangla defaults + form value types. */
export const bdPhoneSchema = createBdPhoneSchema(dictionaries.bn.validation);
export const identifierSchema = createIdentifierSchema(dictionaries.bn.validation);
export const emailSchema = createEmailSchema(dictionaries.bn.validation);
export const passwordSchema = createPasswordSchema(dictionaries.bn.validation);
export const otpSchema = createOtpSchema(dictionaries.bn.validation);

export const loginSchema = createLoginSchema("bn");
export type LoginFormValues = z.output<typeof loginSchema>;
export type LoginFormInput = z.input<typeof loginSchema>;

export const otpLoginPhoneSchema = createOtpLoginPhoneSchema("bn");
export type OtpLoginPhoneFormValues = z.output<typeof otpLoginPhoneSchema>;
export type OtpLoginPhoneFormInput = z.input<typeof otpLoginPhoneSchema>;

export const registerSchema = createRegisterSchema("bn");
export type RegisterFormValues = z.output<typeof registerSchema>;
export type RegisterFormInput = z.input<typeof registerSchema>;

export const forgotPasswordSchema = createForgotPasswordSchema("bn");
export type ForgotPasswordFormValues = z.output<typeof forgotPasswordSchema>;
export type ForgotPasswordFormInput = z.input<typeof forgotPasswordSchema>;

export const resetPasswordSchema = createResetPasswordSchema("bn");
export type ResetPasswordFormValues = z.output<typeof resetPasswordSchema>;
export type ResetPasswordFormInput = z.input<typeof resetPasswordSchema>;
