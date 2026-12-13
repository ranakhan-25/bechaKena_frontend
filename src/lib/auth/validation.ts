import { z } from "zod";

import { ROLES } from "@/lib/constants/roles";
import { dictionaries, type Dictionary } from "@/lib/i18n/dictionary";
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

function createOtpSchema(m: ValidationMessages) {
  return z.string().regex(/^\d{6}$/, m.otp);
}

export function createLoginSchema(language: Language) {
  const m = dictionaries[language].validation;
  return z.object({
    identifier: createIdentifierSchema(m),
    password: createPasswordSchema(m),
  });
}

export function createOtpLoginPhoneSchema(language: Language) {
  const m = dictionaries[language].validation;
  return z.object({ phone: createBdPhoneSchema(m) });
}

export function createRegisterSchema(language: Language) {
  const m = dictionaries[language].validation;
  return z
    .object({
      name: z.string().trim().min(2, m.name),
      phone: createBdPhoneSchema(m),
      email: createEmailSchema(m),
      password: createPasswordSchema(m),
      confirmPassword: z.string().min(1, m.confirmPasswordRequired),
      // ADMIN is never offered — self-registration is customer/business owner only.
      role: z.enum([ROLES.CUSTOMER, ROLES.SHOPKEEPER], { message: m.role }),
    })
    .refine((values) => values.password === values.confirmPassword, {
      message: m.passwordMismatch,
      path: ["confirmPassword"],
    });
}

export function createForgotPasswordSchema(language: Language) {
  const m = dictionaries[language].validation;
  return z.object({ identifier: createIdentifierSchema(m) });
}

export function createResetPasswordSchema(language: Language) {
  const m = dictionaries[language].validation;
  return z
    .object({
      otp: createOtpSchema(m),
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
