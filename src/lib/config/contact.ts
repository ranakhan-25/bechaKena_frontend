/**
 * Central contact config (admin CMS later, user rule 2026-12-13:
 * logo, phone, email, address and socials admin-changeable).
 * Empty string = not set yet: the UI renders nothing for it —
 * never invent a social URL or contact detail.
 */
export const contactConfig = {
  bannerImage: "/images/dukan8.jpg",
  socials: {
    facebook: "",
    instagram: "",
    twitter: "",
  },
  phone: "",
  email: "",
  address: "",
  /** "Find out more" card destinations (no policy/FAQ page yet). */
  learnMoreHref: "/about",
  viewFaqsHref: "#contact-form",
} as const;
