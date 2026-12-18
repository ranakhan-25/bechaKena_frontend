"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

import { landingContainerClass } from "@/components/landing/landing-section";
import { ShareIconButton, ShareModal, type ShareTarget } from "@/components/share/share-modal";
import { CompareIconButton, CompareProvider } from "@/components/shop/compare";
import { GalleryViewer } from "@/components/shop/gallery-viewer";
import { PriceWithHistory, type ShopItem } from "@/components/shop/item-details";
import { ShopCard } from "@/components/shop/shop-card";
import { CentreModal } from "@/components/ui/centre-modal";
import { ApiError } from "@/lib/api/client";
import { orderService, publicService } from "@/lib/api/project-api";
import { useAuth } from "@/lib/auth/auth-context";
import { authHref } from "@/lib/auth/return-path";
import { routes } from "@/lib/constants/routes";
import { useLanguage } from "@/lib/i18n/language-context";
import { cn } from "@/lib/utils/cn";
import type { ProductSearchItem } from "@/types/public";
import { FollowButton } from "@/components/shop/follow-button";
import { MessageSellerButton } from "@/components/messages/message-pages";

/**
 * Public details ROUTE pages (user rules, 2026-12-16): পণ্য
 * /products/[id], ব্যবসা /businesses/[id], মার্কেট /markets/[id].
 * Wide full-page layout — big gallery one side, price/variant/
 * quantity/buy the other, description + price history below.
 * Never a narrow modal. Real API data only, honest loading /
 * not-found states, bn/en, Bangla numerals, mobile compact.
 */

function BackBar({ href, label, trail }: { href: string; label: string; trail?: string }) {
  const { t } = useLanguage();
  return (
    <nav aria-label="breadcrumb" className="flex flex-wrap items-center gap-2 text-sm">
      <Link
        href={href}
        className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-900/15 bg-white px-3 py-1.5 font-bold text-emerald-800 shadow-sm transition hover:bg-emerald-50 active:scale-95"
      >
        ← {t.compareBuy.back}
      </Link>
      <span className="min-w-0 truncate text-stone-500">
        {label}
        {trail ? ` / ${trail}` : ""}
      </span>
    </nav>
  );
}

/** Loading / true not-found (404) / server error are three
 *  different states (bug fix, 2026-12-16): an API failure must
 *  never masquerade as "খুঁজে পাওয়া যায়নি". */
function DetailsState({ loading, error, onRetry, backHref, backLabel }: {
  loading: boolean; error?: unknown; onRetry?: () => void;
  backHref: string; backLabel: string;
}) {
  const { t } = useLanguage();
  const c = t.compareBuy;
  const isNotFound = error instanceof ApiError && error.status === 404;
  const isError = Boolean(error) && !isNotFound;
  return (
    <main className="bg-stone-50">
      <div className={cn(landingContainerClass, "py-5 sm:py-8")}>
        <BackBar href={backHref} label={backLabel} />
        <div className="mt-6 rounded-lg border-2 border-dashed border-emerald-200 bg-white/70 px-5 py-14 text-center">
          <p className="text-base font-bold text-stone-800 sm:text-lg">
            {loading ? c.loadingDetails : isError ? c.detailsError : c.itemNotFound}
          </p>
          {!loading ? (
            <p className="mx-auto mt-2 max-w-md text-sm text-stone-600">
              {isError ? c.detailsErrorBody : c.itemNotFoundBody}
            </p>
          ) : null}
          {isError && onRetry ? (
            <button type="button" onClick={onRetry}
              className="mt-4 rounded-lg bg-gradient-to-r from-emerald-700 to-teal-600 px-5 py-2.5 text-sm font-extrabold text-white shadow transition active:scale-95">
              {c.retry}
            </button>
          ) : null}
        </div>
      </div>
    </main>
  );
}

const inputClass =
  "w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-600";

function toShopItem(p: ProductSearchItem): ShopItem {
  return {
    kind: "products", id: p.id, name: p.name,
    images: p.images?.length ? p.images : p.imageUrl ? [p.imageUrl] : [],
    price: p.price, previousPrice: p.previousPrice,
    wholesalePrice: p.wholesalePrice, videoUrl: p.videoUrl, category: p.categoryName,
    businessName: p.businessName, location: p.location,
    stockQuantity: p.stockQuantity, description: p.description,
  };
}


/** Seller contact card (user rule, 2026-12-16): business name
 *  (details-route link), location, phone (tel: + copy), email
 *  (mailto: + copy). Missing data = line hidden, never fake. */
