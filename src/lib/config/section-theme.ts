/**
 * Central per-section background config for the landing page.
 *
 * User rule (2026-12-13): every section's background colour must be
 * admin-settable. Landing is static for now, so defaults live here in ONE
 * place; when the backend CMS/admin phase lands, admin-chosen colours
 * (page_sections.settings.backgroundColor) will feed this same shape and
 * the section components will not need rewriting.
 *
 * Defaults are always light colours — never black (user design rule).
 * Values are CSS `background` values, so a plain colour or a gradient
 * both work.
 */
export type LandingSectionKey =
  | "header"
  | "hero"
  | "slider"
  | "customer"
  | "business"
  | "growth"
  | "customerBenefits"
  | "collections"
  | "showcase"
  | "categoryArch"
  | "trust"
  | "testimonials"
  | "market"
  | "about"
  | "pricing"
  | "contact"
  | "footer";

export interface SectionTheme {
  /** CSS background value (colour or gradient), admin-settable later. */
  backgroundColor: string;
}

export const sectionTheme: Record<LandingSectionKey, SectionTheme> = {
  header: { backgroundColor: "rgba(255, 255, 255, 0.9)" },
  hero: {
    backgroundColor: "linear-gradient(to bottom, #ecfdf5, #fbf8f1 55%, #fafaf9)",
  },
  slider: { backgroundColor: "#ffffff" },
  business: {
    backgroundColor: "linear-gradient(to bottom, #ffffff, rgba(236, 253, 245, 0.7))",
  },
  customer: { backgroundColor: "#fbf8f1" },
  growth: {
    backgroundColor: "linear-gradient(to bottom, rgba(236, 253, 245, 0.7), #ffffff)",
  },
  customerBenefits: { backgroundColor: "#fbf8f1" },
  collections: {
    backgroundColor: "linear-gradient(to bottom, #ffffff, rgba(236, 253, 245, 0.7))",
  },
  showcase: { backgroundColor: "#ffffff" },
  categoryArch: {
    backgroundColor: "linear-gradient(to bottom, #ffffff, rgba(251, 248, 241, 0.8))",
  },
  trust: {
    backgroundColor: "linear-gradient(to bottom, rgba(236, 253, 245, 0.85), #fbf8f1)",
  },
  testimonials: { backgroundColor: "#ffffff" },
  market: { backgroundColor: "#ffffff" },
  about: {
    backgroundColor: "linear-gradient(to bottom, rgba(236, 253, 245, 0.7), #fafaf9)",
  },
  pricing: { backgroundColor: "#fbf8f1" },
  contact: { backgroundColor: "#ffffff" },
  footer: { backgroundColor: "#ecfdf5" },
};

/** Resolve a section background: explicit override (future admin value) wins. */
export function sectionBackground(key: LandingSectionKey, override?: string): string {
  return override ?? sectionTheme[key].backgroundColor;
}
