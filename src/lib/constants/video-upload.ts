/**
 * Shared video-upload rules — one place for the picker UI and form
 * validation, mirroring lib/constants/image-upload.ts.
 * Backend must enforce the same type/size limits on upload.
 */
export const ACCEPTED_VIDEO_TYPES = ["video/mp4", "video/webm"] as const;

/** Value for <input type="file" accept>. */
export const VIDEO_ACCEPT = ACCEPTED_VIDEO_TYPES.join(",");

/** Maximum video size: 250 MB. */
export const MAX_VIDEO_SIZE_BYTES = 250 * 1024 * 1024;

export function isAcceptedVideoType(file: File): boolean {
  return (ACCEPTED_VIDEO_TYPES as readonly string[]).includes(file.type);
}

export function isWithinVideoSizeLimit(file: File): boolean {
  return file.size <= MAX_VIDEO_SIZE_BYTES;
}
