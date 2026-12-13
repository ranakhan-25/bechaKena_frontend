/**
 * Public (no-login) landing contracts for the later backend phase.
 *
 * GET /api/v1/public/stats
 *   -> { totalBusinesses, totalMarkets, totalCategories, totalProducts }
 * GET /api/v1/products?search=<query>&location=<typed area/market>&page=1&limit=20
 *   (location is free text typed by the user — NOT a dropdown;
 *   either search or location may be omitted; no search/location
 *   means the all-products listing behind the navbar Shop menu)
 *   -> { items, total, page, limit }
 * GET /api/v1/businesses?page=1&limit=20
 *   -> { items, total, page, limit }   (all businesses listing)
 * GET /api/v1/markets?page=1&limit=20
 *   -> { items, total, page, limit }   (all markets listing)
 *
 * Until the backend serves these, the UI shows honest empty states
 * (stat cards show "—", listings show "nothing yet") — never
 * invented counts or fake items (user rule, 2026-12-13).
 */
export interface PublicStats {
  totalBusinesses: number;
  totalMarkets: number;
  totalCategories: number;
  totalProducts: number;
}

/** Shared paginated list shape for every public listing. */
export interface PublicListResult<TItem> {
  items: TItem[];
  total: number;
  page: number;
  limit: number;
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

export type ProductSearchResult = PublicListResult<ProductSearchItem>;

export interface BusinessListItem {
  id: string;
  name: string;
  imageUrl?: string;
  /** Market this business belongs to, when it is in one. */
  marketName?: string;
  area?: string;
  categoryName?: string;
}

export type BusinessListResult = PublicListResult<BusinessListItem>;

export interface MarketListItem {
  id: string;
  name: string;
  imageUrl?: string;
  area?: string;
  /** How many businesses are in this market, when known. */
  businessCount?: number;
}

export type MarketListResult = PublicListResult<MarketListItem>;
