import type { Language } from "@/types/i18n";

/**
 * Central business-category list — ONE source for the landing hero
 * category tags, the category-arch section and the business-info
 * category select on /register, so the lists can never drift apart.
 * `key` is the stable value sent to the backend; labels follow the
 * বাংলা / English toggle. Later these come from the admin-managed
 * categories API (GET /categories) — swap this data source only.
 */
export const businessCategories = [
  {
    key: "grocery",
    label: { bn: "মুদি পণ্য", en: "Grocery" },
    heroLabel: { bn: "মুদি পণ্য", en: "Grocery" },
    searchQuery: { bn: "মুদি পণ্য", en: "grocery" },
  },
  {
    key: "clothing",
    label: { bn: "পোশাক", en: "Clothing" },
    heroLabel: { bn: "পোশাক ও ফ্যাশন", en: "Clothing & Fashion" },
    searchQuery: { bn: "পোশাক", en: "clothing" },
  },
  {
    key: "electronics",
    label: { bn: "ইলেকট্রনিক্স", en: "Electronics" },
    heroLabel: { bn: "ইলেকট্রনিক্স", en: "Electronics" },
    searchQuery: { bn: "ইলেকট্রনিক্স", en: "electronics" },
  },
  {
    key: "home-living",
    label: { bn: "গৃহস্থালি", en: "Home & Living" },
    heroLabel: { bn: "গৃহস্থালি", en: "Home & Living" },
    searchQuery: { bn: "গৃহস্থালি", en: "home" },
  },
  {
    key: "cosmetics",
    label: { bn: "কসমেটিক্স", en: "Cosmetics" },
    heroLabel: { bn: "সৌন্দর্য ও যত্ন", en: "Beauty & Care" },
    searchQuery: { bn: "সৌন্দর্য", en: "beauty" },
  },
] as const;

export type BusinessCategoryKey = (typeof businessCategories)[number]["key"];

export const businessCategoryKeys = businessCategories.map(
  (category) => category.key,
) as readonly BusinessCategoryKey[];

/** Display label for a stored category key; unknown keys show as-is. */
export function businessCategoryLabel(key: string, language: Language): string {
  return businessCategories.find((category) => category.key === key)?.label[language] ?? key;
}

/**
 * Dynamic categories hook (user rule, 2026-12-14): business
 * registration/create, product create and filters read categories
 * from GET /categories (admin-managed, active only); the seed list
 * above is only the fallback before the backend is live / admin
 * changes anything. Inactive/deleted categories never appear.
 */
import { useQuery } from "@tanstack/react-query";

import { categoriesService } from "@/lib/api/project-api";

export interface CategoryOption {
  key: string;
  label: { bn: string; en: string };
}

export function useCategories(): CategoryOption[] {
  const query = useQuery({
    queryKey: ["categories"],
    queryFn: categoriesService.list,
    retry: false,
    staleTime: 60_000,
  });
  const items = (query.data?.items ?? [])
    .filter((category) => category.isActive && category.status !== "deleted")
    .sort((a, b) => a.order - b.order);
  if (!items.length) {
    return businessCategories.map((category) => ({
      key: category.key,
      label: category.label,
    }));
  }
  return items.map((category) => ({
    key: category.key,
    label: { bn: category.nameBn, en: category.nameEn },
  }));
}
