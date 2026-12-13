import { api } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import type { ProductSearchResult, PublicStats } from "@/types/public";

/**
 * Public landing data service (hero stat cards + product search).
 * Backend not live yet -> requests fail and callers show the honest
 * empty state; once the API exists this wiring works unchanged.
 * See src/types/public.ts for the contract.
 */
export const publicService = {
  stats: () => api.get<PublicStats>(endpoints.public.stats),
  searchProducts: (query: string, location = "") => {
    const params = new URLSearchParams({ page: "1", limit: "20" });
    if (query) params.set("search", query);
    if (location) params.set("location", location);
    return api.get<ProductSearchResult>(`${endpoints.products.base}?${params.toString()}`);
  },
};
