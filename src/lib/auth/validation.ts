import { z } from "zod";

import { ROLES } from "@/lib/constants/roles";

/**
 * Shared auth validation (React Hook Form + Zod). Every auth form imports
 * from here so phone/password rules and Bangla messages exist once.
 */

/** Bangladeshi mobile: 01XXXXXXXXX (also accepts +8801… and normalises). */
export const bdPhoneSchema = z
  .string()
  .trim()
  .transform((value) => value.replace(/^\+?880/, "0").replace(/[\s-]/g, ""))
  .pipe(
    z
      .string()
      .regex(/^01[3-9]\d{8}$/, "সঠিক বাংলাদেশি মোবাইল নম্বর দিন (যেমন: 01XXXXXXXXX)"),
  );

/** Login / forgot-password identifier: mobile number or email. */
export const identifierSchema = z
  .string()
  .trim()
  .min(1, "মোবাইল নম্বর বা ইমেইল দিন")
  .refine(
    (value) =>
      /^01[3-9]\d{8}$/.test(value.replace(/^\+?880/, "0").replace(/[\s-]/g, "")) ||
      z.email().safeParse(value).success,
    "সঠিক মোবাইল নম্বর (01XXXXXXXXX) বা ইমেইল দিন",
  )
  .transform((value) =>
    value.includes("@")
      ? value.toLowerCase()
      : value.replace(/^\+?880/, "0").replace(/[\s-]/g, ""),
  );

export const emailSchema = z
  .string()
  .trim()
  .min(1, "ইমেইল দিন")
  .pipe(z.email("সঠিক ইমেইল ঠিকানা দিন"))
  .transform((value) => value.toLowerCase());

export const passwordSchema = z
  .string()
  .min(8, "পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে")
  .max(72, "পাসওয়ার্ড সর্বোচ্চ ৭২ অক্ষরের হতে পারে");

export const otpSchema = z
  .string()
  .regex(/^\d{6}$/, "৬ সংখ্যার OTP কোড দিন");

export const loginSchema = z.object({
  identifier: identifierSchema,
  password: z.string().min(1, "পাসওয়ার্ড দিন"),
});
export type LoginFormValues = z.output<typeof loginSchema>;
export type LoginFormInput = z.input<typeof loginSchema>;

export const otpLoginPhoneSchema = z.object({ phone: bdPhoneSchema });
export type OtpLoginPhoneFormValues = z.output<typeof otpLoginPhoneSchema>;
export type OtpLoginPhoneFormInput = z.input<typeof otpLoginPhoneSchema>;

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, "আপনার নাম দিন (কমপক্ষে ২ অক্ষর)"),
    phone: bdPhoneSchema,
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: z.string().min(1, "পাসওয়ার্ডটি আবার দিন"),
    // ADMIN is never offered — self-registration is customer/shopkeeper only.
    role: z.enum([ROLES.CUSTOMER, ROLES.SHOPKEEPER], {
      message: "আপনি ক্রেতা না দোকানদার, তা নির্বাচন করুন",
    }),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: "দুটি পাসওয়ার্ড মিলছে না",
    path: ["confirmPassword"],
  });
export type RegisterFormValues = z.output<typeof registerSchema>;
export type RegisterFormInput = z.input<typeof registerSchema>;

export const forgotPasswordSchema = z.object({ identifier: identifierSchema });
export type ForgotPasswordFormValues = z.output<typeof forgotPasswordSchema>;
export type ForgotPasswordFormInput = z.input<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z
  .object({
    otp: otpSchema,
    newPassword: passwordSchema,
    confirmPassword: z.string().min(1, "নতুন পাসওয়ার্ডটি আবার দিন"),
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    message: "দুটি পাসওয়ার্ড মিলছে না",
    path: ["confirmPassword"],
  });
export type ResetPasswordFormValues = z.output<typeof resetPasswordSchema>;
export type ResetPasswordFormInput = z.input<typeof resetPasswordSchema>;