function SellerContact({ businessId, name, location, phone, email, productId }: {
  businessId?: string; name: string; location?: string | null;
  phone?: string | null; email?: string | null; productId?: string;
}) {
  const { t } = useLanguage();
  const c = t.compareBuy;
  const [copied, setCopied] = useState<string | null>(null);
  if (!phone && !email && !productId && !businessId) return null;
  const copy = async (value: string) => {
    try { await navigator.clipboard.writeText(value); setCopied(value); }
    catch { setCopied(null); }
  };
  const btn = "inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-lg px-4 py-2.5 text-sm font-extrabold text-white shadow transition active:scale-95 sm:flex-none sm:min-w-36";
  return (
    <section className="mt-4 rounded-lg border border-teal-900/10 bg-gradient-to-br from-teal-50 via-white to-amber-50 p-3 shadow-sm sm:p-4">
      <h2 className="text-sm font-extrabold text-stone-900 sm:text-base">{c.sellerContact}</h2>
      <p className="mt-1 text-sm text-stone-700">
        {businessId ? (
          <Link href={routes.businessDetails(businessId)}
            className="font-bold text-emerald-800 underline decoration-emerald-300 underline-offset-2">
            {name}
          </Link>
        ) : <span className="font-bold">{name}</span>}
        {location ? <span> · 📍 {location}</span> : null}
      </p>
      {phone ? <p className="mt-1 break-words text-sm font-semibold text-stone-800">📞 {phone}</p> : null}
      {email ? <p className="mt-0.5 break-all text-sm font-semibold text-stone-800">✉️ {email}</p> : null}
      <div className="mt-3 flex flex-wrap gap-2">
        {phone ? (
          <>
            <a href={`tel:${phone}`} className={cn(btn, "bg-gradient-to-r from-emerald-700 to-teal-600")}>
              📞 {c.callNow}
            </a>
            <button type="button" onClick={() => void copy(phone)}
              className="inline-flex min-h-11 items-center justify-center rounded-lg border border-emerald-300 bg-white px-4 py-2.5 text-sm font-bold text-emerald-800 transition active:scale-95">
              {copied === phone ? c.copied : c.copy}
            </button>
          </>
        ) : null}
        {email ? (
          <>
            <a href={`mailto:${email}`} className={cn(btn, "bg-gradient-to-r from-teal-600 to-amber-600")}>
              ✉️ {c.emailNow}
            </a>
            <button type="button" onClick={() => void copy(email)}
              className="inline-flex min-h-11 items-center justify-center rounded-lg border border-teal-300 bg-white px-4 py-2.5 text-sm font-bold text-teal-800 transition active:scale-95">
              {copied === email ? c.copied : c.copy}
            </button>
          </>
        ) : null}
        {productId ? <MessageSellerButton productId={productId} /> : null}
        {businessId ? <FollowButton businessId={businessId} /> : null}
      </div>
    </section>
  );
}

