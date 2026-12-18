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
  wholesalePrice?: number;
  videoUrl?: string | null;
  previousPrice?: number | null;
  offerActive?: boolean; offerPrice?: number | null; offerPercent?: number | null;
  offerStartsAt?: string | null; offerEndsAt?: string | null; effectivePrice?: number;
  stockQuantity?: number;
  description?: string;
  category?: string;
  location?: string;
  imageUrl?: string;
  images?: string[];
  businessName?: string;
  categoryName?: string;
  latitude?: number | null; longitude?: number | null;
}

export interface ProductDetails {
  id: string; name: string; price: number; status?: string;
  retailPrice: number; wholesalePrice: number;
  category: string; description: string; stockQuantity: number;
  images: string[]; imageUrl: string | null;
  previousPrice: number | null;
  offerActive?: boolean; offerPrice?: number | null; offerPercent?: number | null;
  offerStartsAt?: string | null; offerEndsAt?: string | null; effectivePrice?: number;
  priceHistory: Array<{
    oldRetailPrice: number | null; newRetailPrice: number;
    oldWholesalePrice: number | null; newWholesalePrice: number;
    changedAt: string;
  }>;
  business: {
    id: string; name: string; location: string;
    imageUrl: string | null; images: string[];
    bkashNumber: string | null; nagadNumber: string | null;
    phone?: string | null; email?: string | null;
  } | null;
  variants: Array<{
    id: string; size: string | null; colour: string | null;
    stockQuantity: number | null; imageUrl: string | null;
  }>;
  categoryName?: string;
  videoUrl?: string | null;
  viewCount?: number; shareCount?: number; wishlistCount?: number;
  relatedProducts?: ProductSearchItem[];
}

export interface BusinessDetails {
  id: string; name: string; category: string; categoryName?: string;
  phone?: string | null; email?: string | null; ownerName?: string;
  location: string; imageUrl: string | null; images: string[];
  videoUrl?: string | null;
  market: { id: string; name: string; location: string } | null;
  productCount: number;
  products: ProductSearchItem[];
}

export interface MarketDetails {
  id: string; name: string; location: string;
  description: string | null;
  imageUrl: string | null; images: string[];
  videoUrl?: string | null;
  businessCount: number;
  businesses: Array<{
    id: string; name: string; location: string;
    imageUrl: string | null; images: string[]; videoUrl?: string | null;
    category: string; categoryName?: string;
  }>;
}

export type ProductSearchResult = PublicListResult<ProductSearchItem>;

export interface BusinessListItem {
  id: string;
  name: string;
  imageUrl?: string;
  images?: string[];
  location?: string;
  category?: string;
  /** Market this business belongs to, when it is in one. */
  marketName?: string;
  area?: string;
  categoryName?: string;
  videoUrl?: string | null;
}

export type BusinessListResult = PublicListResult<BusinessListItem>;

export interface MarketListItem {
  id: string;
  name: string;
  imageUrl?: string;
  images?: string[];
  location?: string;
  description?: string;
  area?: string;
  /** How many businesses are in this market, when known. */
  businessCount?: number;
  videoUrl?: string | null;
}

export type MarketListResult = PublicListResult<MarketListItem>;
