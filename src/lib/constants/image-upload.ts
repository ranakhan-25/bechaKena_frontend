/**
 * Shared image-upload rules — one place for the picker UI, form
 * validation and (later) profile settings, so limits never drift.
 * Backend must enforce the same type/size limits on upload.
 */
export const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;

/** Value for <input type="file" accept>. */
export const IMAGE_ACCEPT = ACCEPTED_IMAGE_TYPES.join(",");

/** Maximum image size: 25 MB. */
export const MAX_IMAGE_SIZE_BYTES = 25 * 1024 * 1024;

export function isAcceptedImageType(file: File): boolean {
  return (ACCEPTED_IMAGE_TYPES as readonly string[]).includes(file.type);
}

export function isWithinImageSizeLimit(file: File): boolean {
  return file.size <= MAX_IMAGE_SIZE_BYTES;
}

/** Max images per পণ্য/ব্যবসা/market (user rule, 2026-12-16). */
export const MAX_IMAGES = 10;
