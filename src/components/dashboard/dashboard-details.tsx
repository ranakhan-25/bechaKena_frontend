"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

import { LocalizedKeyChips } from "@/components/admin/localized-key-chips";
import { SendNotificationModal } from "@/components/admin/send-notification-modal";
import { PeriodSpendCards } from "@/components/dashboard/my-account-section";
import { CompareProvider } from "@/components/shop/compare";
import { GalleryViewer } from "@/components/shop/gallery-viewer";
import { PriceWithHistory } from "@/components/shop/item-details";
import { Calculator } from "@/components/ui/calculator";
import { CentreModal } from "@/components/ui/centre-modal";
import { MultiImageUpload } from "@/components/ui/multi-image-upload";
import {
  adminService, bakiService, complaintsService, creditorService,
  employeeService, expenseService, orderService, productEditService, publicService, saleService,
} from "@/lib/api/project-api";
import { ApiError } from "@/lib/api/client";
import { useAuth } from "@/lib/auth/auth-context";
import { dashboardConfigByRole } from "@/lib/config/dashboard-menus";
import { routes } from "@/lib/constants/routes";
import { useLanguage } from "@/lib/i18n/language-context";
import { cn } from "@/lib/utils/cn";

/**
 * Dashboard details ROUTE pages (user rules, 2026-12-16):
 * /dashboard/[section]/[id] for পণ্য, অর্ডার, বিক্রি, খরচ, বাকির
 * খাতা, পাওনাদার, কর্মচারী and admin ব্যবসা/মার্কেট/অভিযোগ/
 * ব্যবহারকারী/রোল. Details never open in a modal or inline
 * panel; form/entry, share, compare, confirm and centre-message
 * modals stay modal. Permission/ownership is enforced server-side
 * on every details API; the section guard mirrors the list page.
 */

const inputClass = "w-full rounded-lg border border-stone-300 bg-white px-2.5 py-2 text-sm outline-none focus:border-emerald-600";
const btnClass = "rounded-lg bg-gradient-to-r from-emerald-700 via-teal-600 to-amber-600 px-4 py-2 text-sm font-bold text-white shadow transition hover:-translate-y-0.5 active:scale-95 disabled:opacity-50";
const cardClass = "min-w-0 rounded-lg border border-emerald-900/10 bg-white p-4 shadow-sm sm:p-5";

function Shell({ section, title, children }: {
  section: string; title: string; children: ReactNode;
}) {
  const { t } = useLanguage();
  const router = useRouter();
  const backSection = section === "roles" ? "rolesPermissions" : section;
  return (
    <div className="space-y-4">
      <nav aria-label="breadcrumb" className="relative z-10 flex flex-wrap items-center gap-2 text-sm">
        <button
          type="button"
          onClick={() => {
            if (section === "myAccount" && typeof window !== "undefined" && window.history.length > 1) {
              router.back();
            } else {
              router.push(routes.dashboardSection(backSection));
            }
          }}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-emerald-900/15 bg-white px-3 py-1.5 font-bold text-emerald-800 shadow-sm transition hover:bg-emerald-50 active:scale-95"
        >
          ← {t.compareBuy.back}
        </button>
        <span className="min-w-0 truncate font-semibold text-stone-700">{title}</span>
      </nav>
      {children}
    </div>
  );
}

function State({ section, loading, error, onRetry }: {
  section: string; loading: boolean; error?: unknown; onRetry?: () => void;
}) {
  const { t } = useLanguage();
  const c = t.compareBuy;
  const isError = Boolean(error) && !(error instanceof ApiError && error.status === 404);
  return (
    <Shell section={section} title={c.details}>
      <div className="rounded-lg border-2 border-dashed border-emerald-200 bg-white/70 px-5 py-14 text-center">
        <p className="text-base font-bold text-stone-800">
          {loading ? c.loadingDetails : isError ? c.detailsError : c.itemNotFound}
        </p>
        {!loading ? (
          <p className="mt-2 text-sm text-stone-600">
            {isError ? c.detailsErrorBody : c.itemNotFoundBody}
          </p>
        ) : null}
        {isError && onRetry ? (
          <button type="button" onClick={onRetry} className={`${btnClass} mt-4`}>{c.retry}</button>
        ) : null}
      </div>
    </Shell>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-wrap gap-x-2 gap-y-0.5 border-b border-stone-100 py-2 text-sm last:border-0 sm:text-base">
      <dt className="font-bold text-stone-900">{label}:</dt>
      <dd className="min-w-0 break-words text-stone-700">{children}</dd>
    </div>
  );
}

function Notice({ message, onClose }: { message: string | null; onClose: () => void }) {
  const { t } = useLanguage();
  if (!message) return null;
  return (
    <CentreModal open kind="info" title={t.compareBuy.details} message={message}
      onClose={onClose}
      actions={[{ label: t.createForms.modalOk, primary: true, onClick: onClose }]} />
  );
}

export function DashboardDetails({ section, id }: { section: string; id: string }) {
  const { t } = useLanguage();
  const { user } = useAuth();
  const router = useRouter();
  const isSettings = section === "settings" || section === "adminSettings";
  const item = user
    ? dashboardConfigByRole[user.role]?.menus.find((m) => m.section === section)
    : undefined;
  const dynamicAllowed = Boolean(
    user && !item && !isSettings && section !== "roles" &&
    user.menus?.includes(section));
  const adminOnly = ["businesses", "markets", "disputes", "users", "roles"]
    .includes(section);
  const allowed = Boolean(user) && !isSettings &&
    (adminOnly ? user?.role === "ADMIN" : Boolean(item) || dynamicAllowed ||
      (section === "employees" && user?.role === "ADMIN"));

  useEffect(() => {
    if (user && !allowed) router.replace(routes.dashboard);
  }, [allowed, router, user]);

  if (!user || !allowed)
    return <p className="py-12 text-center font-medium text-stone-600">{t.common.loading}</p>;

  switch (section) {
    case "products": return <ProductDetails id={id} />;
    case "orders": return <OrderDetails id={id} />;
    case "sales": return <SaleDetails id={id} />;
    case "expenses": return <ExpenseDetails id={id} />;
    case "customerLedger": return <BakiDetails id={id} />;
    case "myAccount": return <MyAccountDetails id={id} />;
    case "creditors": return <CreditorDetails id={id} />;
    case "employees": return <EmployeeDetails id={id} />;
    case "businesses": return <AdminBusinessDetails id={id} />;
    case "markets": return <AdminMarketDetails id={id} />;
    case "disputes": return <ComplaintDetails id={id} />;
    case "users": return <AdminUserDetails id={id} />;
    case "roles": return <AdminRoleDetails id={id} />;
    default: return <State section={section} loading={false} />;
  }
}


/** Analytics people tabs (user rule, 2026-12-16): কারা দেখেছে |
 *  কারা share করেছে | কারা wishlist করেছে — photo, name, role,
 *  date/time, search + pagination, mobile compact cards. Only
 *  rendered when the server sent analytics (product.analytics
 *  permission or admin); the people API re-checks server-side. */
