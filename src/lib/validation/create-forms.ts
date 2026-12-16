import { z } from "zod";

import { isAcceptedImageType, isWithinImageSizeLimit } from "@/lib/constants/image-upload";
import { isAcceptedVideoType, isWithinVideoSizeLimit } from "@/lib/constants/video-upload";
import { dictionaries } from "@/lib/i18n/dictionary";
import type { Language } from "@/types/i18n";

/**
 * Create-form validation (React Hook Form + Zod), messages from the
 * bn/en dictionary like the auth schemas. Field errors render
 * inline under their fields; form-level messages go through the
 * big centre modal (user rule, 2026-12-14).
 */

function messages(language: Language) {
  return {
    validation: dictionaries[language].validation,
    create: dictionaries[language].createForms.validation,
  };
}

/** Multiple images (1–10, first = cover) — user rule, 2026-12-16. */
function requiredImagesSchema(language: Language, requiredMessage: string) {
  const { validation, create } = messages(language);
  return z
    .array(
      z.custom<File>((value) => value instanceof File)
        .refine(isAcceptedImageType, validation.imageType)
        .refine(isWithinImageSizeLimit, validation.imageSize),
    )
    .min(1, requiredMessage)
    .max(10, create.productImagesMax);
}

function optionalVideoSchema(language: Language) {
  const { validation } = messages(language);
  return z
    .custom<File>((value) => value instanceof File)
    .refine(isAcceptedVideoType, validation.videoType)
    .refine(isWithinVideoSizeLimit, validation.videoSize)
    .optional();
}

function bdPhoneSchema(language: Language) {
  const { validation } = messages(language);
  return z
    .string()
    .trim()
    .transform((value) => value.replace(/^\+?880/, "0").replace(/[\s-]/g, ""))
    .pipe(z.string().regex(/^01[3-9]\d{8}$/, validation.phone));
}

function businessInfoSchema(language: Language) {
  const { validation } = messages(language);
  return z.object({
    name: z.string().trim().min(2, validation.businessName),
    // Dynamic categories (admin-managed): any non-empty key the
    // shared category source offered; server validates existence.
    category: z.string().min(1, validation.businessCategory),
    ownerName: z.string().trim().min(2, validation.ownerName),
    phone: bdPhoneSchema(language),
    email: z.string().trim().email(validation.emailInvalid).optional().or(z.literal("")),
    location: z.string().trim().min(2, validation.businessLocation),
    latitude: z.string().optional(), longitude: z.string().optional(),
  });
}

/** /businesses/create — same ব্যবসার তথ্য rules as registration. */
export function createBusinessCreateSchema(language: Language) {
  const { validation } = messages(language);
  return z.object({
    business: businessInfoSchema(language),
    businessImages: requiredImagesSchema(language, validation.businessImageRequired),
    businessVideo: optionalVideoSchema(language),
  });
}

export type BusinessCreateFormInput = z.input<ReturnType<typeof createBusinessCreateSchema>>;
export type BusinessCreateFormValues = z.output<ReturnType<typeof createBusinessCreateSchema>>;

/** /products/create — variants, single মূল্য/price, stock, images, optional video. */
export function createProductCreateSchema(language: Language) {
  const { validation, create } = messages(language);
  const price = (message: string) => z.coerce.number({ message }).positive(message);
  return z.object({
      name: z.string().trim().min(2, create.productName),
      category: z.string().min(1, create.category),
      description: z.string().trim().min(10, create.description),
      // One price only — মূল্য (user rule, 2026-12-16).
      retailPrice: price(create.retailPrice),
      offerPrice: z.coerce.number().min(0).optional(),
      offerPercent: z.coerce.number().min(0).max(90).optional(),
      offerStartsAt: z.string().optional(),
      offerEndsAt: z.string().optional(),
      stockQuantity: z.coerce
        .number({ message: create.stockQuantity })
        .int(create.stockQuantity)
        .min(0, create.stockQuantity),
      variants: z.array(
        z.object({
          size: z.string().trim().optional(),
          colour: z.string().trim().optional(),
          stockQuantity: z.coerce
            .number({ message: create.variantStock })
            .int(create.variantStock)
            .min(0, create.variantStock)
            .optional(),
          imageIndex: z.coerce.number().int().min(0).max(9).optional(),
        }),
      ),
      images: z
        .array(
          z
            .custom<File>((value) => value instanceof File)
            .refine(isAcceptedImageType, validation.imageType)
            .refine(isWithinImageSizeLimit, validation.imageSize),
        )
        .min(1, create.productImagesRequired)
        .max(10, create.productImagesMax),
      video: optionalVideoSchema(language),
    });
}

export type ProductCreateFormInput = z.input<ReturnType<typeof createProductCreateSchema>>;
export type ProductCreateFormValues = z.output<ReturnType<typeof createProductCreateSchema>>;

/** /markets/create — market creation REQUEST (admin approves). */
export function createMarketRequestSchema(language: Language) {
  const { create } = messages(language);
  return z.object({
    name: z.string().trim().min(2, create.marketName),
    location: z.string().trim().min(2, create.marketLocation),
    description: z.string().trim().min(10, create.description),
    contactPhone: bdPhoneSchema(language),
    images: requiredImagesSchema(language, create.marketImageRequired),
    video: optionalVideoSchema(language),
  });
}

export type MarketRequestFormInput = z.input<ReturnType<typeof createMarketRequestSchema>>;
export type MarketRequestFormValues = z.output<ReturnType<typeof createMarketRequestSchema>>;
