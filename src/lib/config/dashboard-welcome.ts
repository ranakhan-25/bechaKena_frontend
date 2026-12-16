import { ROLES, type Role } from "@/lib/constants/roles";

/**
 * Central welcome-card background image per role — the ONE place that
 * decides which photo sits behind each dashboard's স্বাগতম/welcome
 * card (user rule, 2026-12-13: image background, a different image
 * for every role, not a gradient colour).
 *
 * Photos are the user's own public-folder images. Later the admin
 * will change these from the admin dashboard (CMS); that
 * admin-chosen config will replace this default shape, so the
 * welcome card must read the image from here, never hard-code it.
 */
export const dashboardWelcomeImages: Record<Role, string> = {
  // ক্রেতা — customer looking at products in a business.
  [ROLES.CUSTOMER]: "/img10.jpg",
  // ব্যবসায়ী — business owner checking their own stock.
  [ROLES.SHOPKEEPER]: "/img11.jpg",
  // কর্মচারী — goods inside the business they work in.
  [ROLES.EMPLOYEE]: "/images/dukan1.jpg",
  // Admin — the whole market at a glance.
  [ROLES.ADMIN]: "/images/dukan8.jpg",
};
