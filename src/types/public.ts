/**
 * Public (no-login) landing contracts for the later backend phase.
 *
 * GET /api/v1/public/stats
 *   -> { totalBusinesses, totalMarkets, totalCategories, totalProducts }
 * GET /api/v1/products?search=<query>&location=<typed area/market>&page=1&limit=20
 *   (location is free text typed by the user — NOT a dropdown;
 *   either search or location may be omitted)
 *   -> { items, total, page, limit }
 *
 * Until the backend serves these, the UI shows honest empty states
 * (stat cards show "—", search shows "no products found") — never
 * invented counts or fake products (user rule, 2026-12-13).
 */
export interface PublicStats {
  totalBusinesses: number;
  totalMarkets: number;
  totalCategories: number;
  totalProducts: number;
}

export interface ProductSearchItem {
  id: string;
  name: string;
  /** Selling price in taka (retail). */
  price: number;
  imageUrl?: string;
  businessName?: string;
  categoryName?: string;
}

export interface ProductSearchResult {
  items: ProductSearchItem[];
  total: number;
  page: number;
  limit: number;
}
