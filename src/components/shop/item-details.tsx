"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { CompareIconButton, type CompareItem } from "@/components/shop/compare";
import { GalleryViewer } from "@/components/shop/gallery-viewer";
import { ShareIconButton, ShareModal, type ShareTarget } from "@/components/share/share-modal";
import { CentreModal } from "@/components/ui/centre-modal";
import { orderService, publicService } from "@/lib/api/project-api";
import { useAuth } from "@/lib/auth/auth-context";
import { authHref } from "@/lib/auth/return-path";
import { useLanguage } from "@/lib/i18n/language-context";
import { cn } from "@/lib/utils/cn";

export interface ShopItem {
  kind: "products" | "businesses" | "markets";
  id: string;
  name: string;
  images: string[];
  price?: number;
  previousPrice?: number | null;
  wholesalePrice?: number;
  category?: string;
  businessName?: string;
  location?: string;
  stockQuantity?: number;
  description?: string;
  businessCount?: number;
  analytics?: { viewCount: number; shareCount: number; wishlistCount: number };
}

/** Previous price ONLY from real history (user rule, 2026-12-16):
 *  never changed -> single price, no strikethrough, no badge. */
export function PriceWithHistory({ price, previousPrice }: { price: number; previousPrice?: number | null }) {
  const { language, formatNumber } = useLanguage();
  if (!previousPrice || previousPrice === price)
    return <span className="font-bold text-emerald-800">৳{formatNumber(price)}</span>;
  const diff = Math.round(Math.abs(((price - previousPrice) / previousPrice) * 100));
  const down = price < previousPrice;
  return (
    <span className="flex flex-wrap items-center gap-1.5">
      <span className="font-bold text-emerald-800">৳{formatNumber(price)}</span>
      <s className="text-xs text-stone-400">৳{formatNumber(previousPrice)}</s>
      <span className={cn("rounded-lg px-1.5 py-0.5 text-[11px] font-bold",
        down ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800")}>
        {down
          ? `${formatNumber(diff)}% ${language === "bn" ? "কমেছে" : "off"}`
          : language === "bn" ? "দাম বেড়েছে" : "Price increased"}
      </span>
    </span>
  );
}

/**
 * Card click details (user rules, 2026-12-16): centre modal with
 * 360 gallery, share + compare, colour variant select (gallery
 * jumps to that colour's photo when it exists), quantity +/− and
 * direct input (min 1, max stock, total updates live), buy now
 * with manual bKash/Nagad TrxID checkout. Price history list
 * from real history only.
 */
export function ItemDetailsModal({ item, onClose }: { item: ShopItem; onClose: () => void }) {
  const { t, language, formatNumber } = useLanguage();
  const c = t.compareBuy;
  const { user } = useAuth();
  const [imageIndex, setImageIndex] = useState(0);
  const [shareTarget, setShareTarget] = useState<ShareTarget | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [colour, setColour] = useState<string>("");
  const [size, setSize] = useState<string>("");
  const [checkout, setCheckout] = useState(false);
  const [fulfilment, setFulfilment] = useState<"delivery" | "pickup">("delivery");
  const [location, setLocation] = useState("");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [method, setMethod] = useState<"bkash" | "nagad">("bkash");
  const [sender, setSender] = useState("");
  const [trxId, setTrxId] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const detailsQuery = useQuery({
    queryKey: ["product-details", item.id],
    queryFn: () => publicService.productDetails(item.id),
    enabled: item.kind === "products",
    retry: false,
  });
  const details = detailsQuery.data;
  const images = details?.images?.length ? details.images : item.images;
  const price = details?.retailPrice ?? item.price ?? 0;
  const stock = details?.stockQuantity ?? item.stockQuantity;
  const variants = useMemo(() => details?.variants ?? [], [details]);
  const colours = [...new Set(variants.map((v) => v.colour).filter(Boolean))] as string[];
  const sizes = [...new Set(variants.map((v) => v.size).filter(Boolean))] as string[];
  const payNumber = method === "bkash" ? details?.business?.bkashNumber : details?.business?.nagadNumber;
  const compareItem: CompareItem = {
    kind: item.kind, id: item.id, name: item.name, imageUrl: images[0],
    price: item.price, wholesalePrice: item.wholesalePrice, category: item.category,
    businessName: item.businessName, location: item.location,
    stockQuantity: stock, description: item.description, businessCount: item.businessCount,
  };

  const pickColour = (value: string) => {
    setColour(value);
    const variant = variants.find((v) => v.colour === value && v.imageUrl);
    if (variant?.imageUrl) {
      const idx = images.indexOf(variant.imageUrl);
      if (idx >= 0) setImageIndex(idx);
    }
  };

  const clampQty = (value: number) => {
    const max = stock != null && stock > 0 ? stock : 1;
    setQuantity(Math.min(max, Math.max(1, Number.isFinite(value) ? Math.floor(value) : 1)));
  };

  const placeOrder = async () => {
    setBusy(true);
    try {
      await orderService.create({
        productId: item.id, quantity,
        variantSize: size || undefined, variantColour: colour || undefined,
        fulfilment, deliveryLocation: location || undefined,
        phone, paymentMethod: method,
        paymentSenderNumber: sender || undefined, paymentTrxId: trxId || undefined,
      });
      setMessage(c.orderPlaced);
      setCheckout(false);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : c.orderPlaced);
    } finally { setBusy(false); }
  };

  const inputClass = "w-full rounded-lg border border-stone-300 px-3 py-2 text-sm outline-none focus:border-emerald-600";

  return (
    <CentreModal open kind="info" title={item.name} message={item.businessName ?? item.location ?? ""}
      onClose={onClose}
      actions={[{ label: t.createForms.modalOk, primary: true, onClick: onClose }]}>
      <div className="mt-3 space-y-3 text-left">
        <GalleryViewer images={images} name={item.name} index={Math.min(imageIndex, Math.max(0, images.length - 1))}
          onIndexChange={setImageIndex} />
        <div className="flex items-center gap-2">
          <ShareIconButton label={t.adminManage.share} onClick={() => setShareTarget({
            name: item.name, path: `/${item.kind}?id=${item.id}`,
            text: item.location, isPublic: true,
          })} />
          <CompareIconButton item={compareItem} />
          {item.price != null ? (
            <span className="ml-auto text-base sm:text-lg">
              <PriceWithHistory price={price} previousPrice={details?.previousPrice ?? item.previousPrice} />
            </span>
          ) : null}
        </div>
        <dl className="grid grid-cols-2 gap-x-3 gap-y-1 text-xs text-stone-700 sm:text-sm">
          {item.category ? <><dt className="font-semibold">{c.category}</dt><dd>{item.category}</dd></> : null}
          {item.businessName ? <><dt className="font-semibold">{c.business}</dt><dd>{item.businessName}</dd></> : null}
          {item.location ? <><dt className="font-semibold">{c.location}</dt><dd>{item.location}</dd></> : null}
          {stock != null ? <><dt className="font-semibold">{c.stock}</dt>
            <dd>{stock > 0 ? `${c.inStock} (${formatNumber(stock)})` : c.outOfStock}</dd></> : null}
          {item.wholesalePrice ? <><dt className="font-semibold">{c.wholesalePrice}</dt>
            <dd>৳{formatNumber(item.wholesalePrice)}</dd></> : null}
          {item.businessCount != null ? <><dt className="font-semibold">{c.businessCount}</dt>
            <dd>{formatNumber(item.businessCount)}</dd></> : null}
        </dl>
        {item.description ? <p className="text-sm leading-relaxed text-stone-700">{item.description}</p> : null}

        {details?.priceHistory?.length && details.priceHistory.some((h) => h.oldRetailPrice != null) ? (
          <div className="rounded-lg bg-stone-50 p-2.5 text-xs text-stone-700">
            <p className="mb-1 font-bold">{language === "bn" ? "দামের ইতিহাস" : "Price history"}</p>
            <ul className="space-y-0.5">
              {details.priceHistory.filter((h) => h.oldRetailPrice != null).slice(0, 5).map((h, i) => (
                <li key={i}>
                  {new Date(h.changedAt).toLocaleDateString(language === "bn" ? "bn-BD" : "en-GB")}:
                  {" "}৳{formatNumber(h.oldRetailPrice!)} → ৳{formatNumber(h.newRetailPrice)}
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {item.kind === "products" ? (
          <div className="space-y-3 rounded-lg border border-emerald-100 bg-emerald-50/50 p-3">
            {colours.length ? (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs font-bold text-stone-700">{language === "bn" ? "রঙ" : "Colour"}:</span>
                {colours.map((value) => (
                  <button key={value} type="button" onClick={() => pickColour(value)} aria-pressed={colour === value}
                    className={cn("rounded-lg border px-2.5 py-1 text-xs font-semibold",
                      colour === value ? "border-transparent bg-gradient-to-r from-emerald-700 to-amber-600 text-white"
                        : "border-stone-300 bg-white text-stone-800")}>
                    {value}
                  </button>
                ))}
              </div>
            ) : null}
            {sizes.length ? (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs font-bold text-stone-700">{language === "bn" ? "সাইজ" : "Size"}:</span>
                {sizes.map((value) => (
                  <button key={value} type="button" onClick={() => setSize(value)} aria-pressed={size === value}
                    className={cn("rounded-lg border px-2.5 py-1 text-xs font-semibold",
                      size === value ? "border-transparent bg-gradient-to-r from-emerald-700 to-amber-600 text-white"
                        : "border-stone-300 bg-white text-stone-800")}>
                    {value}
                  </button>
                ))}
              </div>
            ) : null}
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs font-bold text-stone-700">{c.quantity}</span>
              <span className="flex items-center gap-1">
                <button type="button" aria-label="−" onClick={() => clampQty(quantity - 1)}
                  className="h-8 w-8 rounded-lg border border-stone-300 bg-white font-bold">−</button>
                <input type="number" min={1} max={stock ?? undefined} value={quantity}
                  onChange={(e) => clampQty(Number(e.target.value))}
                  className="h-8 w-16 rounded-lg border border-stone-300 text-center text-sm" />
                <button type="button" aria-label="+" onClick={() => clampQty(quantity + 1)}
                  className="h-8 w-8 rounded-lg border border-stone-300 bg-white font-bold">+</button>
              </span>
              <span className="text-sm font-bold text-emerald-900">
                {c.total}: ৳{formatNumber(price * quantity)}
              </span>
            </div>
            {stock != null && stock <= 0 ? (
              <p className="text-sm font-semibold text-red-700">{c.outOfStock}</p>
            ) : !user || user.role !== "CUSTOMER" ? (
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm text-stone-700">{c.loginToBuy}</p>
                <Link href={authHref("login", "CUSTOMER", `/products?id=${item.id}`)}
                  className="rounded-lg bg-gradient-to-r from-emerald-700 via-teal-600 to-amber-600 px-4 py-2 text-sm font-bold text-white">{c.login}</Link>
                <Link href={authHref("register", "CUSTOMER", `/products?id=${item.id}`)}
                  className="rounded-lg border border-emerald-300 bg-white px-4 py-2 text-sm font-bold text-emerald-800">{c.register}</Link>
              </div>
            ) : !checkout ? (
              <button type="button" onClick={() => setCheckout(true)}
                className="w-full rounded-lg bg-gradient-to-r from-emerald-700 via-teal-600 to-amber-600 px-5 py-2.5 text-sm font-bold text-white shadow sm:w-auto">
                {c.buyNow}
              </button>
            ) : (
              <div className="grid gap-2 sm:grid-cols-2">
                <select value={fulfilment} onChange={(e) => setFulfilment(e.target.value as "delivery" | "pickup")} className={inputClass}>
                  <option value="delivery">{c.delivery}</option>
                  <option value="pickup">{c.pickup}</option>
                </select>
                <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder={c.phone} className={inputClass} />
                {fulfilment === "delivery" ? (
                  <input value={location} onChange={(e) => setLocation(e.target.value)}
                    placeholder={c.deliveryLocation} className={cn(inputClass, "sm:col-span-2")} />
                ) : null}
                <select value={method} onChange={(e) => setMethod(e.target.value as "bkash" | "nagad")} className={inputClass}>
                  <option value="bkash">bKash</option>
                  <option value="nagad">Nagad</option>
                </select>
                <p className="flex items-center text-xs font-semibold text-stone-700">
                  {payNumber ? c.payTo(method === "bkash" ? "bKash" : "Nagad", payNumber) : c.noPaymentNumber}
                </p>
                <input value={sender} onChange={(e) => setSender(e.target.value)} placeholder={c.senderNumber} className={inputClass} />
                <input value={trxId} onChange={(e) => setTrxId(e.target.value)} placeholder={c.trxId} className={inputClass} />
                <button type="button" disabled={busy} onClick={() => void placeOrder()}
                  className="rounded-lg bg-gradient-to-r from-emerald-700 via-teal-600 to-amber-600 px-5 py-2.5 text-sm font-bold text-white shadow disabled:opacity-60 sm:col-span-2">
                  {busy ? c.ordering : `${c.placeOrder} · ৳${formatNumber(price * quantity)}`}
                </button>
              </div>
            )}
            {message ? <p role="status" className="text-sm font-semibold text-emerald-800">{message}</p> : null}
          </div>
        ) : null}
      </div>
      <ShareModal key={shareTarget?.path ?? "none"} target={shareTarget} onClose={() => setShareTarget(null)} />
    </CentreModal>
  );
}