function AnalyticsPeople({ id, counts }: {
  id: string;
  counts: { viewCount: number; shareCount: number; wishlistCount: number };
}) {
  const { t, language, formatNumber } = useLanguage();
  const c = t.compareBuy;
  const [tab, setTab] = useState<"view" | "share" | "wishlist">("view");
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(5);
  const [search, setSearch] = useState("");
  const query = useQuery({
    queryKey: ["product-analytics-people", id, tab, page, perPage, search],
    queryFn: () => publicService.productAnalyticsPeople(id, { type: tab, page, perPage, search }),
    retry: false,
  });
  const tabs = [
    { key: "view" as const, label: c.whoViewed, count: counts.viewCount, cls: "bg-teal-600" },
    { key: "share" as const, label: c.whoShared, count: counts.shareCount, cls: "bg-emerald-600" },
    { key: "wishlist" as const, label: c.whoWishlisted, count: counts.wishlistCount, cls: "bg-rose-600" },
  ];
  const roleLabel = (role: string | null) =>
    role ? (t.profilePage.roles as Record<string, string>)[role] ?? role : c.guest;
  return (
    <div className="mt-5">
      <h2 className="text-base font-extrabold text-stone-900">{c.analytics}</h2>
      <div className="mt-2 grid grid-cols-3 gap-2">
        {tabs.map(({ key, label, count, cls }) => (
          <button key={key} type="button" aria-pressed={tab === key}
            onClick={() => { setTab(key); setPage(1); }}
            className={cn("rounded-lg px-2 py-2.5 text-center text-white shadow-sm transition hover:-translate-y-0.5 active:scale-95",
              cls, tab === key ? "ring-4 ring-emerald-500/30" : "opacity-70 hover:opacity-100")}>
            <span className="block text-[11px] font-bold sm:text-xs">{label}</span>
            <span className="block text-lg font-extrabold sm:text-xl">{formatNumber(count)}</span>
          </button>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <input value={search} placeholder={c.searchPeople}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          className={cn(inputClass, "min-w-36 flex-1")} />
        <label className="flex shrink-0 items-center gap-1 whitespace-nowrap text-sm text-stone-600">
          {c.perPage}
          <select value={perPage} onChange={(e) => { setPerPage(Number(e.target.value)); setPage(1); }}
            className={cn(inputClass, "w-auto")}>
            {[5, 10, 20, 50].map((n) => <option key={n} value={n}>{formatNumber(n)}</option>)}
          </select>
        </label>
      </div>
      {query.isLoading ? (
        <p className="py-6 text-center text-sm text-stone-600">{t.common.loading}</p>
      ) : (query.data?.items.length ?? 0) === 0 ? (
        <p className="mt-3 rounded-lg border-2 border-dashed border-teal-200 bg-teal-50/50 px-3 py-6 text-center text-sm font-semibold text-stone-700">
          {c.noAnalyticsPeople}
        </p>
      ) : (
        <ul className="mt-3 space-y-2">
          {query.data?.items.map((person, i) => (
            <li key={`${person.userId ?? "guest"}-${person.at}-${i}`}
              className="flex items-center gap-3 rounded-lg border border-teal-900/10 bg-white p-2.5 shadow-sm transition hover:bg-teal-50/60 sm:p-3">
              {person.imageUrl ? (
                <Image src={person.imageUrl} alt="" width={40} height={40} unoptimized
                  className="h-10 w-10 shrink-0 rounded-lg object-cover" />
              ) : (
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-teal-600 to-emerald-500 font-extrabold text-white">
                  {(person.name ?? c.guest).charAt(0)}
                </span>
              )}
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-bold text-stone-900">
                  {person.guest || !person.name ? c.guest : person.name}
                </span>
                <span className="block truncate text-xs text-stone-600">
                  {roleLabel(person.role)} ·{" "}
                  {new Date(person.at).toLocaleString(language === "bn" ? "bn-BD" : "en-GB")}
                </span>
              </span>
            </li>
          ))}
        </ul>
      )}
      {(query.data?.total ?? 0) > 0 ? (
        <div className="mt-3 flex items-center justify-center gap-2 text-sm">
          <button type="button" disabled={page <= 1} onClick={() => setPage(page - 1)}
            className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 font-semibold disabled:opacity-40">‹</button>
          <span>{formatNumber(page)} / {formatNumber(Math.max(1, Math.ceil((query.data?.total ?? 0) / perPage)))}</span>
          <button type="button" disabled={page * perPage >= (query.data?.total ?? 0)}
            onClick={() => setPage(page + 1)}
            className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 font-semibold disabled:opacity-40">›</button>
        </div>
      ) : null}
    </div>
  );
}

/* ---------------- ব্যবসায়ীর পণ্য (analytics permission rule kept) ---------------- */
function ProductDetails({ id }: { id: string }) {
  const { t, language, formatNumber } = useLanguage();
  const c = t.compareBuy;
  const [imageIndex, setImageIndex] = useState(0);
  const [analyticsModalSeen, setAnalyticsModalSeen] = useState(false);
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [editOpen, setEditOpen] = useState(false);
  const [lockModal, setLockModal] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", category: "", description: "", retailPrice: "", stockQuantity: "", videoUrl: "" });
  const [editImages, setEditImages] = useState<File[]>([]);
  const query = useQuery({
    queryKey: ["my-product-details", id],
    queryFn: () => publicService.myProductDetails(id),
    retry: false,
  });
  const d = query.data as Record<string, unknown> | undefined;
  if (query.isLoading || !d) return <State section="products" loading={query.isLoading} error={query.error} onRetry={() => void query.refetch()} />;
  const images = (d.images as string[]) ?? (d.image ? [d.image as string] : []);
  const analytics = d.analytics as
    { viewCount: number; shareCount: number; wishlistCount: number } | undefined;
  const history = ((d.priceHistory as Array<Record<string, unknown>>) ?? [])
    .filter((h) => h.oldRetailPrice != null);
  const variants = (d.variants as Array<Record<string, unknown>>) ?? [];
  const business = d.business as { id: string; name: string; location: string } | null;
  return (
    <CompareProvider>
      <Shell section="products" title={String(d.name)}>
        <div className="grid gap-4 lg:grid-cols-2">
          <section className={cardClass}>
            {images.length || d.videoUrl ? (
              <GalleryViewer large images={images} name={String(d.name)}
                videoUrl={(d.videoUrl as string | null) ?? null}
                index={Math.min(imageIndex, Math.max(0, images.length - 1))}
                onIndexChange={setImageIndex} />
            ) : (
              <div className="flex h-56 items-center justify-center rounded-lg bg-emerald-50 text-5xl font-extrabold text-emerald-800">
                {String(d.name).charAt(0)}
              </div>
            )}
          </section>
          <section className={cardClass}>
            <h1 className="break-words text-xl font-extrabold text-stone-900 sm:text-2xl">{String(d.name)}</h1>
            <dl className="mt-3">
              <Row label={c.price}>
                <PriceWithHistory price={Number(d.retailPrice)}
                  previousPrice={(d.previousPrice as number | null) ?? null} />
              </Row>
              <Row label={c.stock}>{formatNumber(Number(d.stockQuantity ?? 0))}</Row>
              <Row label={c.category}>{String(d.category ?? "—")}</Row>
              <Row label={c.status}>
                <span className={d.status === "active"
                  ? "rounded-lg bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-800"
                  : "rounded-lg bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-800"}>
                  {d.status === "active" ? c.published : d.status === "pending" ? c.pendingPublish : String(d.status ?? "—")}
                </span>
              </Row>
              {business ? (
                <Row label={c.business}>
                  <Link href={routes.businessDetails(business.id)}
                    className="font-bold text-emerald-800 underline decoration-emerald-300 underline-offset-2">
                    {business.name}
                  </Link>
                  {business.location ? ` · ${business.location}` : ""}
                </Row>
              ) : null}
              {d.description ? <Row label={c.description}>{String(d.description)}</Row> : null}
              {variants.length ? (
                <Row label={c.variant}>
                  {variants.map((v) => [v.colour, v.size].filter(Boolean).join(" / "))
                    .filter(Boolean).join(", ") || "—"}
                </Row>
              ) : null}
            </dl>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link href={routes.productDetails(id)}
                className="inline-block rounded-lg border border-emerald-300 bg-white px-4 py-2 text-sm font-bold text-emerald-800 transition hover:bg-emerald-50 active:scale-95">
                {c.viewPublicPage}
              </Link>
              {d.status !== "active" || user?.role === "ADMIN" ? (
                <button type="button" className={btnClass}
                  onClick={() => {
                    setForm({
                      name: String(d.name ?? ""), category: String(d.category ?? ""),
                      description: String(d.description ?? ""),
                      retailPrice: String(d.retailPrice ?? ""),
                      stockQuantity: String(d.stockQuantity ?? "0"),
                      videoUrl: String(d.videoUrl ?? ""),
                    });
                    setEditImages([]);
                    setEditOpen(!editOpen);
                  }}>
                  ✏️ {c.editProduct}
                </button>
              ) : (
                <>
                  <button type="button" onClick={() => setLockModal(true)}
                    className="rounded-lg border border-stone-300 bg-stone-50 px-4 py-2 text-sm font-bold text-stone-600">
                    🔒 {c.editProduct}
                  </button>
                  <button type="button" className={btnClass}
                    onClick={async () => {
                      await productEditService.requestChange(id).catch(() => undefined);
                      setNotice(c.requestSent);
                    }}>
                    {c.requestChange}
                  </button>
                </>
              )}
            </div>
            {editOpen ? (
              <form className="mt-4 grid gap-2.5 rounded-lg border border-emerald-200 bg-emerald-50/50 p-3"
                onSubmit={async (e) => {
                  e.preventDefault();
                  const fd = new FormData(e.currentTarget);
                  fd.set("name", form.name); fd.set("category", form.category);
                  fd.set("description", form.description);
                  fd.set("retailPrice", form.retailPrice);
                  fd.set("stockQuantity", form.stockQuantity);
                  fd.set("videoUrl", form.videoUrl);
                  for (const key of ["images", "video"]) {
                    const files = fd.getAll(key).filter((v): v is File => v instanceof File && v.size > 0);
                    fd.delete(key);
                    for (const f of files) fd.append(key, f);
                  }
                  if (editImages.length > 0) {
                    fd.delete("images");
                    for (const f of editImages) fd.append("images", f);
                  }
                  try {
                    await productEditService.update(id, fd);
                    setEditOpen(false);
                    await queryClient.invalidateQueries({ queryKey: ["my-product-details", id] });
                    setNotice(c.saved);
                  } catch (error) {
                    setNotice(error instanceof Error ? error.message : c.publishedLocked);
                  }
                }}>
                <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className={inputClass} aria-label={t.adminManage.name} />
                <div className="grid gap-2.5 sm:grid-cols-3">
                  <input required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className={inputClass} aria-label={c.category} />
                  <input required type="number" min="0" value={form.retailPrice}
                    onChange={(e) => setForm({ ...form, retailPrice: e.target.value })}
                    className={inputClass} aria-label={c.price} />
                  <input required type="number" min="0" value={form.stockQuantity}
                    onChange={(e) => setForm({ ...form, stockQuantity: e.target.value })}
                    className={inputClass} aria-label={c.stock} />
                </div>
                <textarea value={form.description} rows={3}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className={inputClass} aria-label={c.description} />
                <input value={form.videoUrl} onChange={(e) => setForm({ ...form, videoUrl: e.target.value })}
                  className={inputClass} placeholder="Video URL" />
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <input type="number" name="offerPrice" min="0" className={inputClass}
                    placeholder={c.offerPrice} defaultValue={String(d.offerPrice ?? "")} />
                  <input type="number" name="offerPercent" min="0" max="90" className={inputClass}
                    placeholder={c.offerPercent} />
                  <input type="datetime-local" name="offerStartsAt" className={inputClass}
                    aria-label={c.offerStarts} />
                  <input type="datetime-local" name="offerEndsAt" className={inputClass}
                    aria-label={c.offerEnds} />
                </div>
                <MultiImageUpload
                  id="edit-product-images"
                  label={t.createForms.productImages}
                  hint={t.createForms.productImagesHint}
                  chooseLabel={t.createForms.chooseProductImage}
                  addMoreLabel={t.createForms.addAnotherImage}
                  removeLabel={t.authForm.removePhoto}
                  coverLabel={t.createForms.coverImage}
                  value={editImages}
                  onChange={setEditImages}
                />
                <input type="file" name="video" accept="video/*" className="text-sm" />
                <button type="submit" className={btnClass}>{t.adminManage.save}</button>
              </form>
            ) : null}
            <CentreModal open={lockModal} kind="error" title={c.editProduct}
              message={c.publishedLocked} onClose={() => setLockModal(false)}
              actions={[{ label: t.createForms.modalOk, primary: true, onClick: () => setLockModal(false) }]} />
            <CentreModal open={Boolean(notice)} kind="success" title={c.editProduct}
              message={notice ?? ""} onClose={() => setNotice(null)}
              actions={[{ label: t.createForms.modalOk, primary: true, onClick: () => setNotice(null) }]} />
            {analytics ? (
              <AnalyticsPeople id={id} counts={analytics} />
            ) : (
              <>
                <p className="mt-5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-sm font-semibold text-amber-900">
                  {c.analyticsNoAccess}
                </p>
                {!analyticsModalSeen ? (
                  <CentreModal open kind="error" title={c.analytics}
                    message={c.analyticsNoAccess}
                    onClose={() => setAnalyticsModalSeen(true)}
                    actions={[{
                      label: t.createForms.modalOk, primary: true,
                      onClick: () => setAnalyticsModalSeen(true),
                    }]} />
                ) : null}
              </>
            )}
          </section>
        </div>
        {history.length ? (
          <section className={cn(cardClass, "bg-amber-50/60")}>
            <h2 className="text-base font-extrabold text-stone-900">{c.priceHistory}</h2>
            <ul className="mt-2 space-y-1.5 text-sm">
              {history.slice(0, 10).map((h, i) => (
                <li key={i} className="flex flex-wrap justify-between gap-2 rounded-lg bg-white px-3 py-2 shadow-sm">
                  <span>{new Date(String(h.changedAt)).toLocaleDateString(language === "bn" ? "bn-BD" : "en-GB")}</span>
                  <span className="font-bold">
                    <s className="mr-1.5 font-normal text-stone-400">৳{formatNumber(Number(h.oldRetailPrice))}</s>
                    ৳{formatNumber(Number(h.newRetailPrice))}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </Shell>
    </CompareProvider>
  );
}

/* ---------------- অর্ডার ---------------- */
function OrderDetails({ id }: { id: string }) {
  const { t, language, formatNumber } = useLanguage();
  const c = t.compareBuy;
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [notice, setNotice] = useState<string | null>(null);
  const query = useQuery({
    queryKey: ["order-details", id],
    queryFn: () => orderService.details(id),
    retry: false,
  });
  const order = query.data;
  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: ["order-details", id] });
    void queryClient.invalidateQueries({ queryKey: ["my-orders"] });
  };
  const act = async (fn: () => Promise<unknown>) => {
    try { await fn(); refresh(); }
    catch (error) { setNotice(error instanceof Error ? error.message : c.orders); }
  };
  if (query.isLoading || !order) return <State section="orders" loading={query.isLoading} />;
  const isSellerSide = user?.role === "SHOPKEEPER" || user?.role === "EMPLOYEE" || user?.role === "ADMIN";
  const pending = order.status === "pending_verification" || order.status === "pending_payment";
  return (
    <Shell section="orders" title={`${c.orderNo}: ${order.productName}`}>
      <section className={cardClass}>
        <div className="flex flex-wrap items-center gap-3">
          {order.productImage ? (
            <Image src={order.productImage} alt="" width={72} height={72} unoptimized
              className="h-16 w-16 rounded-lg object-cover sm:h-[4.5rem] sm:w-[4.5rem]" />
          ) : null}
          <div className="min-w-0">
            <h1 className="break-words text-lg font-extrabold text-stone-900 sm:text-2xl">
              <Link href={routes.productDetails(order.productId)}
                className="underline decoration-emerald-300 underline-offset-2 hover:text-emerald-800">
                {order.productName}
              </Link>
            </h1>
            <p className="text-sm text-stone-600">
              {c.status}: <span className="font-bold">{order.status}</span>
              {" · "}{new Date(order.createdAt).toLocaleString(language === "bn" ? "bn-BD" : "en-GB")}
            </p>
          </div>
          <span className="ml-auto text-lg font-extrabold text-emerald-800 sm:text-xl">
            ৳{formatNumber(order.totalPrice)}
          </span>
        </div>
        <dl className="mt-3">
          {order.customerName ? <Row label={c.buyerLabel}>{order.customerName}</Row> : null}
          {order.businessName ? <Row label={c.business}>{order.businessName}</Row> : null}
          <Row label={c.quantity}>{formatNumber(order.quantity)}</Row>
          {[order.variantColour, order.variantSize].filter(Boolean).length ? (
            <Row label={c.variant}>{[order.variantColour, order.variantSize].filter(Boolean).join(" / ")}</Row>
          ) : null}
          <Row label={c.price}>৳{formatNumber(order.unitPrice)}</Row>
          <Row label={c.paymentMethod}>
            {order.paymentMethod === "sslcommerz" ? "SSLCommerz" : order.paymentMethod === "bkash" ? "bKash" : "Nagad"}
            {order.paymentTrxId ? ` · TrxID: ${order.paymentTrxId}` : ""}
            {order.paymentSenderNumber ? ` · ${order.paymentSenderNumber}` : ""}
          </Row>
          <Row label={c.delivery}>{order.fulfilment === "delivery" ? c.delivery : c.pickup}</Row>
          {order.deliveryLocation ? <Row label={c.location}>{order.deliveryLocation}</Row> : null}
          <Row label={c.phone}>{order.phone}</Row>
        </dl>
        {isSellerSide ? (
          <div className="mt-4 flex flex-wrap gap-2">
            {pending ? (
              <>
                <button type="button" className={btnClass}
                  onClick={() => void act(() => orderService.confirm(id))}>{c.verifyConfirm}</button>
                <button type="button"
                  className="rounded-lg border border-red-300 bg-white px-4 py-2 text-sm font-bold text-red-700 transition hover:bg-red-50 active:scale-95"
                  onClick={() => void act(() => orderService.reject(id))}>{c.reject}</button>
              </>
            ) : null}
            {order.status === "confirmed" ? (
              <button type="button" className={btnClass}
                onClick={() => void act(() => orderService.setStatus(id, "packed"))}>{c.pack}</button>
            ) : null}
            {order.status === "packed" ? (
              <button type="button" className={btnClass}
                onClick={() => void act(() => orderService.setStatus(id, "delivered"))}>{c.delivered}</button>
            ) : null}
            {!["delivered", "rejected", "cancelled"].includes(order.status) ? (
              <button type="button"
                className="rounded-lg border border-red-300 bg-white px-4 py-2 text-sm font-bold text-red-700 transition hover:bg-red-50 active:scale-95"
                onClick={() => void act(() => orderService.setStatus(id, "cancelled"))}>{c.cancelOrder}</button>
            ) : null}
          </div>
        ) : null}
      </section>
      <Notice message={notice} onClose={() => setNotice(null)} />
    </Shell>
  );
}

/* ---------------- বিক্রি ---------------- */
function SaleDetails({ id }: { id: string }) {
  const { t, language, formatNumber } = useLanguage();
  const c = t.compareBuy;
  const query = useQuery({
    queryKey: ["sale-details", id],
    queryFn: () => saleService.details(id),
    retry: false,
  });
  const sale = query.data;
  if (query.isLoading || !sale) return <State section="sales" loading={query.isLoading} />;
  const payLabel = sale.paymentMethod === "cash" ? c.cash
    : sale.paymentMethod === "baki" ? c.baki
    : sale.paymentMethod === "bkash" ? "bKash" : "Nagad";
  return (
    <Shell section="sales" title={sale.productName}>
      <section className={cardClass}>
        <div className="flex flex-wrap items-center gap-3">
          {sale.productImage ? (
            <Image src={sale.productImage} alt="" width={72} height={72} unoptimized
              className="h-16 w-16 rounded-lg object-cover" />
          ) : null}
          <h1 className="min-w-0 break-words text-lg font-extrabold text-stone-900 sm:text-2xl">
            {sale.productName}
          </h1>
          <span className="ml-auto text-lg font-extrabold text-emerald-800">
            ৳{formatNumber(sale.totalPrice)}
          </span>
        </div>
        <dl className="mt-3">
          <Row label={c.status}>{sale.source === "counter" ? c.counter : c.online}</Row>
          <Row label={c.quantity}>{formatNumber(sale.quantity)}</Row>
          <Row label={c.paymentMethod}>
            {payLabel}{sale.paymentTrxId ? ` · TrxID: ${sale.paymentTrxId}` : ""}
          </Row>
          {sale.buyerName ? <Row label={c.buyerLabel}>{sale.buyerName}</Row> : null}
          {sale.location ? <Row label={c.location}>{sale.location}</Row> : null}
          {sale.createdByName ? <Row label={c.nameLabel}>{sale.createdByName}</Row> : null}
          <Row label={c.expenseDate}>
            {new Date(sale.createdAt).toLocaleString(language === "bn" ? "bn-BD" : "en-GB")}
          </Row>
        </dl>
      </section>
    </Shell>
  );
}

/* ---------------- খরচ ---------------- */
function ExpenseDetails({ id }: { id: string }) {
  const { t, language, formatNumber } = useLanguage();
  const c = t.compareBuy;
  const router = useRouter();
  const queryClient = useQueryClient();
  const [notice, setNotice] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const query = useQuery({
    queryKey: ["expense-details", id],
    queryFn: () => expenseService.details(id),
    retry: false,
  });
  const expense = query.data;
  const catLabel = (key: string) => ({
    product_purchase: c.expProductPurchase, rent: c.expRent, salary: c.expSalary,
    transport: c.expTransport, electricity: c.expElectricity, other: c.expOther,
  } as Record<string, string>)[key] ?? key;
  if (query.isLoading || !expense) return <State section="expenses" loading={query.isLoading} />;
  return (
    <Shell section="expenses" title={catLabel(expense.category)}>
      <section className={cardClass}>
        <div className="flex flex-wrap items-center gap-3">
          {expense.productImage ? (
            <Image src={expense.productImage} alt="" width={72} height={72} unoptimized
              className="h-16 w-16 rounded-lg object-cover" />
          ) : null}
          <h1 className="min-w-0 break-words text-lg font-extrabold text-stone-900 sm:text-2xl">
            {catLabel(expense.category)}
            {expense.productName ? ` · ${expense.productName}` : ""}
          </h1>
          <span className="ml-auto text-lg font-extrabold text-rose-800">
            ৳{formatNumber(expense.amount)}
          </span>
        </div>
        <dl className="mt-3">
          <Row label={c.expenseDate}>{expense.expenseDate}</Row>
          <Row label={c.paymentMethod}>{expense.paymentMethod}</Row>
          {expense.description ? <Row label={c.description}>{expense.description}</Row> : null}
          <Row label={c.createdLabel}>
            {new Date(expense.createdAt).toLocaleString(language === "bn" ? "bn-BD" : "en-GB")}
          </Row>
        </dl>
        <button type="button" onClick={() => setConfirmDelete(true)}
          className="mt-4 rounded-lg border border-red-300 bg-white px-4 py-2 text-sm font-bold text-red-700 transition hover:bg-red-50 active:scale-95">
          {language === "bn" ? "মুছে ফেলুন" : "Delete"}
        </button>
      </section>
      {confirmDelete ? (
        <CentreModal open kind="error"
          title={language === "bn" ? "মুছে ফেলবেন?" : "Delete this expense?"}
          message={`${catLabel(expense.category)} · ৳${formatNumber(expense.amount)}`}
          onClose={() => setConfirmDelete(false)}
          actions={[
            { label: t.compareBuy.back, onClick: () => setConfirmDelete(false) },
            {
              label: language === "bn" ? "মুছে ফেলুন" : "Delete", primary: true,
              onClick: () => {
                void expenseService.remove(id)
                  .then(() => {
                    void queryClient.invalidateQueries({ queryKey: ["my-expenses"] });
                    router.push(routes.dashboardSection("expenses"));
                  })
                  .catch((error: unknown) =>
                    setNotice(error instanceof Error ? error.message : c.noExpenses));
              },
            },
          ]} />
      ) : null}
      <Notice message={notice} onClose={() => setNotice(null)} />
    </Shell>
  );
}

/* ---------------- বাকির খাতা ---------------- */
function BakiDetails({ id }: { id: string }) {
  const { t, language, formatNumber } = useLanguage();
  const c = t.compareBuy;
  const queryClient = useQueryClient();
  const [notice, setNotice] = useState<string | null>(null);
  const [entry, setEntry] = useState({ type: "due" as "due" | "payment", amount: "", description: "" });
  const [edit, setEdit] = useState({ name: "", phone: "", location: "" });
  const query = useQuery({
    queryKey: ["baki-details", id],
    queryFn: () => bakiService.details(id),
    retry: false,
  });
  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ["baki-customers"] });
    void queryClient.invalidateQueries({ queryKey: ["baki-details", id] });
  };
  const addEntry = useMutation({
    mutationFn: () => bakiService.addEntry(id, {
      type: entry.type, amount: Number(entry.amount) || 0,
      description: entry.description || undefined,
    }),
    onSuccess: () => { setEntry({ type: "due", amount: "", description: "" }); invalidate(); },
    onError: (e) => setNotice(e instanceof Error ? e.message : c.saved),
  });
  const updateCustomer = useMutation({
    mutationFn: () => bakiService.updateCustomer(id, {
      name: edit.name || undefined, phone: edit.phone || undefined,
      location: edit.location || undefined,
    }),
    onSuccess: () => { setNotice(c.saved); invalidate(); },
    onError: (e) => setNotice(e instanceof Error ? e.message : c.noUpdatePermission),
  });
  const details = query.data;
  if (query.isLoading || !details) return <State section="customerLedger" loading={query.isLoading} />;
  return (
    <Shell section="customerLedger" title={details.name}>
      <section className={cn(cardClass, "border-indigo-100 bg-indigo-50/40")}>
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="min-w-0 break-words text-lg font-extrabold text-stone-900 sm:text-2xl">{details.name}</h1>
          <span className="text-sm text-stone-600">
            {[details.phone, details.location].filter(Boolean).join(" · ")}
          </span>
          <span className="ml-auto text-lg font-extrabold text-indigo-800">
            {c.balance}: ৳{formatNumber(details.balance)}
          </span>
          <Calculator />
        </div>
        {details.canUpdateDetails ? (
          <div className="mt-4 grid gap-2 sm:grid-cols-4">
            <input value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })}
              placeholder={details.name} className={inputClass} />
            <input value={edit.phone} onChange={(e) => setEdit({ ...edit, phone: e.target.value })}
              placeholder={details.phone ?? c.buyerPhone} className={inputClass} />
            <input value={edit.location} onChange={(e) => setEdit({ ...edit, location: e.target.value })}
              placeholder={details.location ?? c.location} className={inputClass} />
            <button type="button" disabled={updateCustomer.isPending}
              onClick={() => updateCustomer.mutate()} className={btnClass}>
              {c.updateDetails}
            </button>
          </div>
        ) : (
          <p className="mt-2 text-xs font-semibold text-stone-500">{c.noUpdatePermission}</p>
        )}
        <div className="mt-4 grid gap-2 sm:grid-cols-4">
          <select value={entry.type} aria-label={c.addDue}
            onChange={(e) => setEntry({ ...entry, type: e.target.value as "due" | "payment" })}
            className={inputClass}>
            <option value="due">{c.addDue}</option>
            <option value="payment">{c.addPayment}</option>
          </select>
          <input type="number" min={0} value={entry.amount} placeholder={c.expenseAmount}
            onChange={(e) => setEntry({ ...entry, amount: e.target.value })} className={inputClass} />
          <input value={entry.description} placeholder={c.description}
            onChange={(e) => setEntry({ ...entry, description: e.target.value })} className={inputClass} />
          <button type="button" disabled={addEntry.isPending || !entry.amount}
            onClick={() => addEntry.mutate()} className={btnClass}>
            + {entry.type === "due" ? c.addDue : c.addPayment}
          </button>
        </div>
        <ul className="mt-4 space-y-1.5">
          {details.entries.map((e) => (
            <li key={e.id} className="flex flex-wrap items-center gap-2 rounded-lg bg-white px-3 py-2 text-sm shadow-sm">
              <span className={cn("rounded-lg px-2 py-0.5 text-xs font-bold",
                e.type === "payment" ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800")}>
                {e.type === "payment" ? c.addPayment : c.addDue}
              </span>
              <span className="font-bold">৳{formatNumber(e.amount)}</span>
              {e.description ? <span className="min-w-0 break-words text-stone-600">{e.description}</span> : null}
              {e.flagged ? <span className="text-xs font-bold text-amber-700">⚠</span> : null}
              <span className="ml-auto text-xs text-stone-500">
                {new Date(e.createdAt).toLocaleString(language === "bn" ? "bn-BD" : "en-GB")}
                {" · "}{c.balance}: ৳{formatNumber(e.balanceAfter)}
              </span>
            </li>
          ))}
        </ul>
      </section>
      <Notice message={notice} onClose={() => setNotice(null)} />
    </Shell>
  );
}

/* ---------------- পাওনাদার ---------------- */
function MyAccountDetails({ id }: { id: string }) {
  const { t, language, formatNumber } = useLanguage();
  const c = t.compareBuy;
  const queryClient = useQueryClient();
  const [notice, setNotice] = useState<string | null>(null);
  const query = useQuery({
    queryKey: ["my-account-detail", id],
    queryFn: () => bakiService.myAccountDetails(id),
    retry: false,
  });
  const flag = useMutation({
    mutationFn: (entryId: string) => bakiService.flagEntry(entryId),
    onSuccess: () => {
      setNotice(c.myAccountFlagged);
      void queryClient.invalidateQueries({ queryKey: ["my-account-detail", id] });
      void queryClient.invalidateQueries({ queryKey: ["my-account"] });
    },
    onError: (e) => setNotice(e instanceof Error ? e.message : c.detailsError),
  });

  const details = query.data;
  if (query.isLoading || !details) {
    return <State section="myAccount" loading={query.isLoading} error={query.error} onRetry={() => void query.refetch()} />;
  }

  if (details.kind === "summary") {
    const titleMap = {
      spent: c.myAccountSpent,
      orders: c.myAccountOrdersCount,
      due: c.myAccountDueToShops,
      receivable: c.myAccountReceivable,
    } as const;
    return (
      <Shell section="myAccount" title={titleMap[details.summaryKind]}>
        <section className={cn(cardClass, "border-emerald-100 bg-emerald-50/40")}>
          <div className="flex flex-wrap items-center gap-2">
            <div className="min-w-0 flex-1">
              <h1 className="text-lg font-extrabold text-stone-900 sm:text-2xl">{titleMap[details.summaryKind]}</h1>
              <p className="text-sm text-stone-600">
                {details.summaryKind === "spent" ? `৳${formatNumber(details.summary.totalSpent)}`
                  : details.summaryKind === "orders" ? formatNumber(details.summary.totalOrders)
                  : details.summaryKind === "due" ? `৳${formatNumber(details.summary.totalDueToShops)}`
                  : `৳${formatNumber(details.summary.totalReceivableFromShops)}`}
              </p>
            </div>
            <Calculator />
          </div>
          {details.summaryKind === "spent" ? (
            <div className="mt-4">
              <PeriodSpendCards orders={details.orders} allTimeSpent={details.summary.totalSpent} />
            </div>
          ) : null}
        </section>

        {details.businesses.length > 0 ? (
          <section className={cardClass}>
            <h2 className="mb-3 text-base font-extrabold text-stone-900">{c.myAccountByBusiness}</h2>
            <ul className="space-y-2">
              {details.businesses.map((b) => (
                <li key={b.id}>
                  <Link href={routes.dashboardDetails("myAccount", b.id)}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-stone-200 p-2.5 transition hover:bg-emerald-50/50">
                    <span className="min-w-0">
                      <span className="block font-semibold text-stone-900">{b.businessName}</span>
                      <span className="block text-xs text-stone-600">
                        {b.businessLocation ? `${b.businessLocation} · ` : ""}
                        {c.myAccountOrdersCount}: {formatNumber(b.orderCount)} · {c.myAccountSpent}: ৳{formatNumber(b.totalSpent)}
                      </span>
                    </span>
                    <span className="text-right text-sm font-extrabold">
                      {details.summaryKind === "due" ? (
                        <span className="text-rose-700">৳{formatNumber(b.dueToShop)}</span>
                      ) : details.summaryKind === "receivable" ? (
                        <span className="text-emerald-700">৳{formatNumber(b.receivableFromShop)}</span>
                      ) : (
                        <span className="text-emerald-800">৳{formatNumber(b.totalSpent)}</span>
                      )}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {details.orders.length > 0 ? (
          <section className={cardClass}>
            <h2 className="mb-3 text-base font-extrabold text-stone-900">{c.myAccountOrderedProducts}</h2>
            <ul className="space-y-2">
              {details.orders.map((o) => (
                <li key={o.id}>
                  <Link href={routes.dashboardDetails("myAccount", `order-${o.id}`)}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-stone-200 p-2.5 transition hover:bg-emerald-50/50">
                    <span className="min-w-0">
                      <span className="block font-semibold text-stone-900">{o.productName}</span>
                      <span className="block text-xs text-stone-600">
                        {o.businessName} · {formatNumber(o.quantity)} × ৳{formatNumber(o.unitPrice)}
                        {o.listPrice !== o.unitPrice ? ` (${c.myAccountListPrice}: ৳${formatNumber(o.listPrice)})` : ""}
                        {" · "}
                        {new Date(o.createdAt).toLocaleDateString(language === "bn" ? "bn-BD" : "en-GB")}
                      </span>
                    </span>
                    <span className="text-right">
                      <span className="block font-extrabold text-emerald-800">৳{formatNumber(o.totalPrice)}</span>
                      <span className="block text-xs text-stone-500">{o.status}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {details.businesses.length === 0 && details.orders.length === 0 ? (
          <section className={cardClass}>
            <p className="py-6 text-center text-sm font-semibold text-stone-500">{c.myAccountNoData}</p>
          </section>
        ) : null}
      </Shell>
    );
  }

  if (details.kind === "order") {
    const { order, business } = details;
    return (
      <Shell section="myAccount" title={order.productName}>
        <section className={cn(cardClass, "space-y-4")}>
          <div className="flex flex-wrap items-center gap-3">
            {order.productImageUrl ? (
              <Image src={order.productImageUrl} alt={order.productName} width={64} height={64} className="h-16 w-16 rounded-lg object-cover" />
            ) : null}
            <div className="min-w-0 flex-1">
              <h1 className="truncate text-lg font-extrabold text-stone-900 sm:text-2xl">{order.productName}</h1>
              <p className="text-sm text-stone-600">{order.businessName}</p>
            </div>
            <Calculator />
          </div>
          <dl>
            <Row label={c.myAccountBoughtPrice}>৳{formatNumber(order.unitPrice)}</Row>
            <Row label={c.myAccountListPrice}>৳{formatNumber(order.listPrice)}</Row>
            <Row label={c.quantity}>{formatNumber(order.quantity)}</Row>
            <Row label={c.myAccountSpent}><strong>৳{formatNumber(order.totalPrice)}</strong></Row>
            <Row label={c.paymentMethod}>{order.paymentMethod}</Row>
            <Row label={c.allStatus}>{order.status}</Row>
            {order.deliveryLocation ? <Row label={c.location}>{order.deliveryLocation}</Row> : null}
            <Row label={c.createdLabel}>
              {new Date(order.createdAt).toLocaleString(language === "bn" ? "bn-BD" : "en-GB")}
            </Row>
          </dl>
          {business ? (
            <Link href={routes.dashboardDetails("myAccount", business.id)} className={cn(btnClass, "inline-block")}>
              {c.myAccountByBusiness}: {business.businessName}
            </Link>
          ) : null}
        </section>
      </Shell>
    );
  }

  const { business, orders } = details;
  return (
    <Shell section="myAccount" title={business.businessName}>
      <section className={cn(cardClass, "border-emerald-100 bg-emerald-50/40")}>
        <div className="flex flex-wrap items-center gap-2">
          <div className="min-w-0 flex-1">
            <h1 className="break-words text-lg font-extrabold text-stone-900 sm:text-2xl">{business.businessName}</h1>
            {business.businessLocation ? <p className="text-sm text-stone-600">{business.businessLocation}</p> : null}
          </div>
          <Calculator />
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Link href={routes.dashboardDetails("myAccount", "summary-spent")}
            className="rounded-lg bg-white px-3 py-2.5 text-center shadow-sm transition hover:-translate-y-0.5 hover:bg-emerald-50/60 hover:shadow">
            <span className="block text-xs font-bold text-stone-500">{c.myAccountSpent}</span>
            <span className="block text-lg font-extrabold text-emerald-800">৳{formatNumber(business.totalSpent)}</span>
          </Link>
          <Link href={routes.dashboardDetails("myAccount", "summary-orders")}
            className="rounded-lg bg-white px-3 py-2.5 text-center shadow-sm transition hover:-translate-y-0.5 hover:bg-amber-50/60 hover:shadow">
            <span className="block text-xs font-bold text-stone-500">{c.myAccountOrdersCount}</span>
            <span className="block text-lg font-extrabold text-amber-700">{formatNumber(business.orderCount)}</span>
          </Link>
          <Link href={routes.dashboardDetails("myAccount", "summary-due")}
            className="rounded-lg bg-white px-3 py-2.5 text-center shadow-sm transition hover:-translate-y-0.5 hover:bg-rose-50/60 hover:shadow">
            <span className="block text-xs font-bold text-stone-500">{c.myAccountDueToShops}</span>
            <span className="block text-lg font-extrabold text-rose-700">৳{formatNumber(business.dueToShop)}</span>
          </Link>
          <Link href={routes.dashboardDetails("myAccount", "summary-receivable")}
            className="rounded-lg bg-white px-3 py-2.5 text-center shadow-sm transition hover:-translate-y-0.5 hover:bg-teal-50/60 hover:shadow">
            <span className="block text-xs font-bold text-stone-500">{c.myAccountReceivable}</span>
            <span className="block text-lg font-extrabold text-teal-700">৳{formatNumber(business.receivableFromShop)}</span>
          </Link>
        </div>
      </section>

      <section className={cardClass}>
        <h2 className="mb-3 text-base font-extrabold text-stone-900">{c.myAccountOrderedProducts}</h2>
        {orders.length === 0 ? (
          <p className="text-sm text-stone-500">{c.noBusinessProducts}</p>
        ) : (
          <ul className="space-y-2">
            {orders.map((o) => (
              <li key={o.id}>
                <Link href={routes.dashboardDetails("myAccount", `order-${o.id}`)}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-stone-200 p-2.5 transition hover:bg-emerald-50/50">
                  <span className="min-w-0">
                    <span className="block font-semibold text-stone-900">{o.productName}</span>
                    <span className="block text-xs text-stone-600">
                      {formatNumber(o.quantity)} × ৳{formatNumber(o.unitPrice)}
                      {o.listPrice !== o.unitPrice ? ` (${c.myAccountListPrice}: ৳${formatNumber(o.listPrice)})` : ""}
                      {" · "}
                      {new Date(o.createdAt).toLocaleDateString(language === "bn" ? "bn-BD" : "en-GB")}
                    </span>
                  </span>
                  <span className="text-right">
                    <span className="block font-extrabold text-emerald-800">৳{formatNumber(o.totalPrice)}</span>
                    <span className="block text-xs text-stone-500">{o.status}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className={cardClass}>
        <h2 className="mb-3 text-base font-extrabold text-stone-900">{c.balance}</h2>
        {business.entries.length === 0 ? (
          <p className="text-sm text-stone-500">{c.myAccountSettled}</p>
        ) : (
          <ul className="space-y-2">
            {business.entries.map((e) => (
              <li key={e.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-stone-200 p-2.5 text-sm">
                <div className="min-w-0">
                  <span className={cn("font-bold", e.type === "payment" ? "text-emerald-700" : "text-rose-700")}>
                    {e.type === "payment" ? c.addPayment : c.addDue}: ৳{formatNumber(e.amount)}
                  </span>
                  {e.description ? <p className="text-xs text-stone-600">{e.description}</p> : null}
                  <p className="text-xs text-stone-500">
                    {new Date(e.createdAt).toLocaleString(language === "bn" ? "bn-BD" : "en-GB")} · {c.balance}: ৳{formatNumber(e.balanceAfter)}
                  </p>
                </div>
                {e.flagged ? (
                  <span className="rounded-md bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-800">{c.myAccountFlagged}</span>
                ) : (
                  <button type="button" disabled={flag.isPending} onClick={() => flag.mutate(e.id)}
                    className="rounded-md border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-bold text-rose-700 hover:bg-rose-100">
                    {c.myAccountFlagWrong}
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
      <Notice message={notice} onClose={() => setNotice(null)} />
    </Shell>
  );
}

function CreditorDetails({ id }: { id: string }) {
  const { t, language, formatNumber } = useLanguage();
  const c = t.compareBuy;
  const queryClient = useQueryClient();
  const [notice, setNotice] = useState<string | null>(null);
  const [entry, setEntry] = useState({ type: "payment" as "due" | "payment", amount: "", description: "" });
  const query = useQuery({
    queryKey: ["creditor-details", id],
    queryFn: () => creditorService.details(id),
    retry: false,
  });
  const addEntry = useMutation({
    mutationFn: () => creditorService.addEntry(id, {
      type: entry.type, amount: Number(entry.amount) || 0,
      description: entry.description || undefined,
    }),
    onSuccess: () => {
      setEntry({ type: "payment", amount: "", description: "" });
      void queryClient.invalidateQueries({ queryKey: ["creditors"] });
      void queryClient.invalidateQueries({ queryKey: ["creditor-details", id] });
    },
    onError: (e) => setNotice(e instanceof Error ? e.message : c.saved),
  });
  const details = query.data;
  const fmtDate = (value: string | null) => value
    ? new Date(`${value}T00:00:00`).toLocaleDateString(language === "bn" ? "bn-BD" : "en-GB")
    : "—";
  if (query.isLoading || !details) return <State section="creditors" loading={query.isLoading} />;
  return (
    <Shell section="creditors" title={details.name}>
      <section className={cn(cardClass, "border-purple-100 bg-purple-50/40")}>
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="min-w-0 break-words text-lg font-extrabold text-stone-900 sm:text-2xl">{details.name}</h1>
          {details.phone ? (
            <a href={`tel:${details.phone}`}
              className="rounded-lg bg-gradient-to-r from-emerald-700 to-teal-600 px-3 py-1.5 text-xs font-bold text-white transition hover:-translate-y-0.5 active:scale-95">
              📞 {c.call}
            </a>
          ) : null}
          <span className="ml-auto text-lg font-extrabold text-purple-800">
            {c.balance}: ৳{formatNumber(details.balance)}
          </span>
          <Calculator />
        </div>
        <dl className="mt-3">
          <Row label={c.reason}>{details.reason}</Row>
          {details.phone ? <Row label={c.phoneLabel}>{details.phone}</Row> : null}
          {details.location ? <Row label={c.location}>{details.location}</Row> : null}
          <Row label={c.dueDate}>{fmtDate(details.dueDate)}</Row>
          <Row label={c.settlementDate}>{fmtDate(details.settlementDate)}</Row>
          <Row label={c.totalDue}>৳{formatNumber(details.totalDue)}</Row>
          <Row label={c.paidSoFar}>৳{formatNumber(details.totalPaid)}</Row>
          {details.description ? <Row label={c.description}>{details.description}</Row> : null}
        </dl>
        <div className="mt-4 grid gap-2 sm:grid-cols-4">
          <select value={entry.type} aria-label={c.addCreditorPayment}
            onChange={(e) => setEntry({ ...entry, type: e.target.value as "due" | "payment" })}
            className={inputClass}>
            <option value="payment">{c.addCreditorPayment}</option>
            <option value="due">{c.addDue}</option>
          </select>
          <input type="number" min={0} value={entry.amount} placeholder={c.expenseAmount}
            onChange={(e) => setEntry({ ...entry, amount: e.target.value })} className={inputClass} />
          <input value={entry.description} placeholder={c.description}
            onChange={(e) => setEntry({ ...entry, description: e.target.value })} className={inputClass} />
          <button type="button" disabled={addEntry.isPending || !entry.amount}
            onClick={() => addEntry.mutate()} className={btnClass}>
            + {entry.type === "payment" ? c.addCreditorPayment : c.addDue}
          </button>
        </div>
        <ul className="mt-4 space-y-1.5">
          {details.entries.map((e) => (
            <li key={e.id} className="flex flex-wrap items-center gap-2 rounded-lg bg-white px-3 py-2 text-sm shadow-sm">
              <span className={cn("rounded-lg px-2 py-0.5 text-xs font-bold",
                e.type === "payment" ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800")}>
                {e.type === "payment" ? c.addCreditorPayment : c.addDue}
              </span>
              <span className="font-bold">৳{formatNumber(e.amount)}</span>
              {e.description ? <span className="min-w-0 break-words text-stone-600">{e.description}</span> : null}
              <span className="ml-auto text-xs text-stone-500">
                {new Date(e.createdAt).toLocaleString(language === "bn" ? "bn-BD" : "en-GB")}
                {" · "}{c.balance}: ৳{formatNumber(e.balanceAfter)}
              </span>
            </li>
          ))}
        </ul>
      </section>
      <Notice message={notice} onClose={() => setNotice(null)} />
    </Shell>
  );
}

/* ---------------- কর্মচারী ---------------- */
function EmployeeDetails({ id }: { id: string }) {
  const { t, language, formatNumber } = useLanguage();
  const c = t.compareBuy;
  const queryClient = useQueryClient();
  const [notice, setNotice] = useState<string | null>(null);
  const [designation, setDesignation] = useState("");
  const query = useQuery({
    queryKey: ["employee-performance", id],
    queryFn: () => employeeService.performance(id),
    retry: false,
  });
  const saveDesignation = useMutation({
    mutationFn: () => employeeService.setDesignation(id, designation),
    onSuccess: () => {
      setNotice(c.saved);
      void queryClient.invalidateQueries({ queryKey: ["employees"] });
      void queryClient.invalidateQueries({ queryKey: ["employee-performance", id] });
    },
    onError: (e) => setNotice(e instanceof Error ? e.message : c.saved),
  });
  const perf = query.data;
  if (query.isLoading || !perf) return <State section="employees" loading={query.isLoading} />;
  const fmtDate = (value: string) =>
    new Date(value).toLocaleDateString(language === "bn" ? "bn-BD" : "en-GB");
  return (
    <Shell section="employees" title={perf.name}>
      <section className={cn(cardClass, "border-sky-100 bg-sky-50/40")}>
        <div className="flex flex-wrap items-center gap-3">
          {perf.imageUrl ? (
            <Image src={perf.imageUrl} alt="" width={64} height={64} unoptimized
              className="h-14 w-14 rounded-lg object-cover" />
          ) : (
            <span className="flex h-14 w-14 items-center justify-center rounded-lg bg-gradient-to-br from-sky-600 to-teal-500 text-xl font-extrabold text-white">
              {perf.name.charAt(0)}
            </span>
          )}
          <div className="min-w-0">
            <h1 className="break-words text-lg font-extrabold text-stone-900 sm:text-2xl">{perf.name}</h1>
            <p className="break-words text-sm text-stone-600">
              {perf.phone} · {perf.email} · {c.joinedAt}: {fmtDate(perf.joinedAt)}
            </p>
          </div>
          <span className={cn("ml-auto rounded-lg px-2 py-0.5 text-xs font-bold",
            perf.status === "active" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800")}>
            {perf.status}
          </span>
        </div>
        <dl className="mt-3">
          {perf.designation ? <Row label={c.designation}>{perf.designation}</Row> : null}
          {"salary" in perf && perf.salary != null ? (
            <Row label={c.salary}>৳{formatNumber(Number(perf.salary))}</Row>
          ) : null}
        </dl>
        <div className="mt-4 grid gap-2 sm:grid-cols-3">
          <input value={designation} onChange={(e) => setDesignation(e.target.value)}
            placeholder={perf.designation ?? c.designation} className={inputClass} />
          <button type="button" disabled={saveDesignation.isPending || !designation}
            onClick={() => saveDesignation.mutate()} className={btnClass}>
            {c.designation} {c.save}
          </button>
        </div>
        {perf.permissions.length ? (
          <div className="mt-4">
            <p className="text-sm font-bold text-stone-900">{c.permissionsLabel}:</p>
            <LocalizedKeyChips kind="permissions" keys={perf.permissions} />
          </div>
        ) : null}
        <h2 className="mt-5 text-base font-extrabold text-stone-900">{c.performance}</h2>
        <div className="mt-2 grid grid-cols-3 gap-2">
          {[[c.today, perf.performance.today], [c.thisMonth, perf.performance.month],
            [c.thisYear, perf.performance.year]].map(([label, value]) => {
            const v = value as { salesAmount: number; productsSold: number; profit: number | null };
            return (
              <span key={label as string} className="rounded-lg bg-white px-2 py-3 text-center shadow-sm">
                <span className="block text-[11px] font-bold text-stone-500 sm:text-xs">{label as string}</span>
                <span className="block text-base font-extrabold text-sky-800 sm:text-lg">
                  ৳{formatNumber(v.salesAmount)}
                </span>
                <span className="block text-[11px] font-semibold text-stone-600">
                  {formatNumber(v.productsSold)} {c.soldProducts} · {c.profit}:{" "}
                  {v.profit === null ? "—" : `৳${formatNumber(v.profit)}`}
                </span>
              </span>
            );
          })}
        </div>
      </section>
      <Notice message={notice} onClose={() => setNotice(null)} />
    </Shell>
  );
}

/* ---------------- Admin: ব্যবসা ---------------- */
function AdminBusinessDetails({ id }: { id: string }) {
  const { t, language } = useLanguage();
  const c = t.compareBuy;
  const a = t.adminManage;
  const [imageIndex, setImageIndex] = useState(0);
  const query = useQuery({
    queryKey: ["admin-business", id],
    queryFn: () => adminService.getBusiness(id),
    retry: false,
  });
  const item = query.data;
  if (query.isLoading || !item) return <State section="businesses" loading={query.isLoading} />;
  const images = ((item as unknown as { images?: string[] }).images ?? [])
    .concat(item.image ? [item.image] : []);
  return (
    <Shell section="businesses" title={item.name}>
      <div className="grid gap-4 lg:grid-cols-2">
        <section className={cardClass}>
          {images.length || item.videoUrl ? (
            <GalleryViewer large images={[...new Set(images)]} name={item.name}
              videoUrl={item.videoUrl ?? null}
              index={Math.min(imageIndex, Math.max(0, images.length - 1))}
              onIndexChange={setImageIndex} />
          ) : (
            <div className="flex h-56 items-center justify-center rounded-lg bg-teal-50 text-5xl font-extrabold text-teal-800">
              {item.name.charAt(0)}
            </div>
          )}
        </section>
        <section className={cardClass}>
          <h1 className="break-words text-xl font-extrabold text-stone-900 sm:text-2xl">{item.name}</h1>
          <dl className="mt-3">
            <Row label={a.status}>{item.status}</Row>
            {item.category ? <Row label={a.category}>{item.category}</Row> : null}
            {item.ownerName ? <Row label={a.owner}>{item.ownerName}</Row> : null}
            {item.ownerEmail ? <Row label={a.email}>{item.ownerEmail}</Row> : null}
            {item.ownerPhone ? <Row label={a.phone}>{item.ownerPhone}</Row> : null}
            {item.location ? <Row label={a.location}>{item.location}</Row> : null}
            {item.description ? <Row label={c.description}>{item.description}</Row> : null}
            <Row label={a.createdAt}>
              {new Date(item.createdAt).toLocaleString(language === "bn" ? "bn-BD" : "en-GB")}
            </Row>
          </dl>
          <Link href={routes.businessDetails(id)}
            className="mt-4 inline-block rounded-lg border border-emerald-300 bg-white px-4 py-2 text-sm font-bold text-emerald-800 transition hover:bg-emerald-50 active:scale-95">
            {c.viewPublicPage}
          </Link>
        </section>
      </div>
    </Shell>
  );
}

/* ---------------- Admin: মার্কেট (ব্যবসা সাজানো formসহ) ---------------- */
function AdminMarketDetails({ id }: { id: string }) {
  const { t, language } = useLanguage();
  const c = t.compareBuy;
  const a = t.adminManage;
  const queryClient = useQueryClient();
  const [notice, setNotice] = useState<string | null>(null);
  const [imageIndex, setImageIndex] = useState(0);
  const [ticked, setTicked] = useState<string[] | null>(null);
  const [saving, setSaving] = useState(false);
  const query = useQuery({
    queryKey: ["admin-market", id],
    queryFn: () => adminService.getMarket(id),
    retry: false,
  });
  const businessesQuery = useQuery({
    queryKey: ["admin-managed", "businesses"],
    queryFn: () => adminService.listManaged("businesses"),
    retry: false, staleTime: 30_000,
  });
  const item = query.data;
  if (query.isLoading || !item) return <State section="markets" loading={query.isLoading} />;
  const assigned = item.businesses ?? [];
  const selected = ticked ?? assigned.map((b) => b.id);
  const allBusinesses = businessesQuery.data?.items ?? [];
  const images = ((item as unknown as { images?: string[] }).images ?? [])
    .concat(item.image ? [item.image] : []);
  const save = async () => {
    setSaving(true);
    try {
      await adminService.assignMarketBusinesses(id, selected);
      setNotice(a.assignSavedMarket);
      void queryClient.invalidateQueries({ queryKey: ["admin-market", id] });
      void queryClient.invalidateQueries({ queryKey: ["admin-managed", "markets"] });
    } catch (error) {
      setNotice(error instanceof Error ? error.message : a.assignSavedMarket);
    } finally { setSaving(false); }
  };
  return (
    <Shell section="markets" title={item.name}>
      <div className="grid gap-4 lg:grid-cols-2">
        <section className={cardClass}>
          {images.length || item.videoUrl ? (
            <GalleryViewer large images={[...new Set(images)]} name={item.name}
              videoUrl={item.videoUrl ?? null}
              index={Math.min(imageIndex, Math.max(0, images.length - 1))}
              onIndexChange={setImageIndex} />
          ) : (
            <div className="flex h-56 items-center justify-center rounded-lg bg-amber-50 text-5xl font-extrabold text-amber-800">
              {item.name.charAt(0)}
            </div>
          )}
        </section>
        <section className={cardClass}>
          <h1 className="break-words text-xl font-extrabold text-stone-900 sm:text-2xl">{item.name}</h1>
          <dl className="mt-3">
            <Row label={a.status}>{item.status}</Row>
            {item.location ? <Row label={a.location}>{item.location}</Row> : null}
            {item.description ? <Row label={c.description}>{item.description}</Row> : null}
            {item.creatorName ? (
              <Row label={a.creator}>
                {item.creatorName}
                {item.creatorRole ? ` (${item.creatorRole})` : ""}
                {item.creatorId ? (
                  <>
                    {" · "}
                    <Link href={routes.dashboardDetails("users", item.creatorId)}
                      className="font-bold text-emerald-800 underline decoration-emerald-300 underline-offset-2">
                      {a.viewCreator}
                    </Link>
                  </>
                ) : null}
              </Row>
            ) : null}
            <Row label={a.createdAt}>
              {new Date(item.createdAt).toLocaleString(language === "bn" ? "bn-BD" : "en-GB")}
            </Row>
          </dl>
          <Link href={routes.marketDetails(id)}
            className="mt-4 inline-block rounded-lg border border-emerald-300 bg-white px-4 py-2 text-sm font-bold text-emerald-800 transition hover:bg-emerald-50 active:scale-95">
            {c.viewPublicPage}
          </Link>
        </section>
      </div>
      <section className={cardClass}>
        <h2 className="text-base font-extrabold text-stone-900">{a.businessesInMarket}</h2>
        <p className="mt-0.5 text-xs text-stone-500">{a.assignBusinesses}</p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {allBusinesses.length === 0 ? (
            <p className="text-sm text-stone-600">{a.emptyList}</p>
          ) : allBusinesses.map((business) => (
            <label key={business.id}
              className="flex cursor-pointer items-center gap-2 rounded-lg border border-stone-200 bg-white px-2.5 py-2 text-sm text-stone-800 has-checked:border-emerald-400 has-checked:bg-emerald-50">
              <input type="checkbox" checked={selected.includes(business.id)}
                onChange={() => setTicked(
                  selected.includes(business.id)
                    ? selected.filter((x) => x !== business.id)
                    : [...selected, business.id])}
                className="h-4 w-4 shrink-0 accent-emerald-700" />
              <span className="min-w-0 break-words">
                {business.name}
                {business.location ? ` · ${business.location}` : ""}
              </span>
            </label>
          ))}
        </div>
        <button type="button" disabled={saving} onClick={() => void save()}
          className={cn(btnClass, "mt-4")}>
          {saving ? t.common.loading : a.assignSave}
        </button>
      </section>
      <Notice message={notice} onClose={() => setNotice(null)} />
    </Shell>
  );
}

/* ---------------- Admin: অভিযোগ ---------------- */
function ComplaintDetails({ id }: { id: string }) {
  const { t, language } = useLanguage();
  const c = t.complaints;
  const queryClient = useQueryClient();
  const [notice, setNotice] = useState<string | null>(null);
  const [body, setBody] = useState("");
  const [recipientId, setRecipientId] = useState("");
  const query = useQuery({
    queryKey: ["admin-complaint", id],
    queryFn: () => complaintsService.get(id),
    retry: false,
  });
  const complaint = query.data;
  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: ["admin-complaint", id] });
    void queryClient.invalidateQueries({ queryKey: ["admin-complaints"] });
  };
  if (query.isLoading || !complaint) return <State section="disputes" loading={query.isLoading} />;
  const person = (label: string, user: typeof complaint.complainant, fallback: string) => (
    <div className="min-w-0 rounded-lg border border-emerald-900/10 bg-emerald-50/50 p-3">
      <p className="text-xs font-bold uppercase tracking-wide text-stone-500">{label}</p>
      {user ? (
        <>
          <p className="mt-1 break-words text-sm font-bold text-stone-900">
            {user.name} <span className="font-semibold text-stone-500">({user.role})</span>
          </p>
          <p className="break-all text-xs text-stone-600">
            {[user.email, user.phone].filter(Boolean).join(" · ")}
          </p>
          <Link href={routes.dashboardDetails("users", user.id)}
            className="mt-1.5 inline-block text-xs font-bold text-emerald-800 underline">
            {c.viewUser}
          </Link>
        </>
      ) : (
        <p className="mt-1 break-words text-sm text-stone-600">{fallback}</p>
      )}
    </div>
  );
  const recipients = [complaint.complainant, complaint.relatedUser].filter(Boolean);
  return (
    <Shell section="disputes" title={c.topics[complaint.topic] ?? complaint.topic}>
      <section className={cardClass}>
        <h1 className="break-words text-lg font-extrabold text-stone-900 sm:text-2xl">
          {c.topics[complaint.topic] ?? complaint.topic}
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          {new Date(complaint.createdAt).toLocaleString(language === "bn" ? "bn-BD" : "en-GB")}
          {" · "}{complaint.status}
          {complaint.orderNumber ? ` · ${c.orderNumber}: ${complaint.orderNumber}` : ""}
        </p>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {person(c.complainant, complaint.complainant,
            `${complaint.name}${complaint.email ? ` · ${complaint.email}` : ""}${complaint.phone ? ` · ${complaint.phone}` : ""}`)}
          {person(
            `${c.relatedUser}${complaint.relatedUser ? ` (${complaint.relation === "for" ? c.relationFor : c.relationAgainst})` : ""}`,
            complaint.relatedUser, c.noRelated)}
        </div>
        <div className="mt-4">
          <p className="text-xs font-bold uppercase tracking-wide text-stone-500">{c.message}</p>
          <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-relaxed text-stone-800 sm:text-base">
            {complaint.message}
          </p>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {complaint.status === "new" ? (
            <button type="button" className={btnClass}
              onClick={() => void complaintsService.setStatus(id, "read")
                .then(refresh)
                .catch((e: unknown) => setNotice(e instanceof Error ? e.message : c.statusChanged))}>
              {c.markRead}
            </button>
          ) : null}
          {complaint.status !== "resolved" ? (
            <button type="button" className={btnClass}
              onClick={() => void complaintsService.setStatus(id, "resolved")
                .then(refresh)
                .catch((e: unknown) => setNotice(e instanceof Error ? e.message : c.statusChanged))}>
              {c.markResolved}
            </button>
          ) : null}
        </div>
        {recipients.length ? (
          <div className="mt-5 rounded-lg border border-stone-200 bg-stone-50 p-3">
            <p className="text-sm font-extrabold text-stone-900">{c.messageUser}</p>
            <div className="mt-2 grid gap-2 sm:grid-cols-[1fr_auto]">
              <select value={recipientId} aria-label={c.recipient}
                onChange={(e) => setRecipientId(e.target.value)} className={inputClass}>
                <option value="">{c.recipient}</option>
                {recipients.map((r) => (
                  <option key={r!.id} value={r!.id}>{r!.name}</option>
                ))}
              </select>
              <button type="button" disabled={!recipientId || !body.trim()} className={btnClass}
                onClick={() => void complaintsService.messageUser(id, {
                  recipientUserId: recipientId, channels: ["in_site"], body,
                }).then(() => { setBody(""); refresh(); })
                  .catch((e: unknown) => setNotice(e instanceof Error ? e.message : c.messageUser))}>
                {c.messageUser}
              </button>
            </div>
            <textarea value={body} onChange={(e) => setBody(e.target.value)}
              rows={3} className={cn(inputClass, "mt-2")} placeholder={c.message} />
          </div>
        ) : null}
        <div className="mt-5">
          <p className="text-xs font-bold uppercase tracking-wide text-stone-500">{c.logs}</p>
          {complaint.messageLogs.length === 0 ? (
            <p className="mt-1 text-sm text-stone-500">{c.noLogs}</p>
          ) : (
            <ul className="mt-1 space-y-1.5">
              {complaint.messageLogs.map((log) => (
                <li key={log.id} className="rounded-lg bg-stone-50 p-2 text-xs text-stone-700">
                  <span className="font-semibold">
                    {log.channel === "in_site" ? c.channelInSite : log.channel === "email" ? c.channelEmail : c.channelSms}
                  </span>
                  {" · "}{log.status === "sent" ? c.resultSent : log.status === "not_configured" ? c.resultNotConfigured : c.resultFailed}
                  {" · "}{new Date(log.createdAt).toLocaleString(language === "bn" ? "bn-BD" : "en-GB")}
                  <span className="mt-0.5 block whitespace-pre-wrap break-words">{log.body}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
      <Notice message={notice} onClose={() => setNotice(null)} />
    </Shell>
  );
}

/* ---------------- Admin: ব্যবহারকারী ---------------- */
function AdminUserDetails({ id }: { id: string }) {
  const { t, language } = useLanguage();
  const a = t.adminManage;
  const [notify, setNotify] = useState(false);
  const query = useQuery({
    queryKey: ["admin-user", id],
    queryFn: () => adminService.getUser(id),
    retry: false,
  });
  const user = query.data;
  if (query.isLoading || !user) return <State section="users" loading={query.isLoading} />;
  return (
    <Shell section="users" title={user.name}>
      <section className={cardClass}>
        <div className="flex flex-wrap items-center gap-3">
          {user.image ? (
            <Image src={user.image} alt="" width={64} height={64} unoptimized
              className="h-14 w-14 rounded-full object-cover" />
          ) : (
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 via-teal-600 to-emerald-600 text-xl font-extrabold text-white">
              {user.name.charAt(0)}
            </span>
          )}
          <div className="min-w-0">
            <h1 className="break-words text-lg font-extrabold text-stone-900 sm:text-2xl">{user.name}</h1>
            <p className="break-all text-sm text-stone-600">{user.email} · {user.phone}</p>
          </div>
        </div>
        <dl className="mt-3">
          <Row label={t.adminList.columnRole}>{user.role}</Row>
          <Row label={a.status}>{user.status}</Row>
          {user.businessName ? <Row label={t.compareBuy.business}>{user.businessName}</Row> : null}
          <Row label={a.joinedAt}>
            {new Date(user.createdAt).toLocaleString(language === "bn" ? "bn-BD" : "en-GB")}
          </Row>
          {user.updatedAt ? (
            <Row label={a.update}>
              {new Date(user.updatedAt).toLocaleString(language === "bn" ? "bn-BD" : "en-GB")}
            </Row>
          ) : null}
        </dl>
        {user.permissions?.length ? (
          <div className="mt-4">
            <p className="text-sm font-bold text-stone-900">{a.permissions}:</p>
            <LocalizedKeyChips kind="permissions" keys={user.permissions} />
          </div>
        ) : null}
        {user.menus?.length ? (
          <div className="mt-3">
            <p className="text-sm font-bold text-stone-900">{a.menus}:</p>
            <LocalizedKeyChips kind="menus" keys={user.menus} />
          </div>
        ) : null}
        <div className="mt-5 flex flex-wrap gap-2">
          <Link href={routes.userPermissions(id)} className={btnClass}>{a.permissionAction}</Link>
          {user.status !== "deleted" ? (
            <button type="button" onClick={() => setNotify(true)}
              className="rounded-lg border border-emerald-300 bg-white px-4 py-2 text-sm font-bold text-emerald-800 transition hover:bg-emerald-50 active:scale-95">
              {t.complaints.sendNotification}
            </button>
          ) : null}
        </div>
      </section>
      {notify ? (
        <SendNotificationModal recipient={user} onClose={() => setNotify(false)} />
      ) : null}
    </Shell>
  );
}

/* ---------------- Admin: রোল ---------------- */
function AdminRoleDetails({ id }: { id: string }) {
  const { t, language, formatNumber } = useLanguage();
  const a = t.adminManage;
  const rolesQuery = useQuery({
    queryKey: ["admin-roles"],
    queryFn: () => adminService.listRoles(),
    retry: false,
  });
  const usersQuery = useQuery({
    queryKey: ["admin-users-for-role"],
    queryFn: () => adminService.listUsers(),
    retry: false,
  });
  const role = rolesQuery.data?.items.find((r) => r.key === id);
  if (rolesQuery.isLoading || !role)
    return <State section="roles" loading={rolesQuery.isLoading} />;
  const assigned = (usersQuery.data?.items ?? []).filter((u) => u.role === role.key);
  const label = language === "bn"
    ? role.nameBn ?? role.name : role.nameEn ?? role.name;
  return (
    <Shell section="roles" title={label}>
      <section className={cardClass}>
        <h1 className="break-words text-lg font-extrabold text-stone-900 sm:text-2xl">{label}</h1>
        <dl className="mt-3">
          <Row label="Key">{role.key}</Row>
          {role.description ? <Row label={t.compareBuy.description}>{role.description}</Row> : null}
          <Row label={a.userCount(formatNumber(role.userCount ?? assigned.length))}>
            {assigned.length ? assigned.map((u) => u.name).join(", ") : a.emptyList}
          </Row>
          {role.createdAt ? (
            <Row label={a.createdAt}>
              {new Date(role.createdAt).toLocaleString(language === "bn" ? "bn-BD" : "en-GB")}
            </Row>
          ) : null}
        </dl>
        <div className="mt-4">
          <p className="text-sm font-bold text-stone-900">{a.permissions}:</p>
          <LocalizedKeyChips kind="permissions" keys={role.permissions} emptyLabel={a.noPermissions} />
        </div>
        <div className="mt-3">
          <p className="text-sm font-bold text-stone-900">{a.menus}:</p>
          <LocalizedKeyChips kind="menus" keys={role.menus} emptyLabel={a.noPermissions} />
        </div>
        <Link href={routes.rolePermissions(role.key)} className={cn(btnClass, "mt-5 inline-block")}>
          {a.permissionAction}
        </Link>
      </section>
    </Shell>
  );
}