export function ProductDetailsPage({ id }: { id: string }) {
  const { t, language, formatNumber } = useLanguage();
  const c = t.compareBuy;
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [imageIndex, setImageIndex] = useState(0);
  const [shareTarget, setShareTarget] = useState<ShareTarget | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [colour, setColour] = useState("");
  const [size, setSize] = useState("");
  const [checkout, setCheckout] = useState(false);
  const [fulfilment, setFulfilment] = useState<"delivery" | "pickup">("delivery");
  const [location, setLocation] = useState("");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [method, setMethod] = useState<"bkash" | "nagad">("bkash");
  const [payMode, setPayMode] = useState<"online" | "manual">("online");
  const [sender, setSender] = useState("");
  const [trxId, setTrxId] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [wishlistOverride, setWishlistOverride] = useState<boolean | null>(null);
  const [loginPrompt, setLoginPrompt] = useState(false);
  const [placedOrderId, setPlacedOrderId] = useState<string | null>(null);
  const viewRecorded = useRef<string | null>(null);

  const query = useQuery({
    queryKey: ["product-details", id],
    queryFn: () => publicService.productDetails(id),
    retry: false,
  });
  const details = query.data;

  // View count: once per open; backend dedupes same viewer 30 min.
  useEffect(() => {
    if (viewRecorded.current === id) return;
    viewRecorded.current = id;
    void publicService.recordProductView(id).catch(() => undefined);
  }, [id]);

  const paymentOptionsQuery = useQuery({
    queryKey: ["payment-options"],
    queryFn: () => orderService.paymentOptions(),
    retry: false, staleTime: 60_000,
  });
  const wishlistQuery = useQuery({
    queryKey: ["my-wishlist"],
    queryFn: () => publicService.myWishlistIds(),
    enabled: Boolean(user),
    retry: false,
  });
  const wishlisted = wishlistOverride
    ?? wishlistQuery.data?.productIds.includes(id) ?? false;

  const toggleWishlist = useMutation({
    mutationFn: () => publicService.toggleWishlist(id),
    onSuccess: (result) => {
      setWishlistOverride(result.wishlisted);
      void queryClient.invalidateQueries({ queryKey: ["my-wishlist"] });
    },
    onError: (error) =>
      setMessage(error instanceof Error ? error.message : c.loginForWishlist),
  });

  const images = useMemo(() => details?.images ?? [], [details]);
  const variants = useMemo(() => details?.variants ?? [], [details]);
  const colours = [...new Set(variants.map((v) => v.colour).filter(Boolean))] as string[];
  const sizes = [...new Set(variants.map((v) => v.size).filter(Boolean))] as string[];

  if (query.isLoading || !details)
    return <DetailsState loading={query.isLoading} error={query.error} onRetry={() => void query.refetch()} backHref={routes.products} backLabel={t.shopPages.products.title} />;

  const price = details.offerActive && details.offerPrice ? details.offerPrice : details.retailPrice;
  const stock = details.stockQuantity;
  const payNumber = method === "bkash" ? details.business?.bkashNumber : details.business?.nagadNumber;
  const history = (details.priceHistory ?? []).filter((h) => h.oldRetailPrice != null);
  const related = details.relatedProducts ?? [];

  const pickColour = (value: string) => {
    setColour(value);
    const variant = variants.find((v) => v.colour === value && v.imageUrl);
    if (variant?.imageUrl) {
      const idx = images.indexOf(variant.imageUrl);
      if (idx >= 0) setImageIndex(idx);
    }
  };
  const clampQty = (value: number) => {
    const max = stock > 0 ? stock : 1;
    setQuantity(Math.min(max, Math.max(1, Number.isFinite(value) ? Math.floor(value) : 1)));
  };
  const placeOrder = async () => {
    setBusy(true);
    try {
      const online = payMode === "online" && paymentOptionsQuery.data?.sslcommerz;
      const order = await orderService.create({
        productId: id, quantity,
        variantSize: size || undefined, variantColour: colour || undefined,
        fulfilment, deliveryLocation: location || undefined,
        phone, paymentMethod: online ? "sslcommerz" : method,
        paymentSenderNumber: online ? undefined : sender || undefined,
        paymentTrxId: online ? undefined : trxId || undefined,
      });
      if (online && order.gatewayUrl) {
        setMessage(c.redirectingPayment);
        window.location.href = order.gatewayUrl;
        return;
      }
      setPlacedOrderId(order.id);
      setCheckout(false);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : c.orderPlaced);
    } finally {
      setBusy(false);
    }
  };

  return (
    <CompareProvider>
      <main className="bg-stone-50">
        <div className={cn(landingContainerClass, "py-4 sm:py-7")}>
          <BackBar href={routes.products} label={t.shopPages.products.title} trail={details.name} />

          <div className="mt-4 grid gap-4 sm:mt-5 sm:gap-6 lg:grid-cols-2">
            {/* Big gallery side */}
            <section className="min-w-0 rounded-lg border border-emerald-900/10 bg-white p-3 shadow-sm sm:p-4">
              {images.length || details.videoUrl ? (
                <GalleryViewer
                  large images={images} name={details.name}
                  videoUrl={details.videoUrl}
                  index={Math.min(imageIndex, Math.max(0, images.length - 1))}
                  onIndexChange={setImageIndex}
                />
              ) : (
                <div className="flex h-64 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-50 to-amber-50 text-6xl font-extrabold text-emerald-800 sm:h-96">
                  {details.name.charAt(0)}
                </div>
              )}
            </section>

            {/* Price / variant / quantity / buy side */}
            <section className="min-w-0 rounded-lg border border-emerald-900/10 bg-white p-4 shadow-sm sm:p-6">
              <h1 className="bk-title break-words text-xl font-extrabold leading-snug sm:text-3xl">
                {details.name}
              </h1>
              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-stone-600">
                {details.business ? (
                  <Link href={routes.businessDetails(details.business.id)}
                    className="font-bold text-emerald-800 underline decoration-emerald-300 underline-offset-2 hover:text-emerald-950">
                    {details.business.name}
                  </Link>
                ) : null}
                {details.business?.location ? <span>📍 {details.business.location}</span> : null}
                {details.categoryName || details.category ? (
                  <span className="rounded-lg bg-teal-50 px-2 py-0.5 text-xs font-bold text-teal-800">
                    {details.categoryName ?? details.category}
                  </span>
                ) : null}
                <span className={cn("rounded-lg px-2 py-0.5 text-xs font-bold",
                  stock > 0 ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-700")}>
                  {stock > 0 ? `${c.inStock} (${formatNumber(stock)})` : c.outOfStock}
                </span>
              </div>

              <div className="mt-4 flex flex-wrap items-end gap-x-4 gap-y-2">
                <span className="text-2xl sm:text-3xl">
                  <PriceWithHistory price={price}
                    previousPrice={details.offerActive ? details.retailPrice : details.previousPrice} />
                  {details.offerActive && details.offerPercent ? (
                    <span className="ml-2 rounded-lg bg-gradient-to-r from-rose-600 to-orange-500 px-2 py-1 align-middle text-xs font-extrabold text-white">
                      -{formatNumber(details.offerPercent)}% {c.offerRunning}
                    </span>
                  ) : null}
                </span>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <ShareIconButton label={t.adminManage.share} onClick={() => setShareTarget({
                  name: details.name, path: routes.productDetails(id),
                  text: details.business?.location, isPublic: true,
                })} />
                <CompareIconButton item={{
                  kind: "products", id, name: details.name, imageUrl: images[0],
                  price, wholesalePrice: details.wholesalePrice,
                  category: details.categoryName ?? details.category,
                  businessName: details.business?.name,
                  location: details.business?.location,
                  stockQuantity: stock, description: details.description,
                }} />
                <button
                  type="button"
                  aria-pressed={wishlisted}
                  disabled={toggleWishlist.isPending}
                  onClick={() => {
                    if (!user) {
                      setMessage(c.loginForWishlist);
                      return;
                    }
                    toggleWishlist.mutate();
                  }}
                  className={cn(
                    "inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-sm font-bold shadow-sm transition active:scale-95 disabled:opacity-60",
                    wishlisted
                      ? "border-transparent bg-gradient-to-r from-rose-600 to-amber-600 text-white"
                      : "border-emerald-900/15 bg-white text-stone-800 hover:border-rose-300",
                  )}
                >
                  {wishlisted ? "♥" : "♡"} {wishlisted ? c.removeWishlist : c.addWishlist}
                </button>
                {user && (user.role === "ADMIN" || ((user.role === "SHOPKEEPER" || user.role === "EMPLOYEE") && details.status !== "active")) ? (
                  <Link
                    href={routes.dashboardDetails("products", id)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-emerald-700/20 bg-emerald-50 px-3 text-sm font-bold text-emerald-800 shadow-sm transition hover:bg-emerald-100 active:scale-95"
                  >
                    ✏️ {c.editProduct}
                  </Link>
                ) : null}
              </div>

              <div className="mt-5 space-y-4 rounded-lg border border-emerald-100 bg-emerald-50/50 p-3 sm:p-4">
                {colours.length ? (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-sm font-bold text-stone-700">{c.colourLabel}:</span>
                    {colours.map((value) => (
                      <button key={value} type="button" onClick={() => pickColour(value)}
                        aria-pressed={colour === value}
                        className={cn("min-h-9 rounded-lg border px-3 py-1.5 text-sm font-semibold transition active:scale-95",
                          colour === value
                            ? "border-transparent bg-gradient-to-r from-emerald-700 to-amber-600 text-white"
                            : "border-stone-300 bg-white text-stone-800 hover:border-emerald-400")}>
                        {value}
                      </button>
                    ))}
                  </div>
                ) : null}
                {sizes.length ? (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-sm font-bold text-stone-700">{c.sizeLabel}:</span>
                    {sizes.map((value) => (
                      <button key={value} type="button" onClick={() => setSize(value)}
                        aria-pressed={size === value}
                        className={cn("min-h-9 rounded-lg border px-3 py-1.5 text-sm font-semibold transition active:scale-95",
                          size === value
                            ? "border-transparent bg-gradient-to-r from-emerald-700 to-amber-600 text-white"
                            : "border-stone-300 bg-white text-stone-800 hover:border-emerald-400")}>
                        {value}
                      </button>
                    ))}
                  </div>
                ) : null}
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-sm font-bold text-stone-700">{c.quantity}</span>
                  <span className="flex items-center gap-1">
                    <button type="button" aria-label="−" onClick={() => clampQty(quantity - 1)}
                      className="h-10 w-10 rounded-lg border border-stone-300 bg-white text-lg font-bold active:scale-95">−</button>
                    <input type="number" min={1} max={stock || undefined} value={quantity}
                      aria-label={c.quantity}
                      onChange={(e) => clampQty(Number(e.target.value))}
                      className="h-10 w-16 rounded-lg border border-stone-300 text-center text-base font-bold" />
                    <button type="button" aria-label="+" onClick={() => clampQty(quantity + 1)}
                      className="h-10 w-10 rounded-lg border border-stone-300 bg-white text-lg font-bold active:scale-95">+</button>
                  </span>
                  <span className="text-base font-extrabold text-emerald-900 sm:text-lg">
                    {c.total}: ৳{formatNumber(price * quantity)}
                  </span>
                </div>

                {stock <= 0 ? (
                  <button type="button" disabled
                    className="w-full cursor-not-allowed rounded-lg bg-stone-300 px-6 py-3.5 text-base font-extrabold text-stone-600 sm:w-auto sm:min-w-56">
                    {c.outOfStock}
                  </button>
                ) : !checkout ? (
                  <button type="button"
                    onClick={() => {
                      if (!user) {
                        setLoginPrompt(true);
                        return;
                      }
                      setCheckout(true);
                      requestAnimationFrame(() =>
                        document.getElementById("bk-checkout")
                          ?.scrollIntoView({ behavior: "smooth", block: "center" }));
                    }}
                    className="w-full rounded-lg bg-gradient-to-r from-emerald-700 via-teal-600 to-amber-600 px-6 py-3.5 text-base font-extrabold text-white shadow-md transition hover:-translate-y-0.5 hover:shadow-lg active:scale-[0.98] sm:w-auto sm:min-w-56 sm:text-lg">
                    {c.buyNow} · ৳{formatNumber(price * quantity)}
                  </button>
                ) : (
                  <div id="bk-checkout" className="grid scroll-mt-24 gap-2 sm:grid-cols-2">
                    <p className="rounded-lg bg-white px-3 py-2 text-sm font-bold text-emerald-900 shadow-sm sm:col-span-2">
                      {details.name}
                      {[colour, size].filter(Boolean).length
                        ? ` · ${[colour, size].filter(Boolean).join(" / ")}` : ""}
                      {" · "}{c.quantity}: {formatNumber(quantity)}
                      {" · "}{c.total}: ৳{formatNumber(price * quantity)}
                    </p>
                    <select value={fulfilment} aria-label={c.delivery}
                      onChange={(e) => setFulfilment(e.target.value as "delivery" | "pickup")} className={inputClass}>
                      <option value="delivery">{c.delivery}</option>
                      <option value="pickup">{c.pickup}</option>
                    </select>
                    <input value={phone} onChange={(e) => setPhone(e.target.value)}
                      placeholder={c.phone} className={inputClass} />
                    {fulfilment === "delivery" ? (
                      <input value={location} onChange={(e) => setLocation(e.target.value)}
                        placeholder={c.deliveryLocation} className={cn(inputClass, "sm:col-span-2")} />
                    ) : null}
                    <div className="grid gap-2 sm:col-span-2">
                      <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-emerald-300 bg-white px-3 py-2.5 text-sm font-bold text-stone-800 has-checked:bg-emerald-50">
                        <input type="radio" name="payMode" checked={payMode === "online"}
                          disabled={!paymentOptionsQuery.data?.sslcommerz}
                          onChange={() => setPayMode("online")}
                          className="h-4 w-4 accent-emerald-700" />
                        <span className="min-w-0">
                          {c.payOnline}
                          {paymentOptionsQuery.data?.testMode ? (
                            <span className="ml-2 rounded-lg bg-amber-100 px-1.5 py-0.5 text-[11px] font-extrabold text-amber-900">
                              {c.testMode}
                            </span>
                          ) : null}
                          {!paymentOptionsQuery.data?.sslcommerz ? (
                            <span className="block text-xs font-semibold text-stone-500">{c.onlineNotReady}</span>
                          ) : null}
                        </span>
                      </label>
                      <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm font-bold text-stone-800 has-checked:bg-emerald-50">
                        <input type="radio" name="payMode" checked={payMode === "manual"}
                          onChange={() => setPayMode("manual")}
                          className="h-4 w-4 accent-emerald-700" />
                        {c.payManual}
                      </label>
                    </div>
                    {payMode === "manual" ? (
                    <>
                    <select value={method} aria-label={c.paymentMethod}
                      onChange={(e) => setMethod(e.target.value as "bkash" | "nagad")} className={inputClass}>
                      <option value="bkash">bKash</option>
                      <option value="nagad">Nagad</option>
                    </select>
                    <p className="flex items-center break-words text-sm font-semibold text-stone-700">
                      {payNumber ? c.payTo(method === "bkash" ? "bKash" : "Nagad", payNumber) : c.noPaymentNumber}
                    </p>
                    <input value={sender} onChange={(e) => setSender(e.target.value)}
                      placeholder={c.senderNumber} className={inputClass} />
                    <input value={trxId} onChange={(e) => setTrxId(e.target.value)}
                      placeholder={c.trxId} className={inputClass} />
                    </>
                    ) : null}
                    <button type="button" disabled={busy} onClick={() => void placeOrder()}
                      className="rounded-lg bg-gradient-to-r from-emerald-700 via-teal-600 to-amber-600 px-5 py-3 text-sm font-extrabold text-white shadow transition hover:-translate-y-0.5 disabled:opacity-60 sm:col-span-2 sm:text-base">
                      {busy ? c.ordering : `${c.placeOrder} · ৳${formatNumber(price * quantity)}`}
                    </button>
                  </div>
                )}
              </div>
            </section>
          </div>

          {details.business ? (
            <SellerContact businessId={details.business.id} name={details.business.name}
              location={details.business.location} productId={details.id}
              phone={details.business.phone} email={details.business.email} />
          ) : null}

          {/* Description + price history below, full width */}
          <div className="mt-4 grid gap-4 sm:mt-6 sm:gap-6 lg:grid-cols-2">
            {details.description ? (
              <section className="min-w-0 rounded-lg border border-emerald-900/10 bg-white p-4 shadow-sm sm:p-6">
                <h2 className="text-base font-extrabold text-stone-900 sm:text-xl">{c.description}</h2>
                <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-stone-700 sm:text-base">
                  {details.description}
                </p>
              </section>
            ) : null}
            {history.length ? (
              <section className="min-w-0 rounded-lg border border-amber-900/10 bg-amber-50/60 p-4 shadow-sm sm:p-6">
                <h2 className="text-base font-extrabold text-stone-900 sm:text-xl">{c.priceHistory}</h2>
                <ul className="mt-2 space-y-1.5 text-sm text-stone-700 sm:text-base">
                  {history.slice(0, 10).map((h, i) => (
                    <li key={i} className="flex flex-wrap justify-between gap-2 rounded-lg bg-white px-3 py-2 shadow-sm">
                      <span>{new Date(h.changedAt).toLocaleDateString(language === "bn" ? "bn-BD" : "en-GB")}</span>
                      <span className="font-bold">
                        <s className="mr-1.5 font-normal text-stone-400">৳{formatNumber(h.oldRetailPrice!)}</s>
                        ৳{formatNumber(h.newRetailPrice)}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </div>

          {related.length ? (
            <section className="mt-6 sm:mt-8">
              <h2 className="bk-title text-lg font-extrabold sm:text-2xl">{c.relatedProducts}</h2>
              <RelatedGrid items={related} />
            </section>
          ) : null}
        </div>
      </main>
      {/* Mobile sticky order bar (user rule, 2026-12-16) */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-emerald-900/10 bg-white/95 px-3 py-2 shadow-lg backdrop-blur lg:hidden"
        style={{ paddingBottom: "max(0.5rem, env(safe-area-inset-bottom))" }}>
        <div className="mx-auto flex max-w-7xl items-center gap-3">
          <span className="min-w-0">
            <span className="block text-[11px] font-bold text-stone-500">{c.price}</span>
            <span className="block truncate text-base font-extrabold text-emerald-900">
              ৳{formatNumber(price * quantity)}
            </span>
          </span>
          <button type="button" disabled={stock <= 0}
            onClick={() => {
              if (!user) {
                setLoginPrompt(true);
                return;
              }
              setCheckout(true);
              requestAnimationFrame(() =>
                document.getElementById("bk-checkout")
                  ?.scrollIntoView({ behavior: "smooth", block: "center" }));
            }}
            className="ml-auto min-h-11 flex-1 rounded-lg bg-gradient-to-r from-emerald-700 via-teal-600 to-amber-600 px-5 py-3 text-base font-extrabold text-white shadow transition active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-stone-300 disabled:text-stone-600 sm:flex-none sm:min-w-48">
            {stock <= 0 ? c.outOfStock : c.buyNow}
          </button>
        </div>
      </div>
      <div aria-hidden className="h-20 lg:hidden" />
      <ShareModal key={shareTarget?.path ?? "none"} target={shareTarget} onClose={() => setShareTarget(null)} />
      {loginPrompt ? (
        <CentreModal open kind="info" title={c.buyNow} message={c.loginToBuy}
          onClose={() => setLoginPrompt(false)}
          actions={[
            { label: c.login, primary: true,
              href: authHref("login", "CUSTOMER", routes.productDetails(id)) },
            { label: c.register,
              href: authHref("register", "CUSTOMER", routes.productDetails(id)) },
          ]} />
      ) : null}
      {placedOrderId ? (
        <CentreModal open kind="success" title={c.buyNow}
          message={`${c.orderPlaced} ${c.orderNumber}: #${placedOrderId.slice(0, 8).toUpperCase()}`}
          onClose={() => setPlacedOrderId(null)}
          actions={[
            { label: c.viewMyOrders, primary: true, href: routes.dashboardSection("orders") },
            { label: t.createForms.modalOk, onClick: () => setPlacedOrderId(null) },
          ]} />
      ) : null}
      {message ? (
        <CentreModal open kind="info" title={details.name} message={message}
          onClose={() => setMessage(null)}
          actions={[{ label: t.createForms.modalOk, primary: true, onClick: () => setMessage(null) }]} />
      ) : null}
    </CompareProvider>
  );
}

function RelatedGrid({ items }: { items: ProductSearchItem[] }) {
  const [shareTarget, setShareTarget] = useState<ShareTarget | null>(null);
  return (
    <>
      <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
        {items.slice(0, 10).map((p) => (
          <ShopCard key={p.id} item={toShopItem(p)}
            meta={[p.businessName, p.categoryName].filter(Boolean) as string[]}
            onShare={setShareTarget} />
        ))}
      </ul>
      <ShareModal key={shareTarget?.path ?? "none"} target={shareTarget} onClose={() => setShareTarget(null)} />
    </>
  );
}

export function BusinessDetailsPage({ id }: { id: string }) {
  const { t, formatNumber } = useLanguage();
  const c = t.compareBuy;
  const [imageIndex, setImageIndex] = useState(0);
  const [shareTarget, setShareTarget] = useState<ShareTarget | null>(null);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const perPage = 10;
  const query = useQuery({
    queryKey: ["business-details", id],
    queryFn: () => publicService.businessDetails(id),
    retry: false,
  });
  const details = query.data;
  if (query.isLoading || !details)
    return <DetailsState loading={query.isLoading} error={query.error} onRetry={() => void query.refetch()} backHref={routes.businesses} backLabel={t.shopPages.businesses.title} />;

  const needle = search.trim().toLowerCase();
  const products = details.products.filter(
    (p) => !needle || p.name.toLowerCase().includes(needle));
  const pages = Math.max(1, Math.ceil(products.length / perPage));
  const pageItems = products.slice((page - 1) * perPage, page * perPage);

  return (
    <CompareProvider>
      <main className="bg-stone-50">
        <div className={cn(landingContainerClass, "py-4 sm:py-7")}>
          <BackBar href={routes.businesses} label={t.shopPages.businesses.title} trail={details.name} />
          <div className="mt-4 grid gap-4 sm:mt-5 sm:gap-6 lg:grid-cols-2">
            <section className="min-w-0 rounded-lg border border-emerald-900/10 bg-white p-3 shadow-sm sm:p-4">
              {details.images.length || details.videoUrl ? (
                <GalleryViewer large images={details.images} name={details.name}
                  videoUrl={details.videoUrl}
                  index={Math.min(imageIndex, Math.max(0, details.images.length - 1))}
                  onIndexChange={setImageIndex} />
              ) : (
                <div className="flex h-64 items-center justify-center rounded-lg bg-gradient-to-br from-teal-50 to-amber-50 text-6xl font-extrabold text-teal-800 sm:h-96">
                  {details.name.charAt(0)}
                </div>
              )}
            </section>
            <section className="min-w-0 rounded-lg border border-emerald-900/10 bg-white p-4 shadow-sm sm:p-6">
              <h1 className="bk-title break-words text-xl font-extrabold leading-snug sm:text-3xl">{details.name}</h1>
              <dl className="mt-4 space-y-2.5 text-sm text-stone-700 sm:text-base">
                {details.categoryName || details.category ? (
                  <div className="flex flex-wrap gap-2">
                    <dt className="font-bold text-stone-900">{c.category}:</dt>
                    <dd>{details.categoryName ?? details.category}</dd>
                  </div>
                ) : null}
                <div className="flex flex-wrap gap-2">
                  <dt className="font-bold text-stone-900">{c.location}:</dt>
                  <dd className="break-words">{details.location}</dd>
                </div>
                {details.market ? (
                  <div className="flex flex-wrap gap-2">
                    <dt className="font-bold text-stone-900">{t.shopPages.markets.title}:</dt>
                    <dd>
                      <Link href={routes.marketDetails(details.market.id)}
                        className="font-bold text-emerald-800 underline decoration-emerald-300 underline-offset-2">
                        {details.market.name}
                      </Link>
                      {details.market.location ? ` · ${details.market.location}` : ""}
                    </dd>
                  </div>
                ) : null}
                <div className="flex flex-wrap gap-2">
                  <dt className="font-bold text-stone-900">{c.productCountLabel}:</dt>
                  <dd>{formatNumber(details.productCount)}</dd>
                </div>
              </dl>
              <div className="mt-5 flex flex-wrap items-center gap-2">
                <ShareIconButton label={t.adminManage.share} onClick={() => setShareTarget({
                  name: details.name, path: routes.businessDetails(id),
                  text: details.location, isPublic: true,
                })} />
                <CompareIconButton item={{
                  kind: "businesses", id, name: details.name,
                  imageUrl: details.images[0],
                  category: details.categoryName ?? details.category,
                  location: details.location,
                }} />
              </div>
            </section>
          </div>

          <SellerContact businessId={id} name={details.name} location={details.location}
            phone={details.phone} email={details.email} />

          <section className="mt-6 sm:mt-8">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="bk-title text-lg font-extrabold sm:text-2xl">{c.businessProducts}</h2>
              <input value={search} aria-label={c.searchProduct}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                placeholder={c.searchProduct}
                className="ml-auto w-full min-w-0 rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-600 sm:w-64" />
            </div>
            {pageItems.length === 0 ? (
              <p className="mt-3 rounded-lg border-2 border-dashed border-emerald-200 bg-white/70 px-4 py-10 text-center text-sm font-semibold text-stone-700">
                {c.noBusinessProducts}
              </p>
            ) : (
              <RelatedGrid items={pageItems} />
            )}
            {pages > 1 ? (
              <div className="mt-4 flex items-center justify-center gap-2 text-sm">
                <button type="button" disabled={page <= 1} onClick={() => setPage(page - 1)}
                  className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 font-semibold disabled:opacity-40">‹</button>
                <span>{formatNumber(page)} / {formatNumber(pages)}</span>
                <button type="button" disabled={page >= pages} onClick={() => setPage(page + 1)}
                  className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 font-semibold disabled:opacity-40">›</button>
              </div>
            ) : null}
          </section>
        </div>
      </main>
      <ShareModal key={shareTarget?.path ?? "none"} target={shareTarget} onClose={() => setShareTarget(null)} />
    </CompareProvider>
  );
}

export function MarketDetailsPage({ id }: { id: string }) {
  const { t, formatNumber } = useLanguage();
  const c = t.compareBuy;
  const [imageIndex, setImageIndex] = useState(0);
  const [shareTarget, setShareTarget] = useState<ShareTarget | null>(null);
  const query = useQuery({
    queryKey: ["market-details", id],
    queryFn: () => publicService.marketDetails(id),
    retry: false,
  });
  const details = query.data;
  if (query.isLoading || !details)
    return <DetailsState loading={query.isLoading} error={query.error} onRetry={() => void query.refetch()} backHref={routes.markets} backLabel={t.shopPages.markets.title} />;

  return (
    <CompareProvider>
      <main className="bg-stone-50">
        <div className={cn(landingContainerClass, "py-4 sm:py-7")}>
          <BackBar href={routes.markets} label={t.shopPages.markets.title} trail={details.name} />
          <div className="mt-4 grid gap-4 sm:mt-5 sm:gap-6 lg:grid-cols-2">
            <section className="min-w-0 rounded-lg border border-emerald-900/10 bg-white p-3 shadow-sm sm:p-4">
              {details.images.length || details.videoUrl ? (
                <GalleryViewer large images={details.images} name={details.name}
                  videoUrl={details.videoUrl}
                  index={Math.min(imageIndex, Math.max(0, details.images.length - 1))}
                  onIndexChange={setImageIndex} />
              ) : (
                <div className="flex h-64 items-center justify-center rounded-lg bg-gradient-to-br from-amber-50 to-emerald-50 text-6xl font-extrabold text-amber-800 sm:h-96">
                  {details.name.charAt(0)}
                </div>
              )}
            </section>
            <section className="min-w-0 rounded-lg border border-emerald-900/10 bg-white p-4 shadow-sm sm:p-6">
              <h1 className="bk-title break-words text-xl font-extrabold leading-snug sm:text-3xl">{details.name}</h1>
              <dl className="mt-4 space-y-2.5 text-sm text-stone-700 sm:text-base">
                <div className="flex flex-wrap gap-2">
                  <dt className="font-bold text-stone-900">{c.location}:</dt>
                  <dd className="break-words">{details.location}</dd>
                </div>
                <div className="flex flex-wrap gap-2">
                  <dt className="font-bold text-stone-900">{c.businessCount}:</dt>
                  <dd>{formatNumber(details.businessCount)}</dd>
                </div>
              </dl>
              {details.description ? (
                <p className="mt-4 whitespace-pre-wrap break-words text-sm leading-relaxed text-stone-700 sm:text-base">
                  {details.description}
                </p>
              ) : null}
              <div className="mt-5 flex flex-wrap items-center gap-2">
                <ShareIconButton label={t.adminManage.share} onClick={() => setShareTarget({
                  name: details.name, path: routes.marketDetails(id),
                  text: details.location, isPublic: true,
                })} />
                <CompareIconButton item={{
                  kind: "markets", id, name: details.name,
                  imageUrl: details.images[0], location: details.location,
                  description: details.description ?? undefined,
                  businessCount: details.businessCount,
                }} />
              </div>
            </section>
          </div>

          <section className="mt-6 sm:mt-8">
            <h2 className="bk-title text-lg font-extrabold sm:text-2xl">{c.businessesInMarket}</h2>
            {details.businesses.length === 0 ? (
              <p className="mt-3 rounded-lg border-2 border-dashed border-emerald-200 bg-white/70 px-4 py-10 text-center text-sm font-semibold text-stone-700">
                {c.noMarketBusinesses}
              </p>
            ) : (
              <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
                {details.businesses.map((b) => (
                  <ShopCard key={b.id}
                    item={{
                      kind: "businesses", id: b.id, name: b.name,
                      images: b.images?.length ? b.images : b.imageUrl ? [b.imageUrl] : [],
                      category: b.categoryName ?? b.category, location: b.location, videoUrl: b.videoUrl,
                    }}
                    meta={[b.categoryName ?? b.category, b.location].filter(Boolean) as string[]}
                    onShare={setShareTarget} />
                ))}
              </ul>
            )}
          </section>
        </div>
      </main>
      <ShareModal key={shareTarget?.path ?? "none"} target={shareTarget} onClose={() => setShareTarget(null)} />
    </CompareProvider>
  );
}
