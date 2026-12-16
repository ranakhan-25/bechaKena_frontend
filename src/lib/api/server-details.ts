import { endpoints } from "@/lib/api/endpoints";
import { env } from "@/lib/config/env";

/**
 * Server-only public item fetch for details-page metadata
 * (generateMetadata). Same backend + envelope as the global
 * client; returns null when the item/backend is unavailable so
 * metadata falls back honestly instead of inventing copy.
 */
export interface ServerItemMeta {
  name: string;
  description: string;
  imageUrl: string | null;
}

async function fetchItem(path: string): Promise<Record<string, unknown> | null> {
  try {
    const res = await fetch(`${env.NEXT_PUBLIC_API_URL}${path}`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) return null;
    const payload = (await res.json().catch(() => null)) as
      | { success?: boolean; data?: Record<string, unknown> }
      | null;
    return payload?.success && payload.data ? payload.data : null;
  } catch {
    return null;
  }
}

function meta(
  data: Record<string, unknown> | null,
  fallbackDescription: string,
): ServerItemMeta | null {
  if (!data || typeof data.name !== "string") return null;
  const images = Array.isArray(data.images) ? data.images : [];
  const imageUrl =
    (typeof data.imageUrl === "string" && data.imageUrl) ||
    (typeof images[0] === "string" ? images[0] : null);
  const description =
    (typeof data.description === "string" && data.description.trim()) ||
    fallbackDescription;
  return { name: data.name, description: description.slice(0, 160), imageUrl };
}

export async function productMeta(id: string): Promise<ServerItemMeta | null> {
  const data = await fetchItem(`${endpoints.products.base}/${id}`);
  const business = data?.business as { name?: string } | null | undefined;
  const price = typeof data?.retailPrice === "number" ? data.retailPrice : null;
  const fallback = [
    business?.name,
    price != null ? `দাম ৳${price}` : null,
    "বেচাকেনায় কিনুন",
  ].filter(Boolean).join(" · ");
  return meta(data, fallback);
}

export async function businessMeta(id: string): Promise<ServerItemMeta | null> {
  const data = await fetchItem(`${endpoints.businesses.base}/${id}`);
  const fallback = [
    typeof data?.categoryName === "string" ? data.categoryName : null,
    typeof data?.location === "string" ? data.location : null,
    "বেচাকেনায় এই ব্যবসার পণ্য দেখুন",
  ].filter(Boolean).join(" · ");
  return meta(data, fallback);
}

export async function marketMeta(id: string): Promise<ServerItemMeta | null> {
  const data = await fetchItem(`${endpoints.markets.base}/${id}`);
  const fallback = [
    typeof data?.location === "string" ? data.location : null,
    "বেচাকেনায় এই মার্কেটের ব্যবসা দেখুন",
  ].filter(Boolean).join(" · ");
  return meta(data, fallback);
}
