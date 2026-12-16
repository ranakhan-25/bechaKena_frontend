import type { BusinessInfoInput } from "@/types/auth";

/**
 * Create-form API contracts (user rule, 2026-12-14): পণ্য, ব্যবসা and
 * মার্কেট creation is NOT dashboard-only — the hero/banner button on
 * /products, /businesses and /markets redirects to a create form
 * page, and the ব্যবসায়ী dashboard links to the same product form.
 * Backend phase must implement exactly this (all under
 * NEXT_PUBLIC_API_URL, i.e. /api/v1; session = httpOnly cookie;
 * SHOPKEEPER-only, verified server-side from the session role —
 * the frontend guard is UX only, never authorization):
 *
 *   POST /products          multipart/form-data -> ProductCreateResult
 *     text fields: name, category (stable category key from
 *       lib/config/business-categories.ts; admin-managed categories
 *       later), description, retailPrice, wholesalePrice,
 *       stockQuantity, variants (JSON string, see below)
 *     file parts: `images` repeated, 1–5 files, JPG/PNG/WebP,
 *       max 5 MB each (same limits as lib/constants/image-upload.ts;
 *       backend must enforce them too)
 *     variants JSON: [{ size?, colour?, stockQuantity? }, ...] —
 *       size/colour variants of the product; omitted/empty array
 *       means the product has no variants. Every collected field
 *       needs a DB column/relation (no-data-missed rule): name,
 *       category, description, retailPrice, wholesalePrice,
 *       stockQuantity, each variant's size/colour/stockQuantity and
 *       every image. The product belongs to the logged-in ব্যবসায়ী's
 *       own business/seller UUID, resolved server-side — the client
 *       never sends a business id it could forge.
 *
 *   POST /businesses        multipart/form-data -> BusinessCreateResult
 *     Same ব্যবসার তথ্য fields as ব্যবসায়ী registration
 *     (src/types/auth.ts): text fields businessName,
 *       businessCategory, ownerName, businessPhone,
 *       businessLocation, REQUIRED `businessImage` file part
 *       (JPG/PNG/WebP, max 5 MB) and OPTIONAL `businessVideo`
 *       (MP4/WebM, max 50 MB). Creates a business for the logged-in
 *       ব্যবসায়ী account; whether one account may hold several
 *       businesses is a backend/product decision — the endpoint must
 *       answer a clear Bangla error instead of silently overwriting
 *       the registration business.
 *
 *   POST /markets/requests  multipart/form-data -> MarketRequest
 *     MARKET RULE (user decision, 2026-12-14): a ব্যবসায়ী sends a
 *     market creation REQUEST and admin approves it — the market is
 *     created only after admin approval, never directly by the
 *     ব্যবসায়ী and not admin-only creation.
 *     text fields: name, location (লোকেশন, not ঠিকানা),
 *       description, contactPhone
 *     file part: `image` (JPG/PNG/WebP, max 5 MB)
 *     Creates a PENDING request (status "pending"); a pending or
 *     rejected market must NOT appear in GET /markets — only
 *     approved markets are live there.
 *   GET  /markets/requests              -> { items: MarketRequest[] }
 *     (admin session only; pending + decided, newest first)
 *   POST /markets/requests/:id/approve  -> MarketRequest
 *     (admin only; creates the live market from the request)
 *   POST /markets/requests/:id/reject   -> MarketRequest
 *     (admin only; request stays visible, marked rejected)
 *     and notify admin (GET /notifications item, href
 *     /dashboard/markets) when a request arrives, and notify the
 *     requesting ব্যবসায়ী when admin decides. No field may be
 *     dropped: id, requesterId, requesterName, businessId (seller
 *     UUID), businessName, name, location, description,
 *     contactPhone, image, status, requestedAt, decidedAt,
 *     decidedBy all need DB columns.
 *
 * Until these endpoints exist the forms submit for real and show
 * the honest error popup — never fake success, never demo data
 * (user rule, 2026-12-13).
 */

/** One size/colour variant row of the product create form. */
export interface ProductVariantInput {
  size?: string;
  colour?: string;
  stockQuantity?: number;
  /** 0-based index into the product images for this colour. */
  imageIndex?: number;
}

export interface ProductCreateInput {
  name: string;
  /** Stable category key (lib/config/business-categories.ts). */
  category: string;
  description: string;
  /** মূল্য (single price), taka. */
  retailPrice: number;
  /** Legacy column kept in sync with retailPrice; never shown. */
  wholesalePrice?: number;
  stockQuantity: number;
  variants: ProductVariantInput[];
  /** 1–10 product photos; sent as repeated multipart `images` parts. */
  images: File[];
  /** Optional product video; multipart `video`. */
  video?: File;
  offerPrice?: number; offerPercent?: number;
  offerStartsAt?: string; offerEndsAt?: string;
}

export interface ProductCreateResult {
  id: string;
  name: string;
}

export interface BusinessCreateInput {
  business: BusinessInfoInput;
  /** Business photos 1–10, first = cover; multipart `businessImages`. */
  businessImages: File[];
  /** Optional business video; multipart `businessVideo`. */
  businessVideo?: File;
}

export interface BusinessCreateResult {
  id: string;
  name: string;
}

export type MarketRequestStatus = "pending" | "approved" | "rejected";

export interface MarketRequestInput {
  name: string;
  /** মার্কেটের লোকেশন (user wording: লোকেশন, not ঠিকানা) */
  location: string;
  description: string;
  /** Contact phone, Bangladeshi mobile normalised to 01XXXXXXXXX. */
  contactPhone: string;
  /** Market photos 1–10, first = cover; multipart `images` parts. */
  images: File[];
  /** Optional market video; multipart `video`. */
  video?: File;
}

export interface MarketRequest {
  /** Request id (stable across approve/reject). */
  id: string;
  /** Requesting ব্যবসায়ী account id. */
  requesterId: string;
  requesterName: string;
  /** Requester's business/seller UUID, once resolved. */
  businessId: string | null;
  businessName?: string;
  name: string;
  location: string;
  description: string;
  contactPhone: string;
  imageUrl?: string | null;
  status: MarketRequestStatus;
  requestedAt: string;
  /** When admin decided; null while pending. */
  decidedAt: string | null;
  /** Admin account id that decided; null while pending. */
  decidedBy: string | null;
}

export interface MarketRequestList {
  items: MarketRequest[];
}
