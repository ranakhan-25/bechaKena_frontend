"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, type ReactNode } from "react";
import { useFieldArray, useForm, useWatch } from "react-hook-form";

import { FormField, fieldErrorProps } from "@/components/auth/form-field";
import { BusinessInfoFields } from "@/components/business/business-info-fields";
import {
  BusinessCreateGuard,
  BusinessGateModal,
  useBusinessGate,
} from "@/components/create/business-gate";
import { landingContainerClass } from "@/components/landing/landing-section";
import { CentreModal, type CentreModalKind } from "@/components/ui/centre-modal";
import { MultiImageUpload } from "@/components/ui/multi-image-upload";
import { VideoUpload } from "@/components/ui/video-upload";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { createService, isBackendNotReady, serverErrorMessage } from "@/lib/api/project-api";
import { useCategories } from "@/lib/config/business-categories";
import { routes } from "@/lib/constants/routes";
import { useLanguage } from "@/lib/i18n/language-context";
import { cn } from "@/lib/utils/cn";
import {
  createBusinessCreateSchema,
  createMarketRequestSchema,
  createProductCreateSchema,
  type BusinessCreateFormInput,
  type BusinessCreateFormValues,
  type MarketRequestFormInput,
  type MarketRequestFormValues,
  type ProductCreateFormInput,
  type ProductCreateFormValues,
} from "@/lib/validation/create-forms";

/**
 * The three create form pages (user rules, 2026-12-14): পণ্য যোগ,
 * ব্যবসা তৈরি, মার্কেটের অনুরোধ — reached from the hero/banner
 * buttons on /products, /businesses, /markets and (for products)
 * the ব্যবসায়ী dashboard পণ্য section. ONE form per kind, never
 * duplicated. Every page is guarded by session role
 * (BusinessCreateGuard) AND the submit handler re-checks the
 * ব্যবসায়ী role before calling the API; the backend must still
 * verify role + ownership server-side (src/types/create.ts).
 * Field errors stay inline; every other message (success, error,
 * approval-waiting, blocked) is the big centre modal.
 */

interface ResultModal {
  kind: CentreModalKind;
  title: string;
  message: string;
  /** Where the primary action goes (success only). */
  href?: string;
  actionLabel?: string;
}

const textareaClass =
  "w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100";

const submitClass =
  "inline-flex w-full items-center justify-center rounded-lg bg-gradient-to-r from-emerald-700 via-teal-600 to-amber-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md transition duration-300 hover:scale-[1.02] hover:shadow-lg focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/40 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none motion-reduce:hover:scale-100 sm:w-auto sm:text-base";

function CreateShell({
  title,
  description,
  backHref,
  backLabel,
  children,
}: {
  title: string;
  description: string;
  backHref: string;
  backLabel: string;
  children: ReactNode;
}) {
  return (
    <section className="bg-gradient-to-br from-emerald-50 via-teal-50 to-amber-50 py-5 sm:py-8">
      <div className={landingContainerClass}>
        <div className="mx-auto w-full max-w-3xl rounded-lg border border-emerald-100 bg-white p-4 shadow-md sm:p-6">
          <Link
            href={backHref}
            className="text-sm font-semibold text-emerald-700 transition hover:text-emerald-900"
          >
            ← {backLabel}
          </Link>
          <h1 className="bk-title mt-2 pb-1 text-xl font-extrabold leading-[1.3] sm:text-3xl">
            {title}
          </h1>
          <p className="mt-1 text-sm leading-relaxed text-stone-600 sm:text-base">{description}</p>
          <div className="mt-4">{children}</div>
        </div>
      </div>
    </section>
  );
}

/**
 * Shared submit-result handling: gate re-check at submit time,
 * honest backend-not-ready / server error centre modal, success
 * centre modal with a navigation action. Never fake success.
 */
function useCreateSubmit(kind: "product" | "business" | "market", nextPath: string) {
  const { t } = useLanguage();
  const router = useRouter();
  const { isBusinessOwner, blockedReason, requiredPermission } = useBusinessGate(kind);
  const [result, setResult] = useState<ResultModal | null>(null);
  const [gateOpen, setGateOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const run = async (
    action: () => Promise<unknown>,
    success: { message: string; href: string; actionLabel: string },
  ) => {
    // Submit-time gate (third enforcement point): the session may
    // have changed since the page loaded.
    if (!isBusinessOwner) {
      setGateOpen(true);
      return;
    }
    setSubmitting(true);
    try {
      await action();
      setResult({
        kind: "success",
        title: t.createForms.modalSuccessTitle,
        message: success.message,
        href: success.href,
        actionLabel: success.actionLabel,
      });
    } catch (error) {
      setResult({
        kind: "error",
        title: t.createForms.modalErrorTitle,
        message: isBackendNotReady(error)
          ? t.createForms.backendNotReady
          : (serverErrorMessage(error) ?? t.createForms.submitFailed),
      });
    } finally {
      setSubmitting(false);
    }
  };

  const modals = (
    <>
      {blockedReason ? (
        <BusinessGateModal
          open={gateOpen}
          reason={blockedReason}
          requiredPermission={requiredPermission}
          nextPath={nextPath}
          onClose={() => setGateOpen(false)}
        />
      ) : null}
      {result ? (
        <CentreModal
          open
          kind={result.kind}
          title={result.title}
          message={result.message}
          onClose={() => setResult(null)}
          actions={
            result.href
              ? [
                  {
                    label: result.actionLabel ?? t.createForms.modalOk,
                    primary: true,
                    onClick: () => router.push(result.href as string),
                  },
                ]
              : [{ label: t.createForms.modalOk, primary: true, onClick: () => setResult(null) }]
          }
        />
      ) : null}
    </>
  );

  return { run, submitting, modals };
}

/** /products/create — product with variants, prices, stock, images. */
export function ProductCreateForm() {
  const { language, t } = useLanguage();
  const c = t.createForms;
  const { run, submitting, modals } = useCreateSubmit("product", routes.productCreate);
  const form = useForm<ProductCreateFormInput, unknown, ProductCreateFormValues>({
    resolver: zodResolver(useMemo(() => createProductCreateSchema(language), [language])),
    defaultValues: {
      name: "",
      category: "",
      description: "",
      retailPrice: "",
      offerPrice: "", offerPercent: "", offerStartsAt: "", offerEndsAt: "",
      stockQuantity: "",
      variants: [],
      images: [],
      video: undefined,
    },
  });
  const errors = form.formState.errors;
  const variants = useFieldArray({ control: form.control, name: "variants" });
  const images = useWatch({ control: form.control, name: "images" }) ?? [];
  const selectedVideo = useWatch({ control: form.control, name: "video" });
  const selectedCategory = useWatch({ control: form.control, name: "category" });
  const categories = useCategories();

  const setImages = (next: File[]) =>
    form.setValue("images", next, { shouldValidate: true, shouldDirty: true });

  const submit = (values: ProductCreateFormValues) =>
    run(
      () =>
        createService.createProduct({
          name: values.name,
          category: values.category,
          description: values.description,
          retailPrice: values.retailPrice,
          // Legacy column mirrors the single মূল্য; never shown.
          wholesalePrice: values.retailPrice,
          offerPrice: values.offerPrice || undefined,
          offerPercent: values.offerPercent || undefined,
          offerStartsAt: values.offerStartsAt || undefined,
          offerEndsAt: values.offerEndsAt || undefined,
          video: values.video,
          stockQuantity: values.stockQuantity,
          variants: values.variants
            .map((variant) => ({
              size: variant.size?.trim() || undefined,
              colour: variant.colour?.trim() || undefined,
              stockQuantity: variant.stockQuantity,
              imageIndex: variant.imageIndex,
            }))
            .filter(
              (variant) => variant.size || variant.colour || variant.stockQuantity !== undefined,
            ),
          images: values.images,
        }),
      { message: c.productCreated, href: routes.products, actionLabel: c.backToProducts },
    );

  return (
    <BusinessCreateGuard kind="product" nextPath={routes.productCreate} backHref={routes.products}>
      <CreateShell
        title={c.productTitle}
        description={c.productDescription}
        backHref={routes.products}
        backLabel={c.backToProducts}
      >
        <form noValidate onSubmit={form.handleSubmit(submit)} className="space-y-3.5">
          <div className="grid gap-3 sm:grid-cols-2">
            <FormField id="productName" label={c.productName} error={errors.name?.message}>
              <Input
                id="productName"
                placeholder={c.productNamePlaceholder}
                className="py-2"
                {...fieldErrorProps("productName", errors.name?.message)}
                {...form.register("name")}
              />
            </FormField>
            <FormField
              id="productCategory"
              label={t.authForm.businessCategory}
              error={errors.category?.message}
            >
              <Select
                id="productCategory"
                className={cn(
                  "py-2",
                  errors.category ? "border-red-500 ring-2 ring-red-100" : null,
                )}
                value={selectedCategory ?? ""}
                onChange={(event) =>
                  form.setValue("category", event.target.value, {
                    shouldValidate: true,
                    shouldDirty: true,
                  })
                }
                {...fieldErrorProps("productCategory", errors.category?.message)}
              >
                <option value="" disabled>
                  {t.authForm.selectCategory}
                </option>
                {categories.map((category) => (
                  <option key={category.key} value={category.key}>
                    {category.label[language]}
                  </option>
                ))}
              </Select>
            </FormField>
          </div>
          <FormField
            id="productDescription"
            label={c.productDescriptionLabel}
            error={errors.description?.message}
          >
            <textarea
              id="productDescription"
              rows={3}
              placeholder={c.productDescriptionPlaceholder}
              className={textareaClass}
              {...fieldErrorProps("productDescription", errors.description?.message)}
              {...form.register("description")}
            />
          </FormField>
          <div className="grid gap-3 sm:grid-cols-2">
            <FormField id="retailPrice" label={c.retailPrice} error={errors.retailPrice?.message}>
              <Input
                id="retailPrice"
                type="number"
                inputMode="decimal"
                min="0"
                placeholder={c.pricePlaceholder}
                className="py-2"
                {...fieldErrorProps("retailPrice", errors.retailPrice?.message)}
                {...form.register("retailPrice")}
              />
            </FormField>
            <FormField
              id="stockQuantity"
              label={c.stockQuantity}
              error={errors.stockQuantity?.message}
            >
              <Input
                id="stockQuantity"
                type="number"
                inputMode="numeric"
                min="0"
                placeholder={c.stockPlaceholder}
                className="py-2"
                {...fieldErrorProps("stockQuantity", errors.stockQuantity?.message)}
                {...form.register("stockQuantity")}
              />
            </FormField>
          </div>

          <div className="grid gap-3 rounded-lg border border-rose-200 bg-rose-50/50 p-3 sm:grid-cols-2 sm:p-4">
            <FormField id="offerPrice" label={t.compareBuy.offerPrice}>
              <Input id="offerPrice" type="number" min="0" className="py-2"
                {...form.register("offerPrice")} />
            </FormField>
            <FormField id="offerPercent" label={t.compareBuy.offerPercent}>
              <Input id="offerPercent" type="number" min="0" max="90" className="py-2"
                {...form.register("offerPercent")} />
            </FormField>
            <FormField id="offerStartsAt" label={t.compareBuy.offerStarts}>
              <Input id="offerStartsAt" type="datetime-local" className="py-2"
                {...form.register("offerStartsAt")} />
            </FormField>
            <FormField id="offerEndsAt" label={t.compareBuy.offerEnds}>
              <Input id="offerEndsAt" type="datetime-local" className="py-2"
                {...form.register("offerEndsAt")} />
            </FormField>
          </div>
          <fieldset className="rounded-lg border border-stone-200 bg-stone-50 p-3 sm:p-4">
            <legend className="px-1 text-sm font-semibold text-stone-800">{c.variantsTitle}</legend>
            <p className="text-xs leading-relaxed text-stone-500 sm:text-sm">
              {c.variantsDescription}
            </p>
            <div className="mt-3 space-y-3">
              {variants.fields.map((field, index) => (
                <div key={field.id} className="grid gap-3 sm:grid-cols-[1fr_1fr_1fr_1fr_auto]">
                  <FormField
                    id={`variant-size-${index}`}
                    label={c.size}
                    error={errors.variants?.[index]?.size?.message}
                  >
                    <Input
                      id={`variant-size-${index}`}
                      placeholder={c.sizePlaceholder}
                      className="py-2"
                      {...form.register(`variants.${index}.size`)}
                    />
                  </FormField>
                  <FormField
                    id={`variant-colour-${index}`}
                    label={c.colour}
                    error={errors.variants?.[index]?.colour?.message}
                  >
                    <Input
                      id={`variant-colour-${index}`}
                      placeholder={c.colourPlaceholder}
                      className="py-2"
                      {...form.register(`variants.${index}.colour`)}
                    />
                  </FormField>
                  <FormField
                    id={`variant-stock-${index}`}
                    label={c.variantStock}
                    error={errors.variants?.[index]?.stockQuantity?.message}
                  >
                    <Input
                      id={`variant-stock-${index}`}
                      type="number"
                      inputMode="numeric"
                      min="0"
                      placeholder={c.stockPlaceholder}
                      className="py-2"
                      {...form.register(`variants.${index}.stockQuantity`)}
                    />
                  </FormField>
                  <FormField id={`variant-image-${index}`} label={c.variantImage}>
                    <Input
                      id={`variant-image-${index}`}
                      type="number" inputMode="numeric" min="1" max="10"
                      placeholder="1"
                      className="py-2"
                      {...form.register(`variants.${index}.imageIndex`, {
                        setValueAs: (v: string) => (v === "" ? undefined : Number(v) - 1),
                      })}
                    />
                  </FormField>
                  <button
                    type="button"
                    onClick={() => variants.remove(index)}
                    className="self-end rounded-lg border border-red-200 bg-white px-3 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-50"
                  >
                    {c.removeVariant}
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() => variants.append({ size: "", colour: "", stockQuantity: "" })}
                className="rounded-lg border border-emerald-300 bg-white px-3 py-2 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-50"
              >
                + {c.addVariant}
              </button>
            </div>
          </fieldset>

          <MultiImageUpload
            id="productImages"
            label={c.productImages}
            hint={c.productImagesHint}
            chooseLabel={c.chooseProductImage}
            addMoreLabel={c.addAnotherImage}
            removeLabel={t.authForm.removePhoto}
            coverLabel={c.coverImage}
            value={images}
            error={errors.images?.message ?? errors.images?.[0]?.message}
            onChange={setImages}
          />
          <VideoUpload
            id="productVideo"
            label={c.productVideo}
            hint={c.productVideoHint}
            chooseLabel={c.chooseProductVideo}
            changeLabel={t.authForm.changeVideo}
            removeLabel={t.authForm.removeVideo}
            value={selectedVideo}
            error={errors.video?.message}
            onChange={(file) =>
              form.setValue("video", file ?? undefined, {
                shouldValidate: true, shouldDirty: true,
              })}
          />

          <button type="submit" disabled={submitting} className={submitClass}>
            {submitting ? c.creatingProduct : c.createProduct}
          </button>
        </form>
        {modals}
      </CreateShell>
    </BusinessCreateGuard>
  );
}

/** /businesses/create — reuses the registration ব্যবসার তথ্য fields. */
export function BusinessCreateForm() {
  const { language, t } = useLanguage();
  const c = t.createForms;
  const { user } = useBusinessGate();
  const { run, submitting, modals } = useCreateSubmit("business", routes.businessCreate);
  const form = useForm<BusinessCreateFormInput, unknown, BusinessCreateFormValues>({
    resolver: zodResolver(useMemo(() => createBusinessCreateSchema(language), [language])),
    defaultValues: {
      business: {
        name: "",
        category: "",
        ownerName: user?.name ?? "",
        phone: "",
        email: "",
        location: "",
      },
      businessImages: [],
      businessVideo: undefined,
    },
  });
  const selectedCategory = useWatch({ control: form.control, name: "business.category" });
  const selectedImages = useWatch({ control: form.control, name: "businessImages" });
  const selectedVideo = useWatch({ control: form.control, name: "businessVideo" });

  const submit = (values: BusinessCreateFormValues) =>
    run(
      () =>
        createService.createBusiness({
          business: values.business,
          businessImages: values.businessImages,
          businessVideo: values.businessVideo,
        }),
      { message: c.businessCreated, href: routes.businesses, actionLabel: c.backToBusinesses },
    );

  return (
    <BusinessCreateGuard
      kind="business"
      nextPath={routes.businessCreate}
      backHref={routes.businesses}
    >
      <CreateShell
        title={c.businessTitle}
        description={c.businessDescription}
        backHref={routes.businesses}
        backLabel={c.backToBusinesses}
      >
        <form noValidate onSubmit={form.handleSubmit(submit)} className="space-y-3.5">
          <BusinessInfoFields
            form={form}
            selectedCategory={selectedCategory}
            selectedImages={selectedImages}
            selectedVideo={selectedVideo}
          />
          <button type="submit" disabled={submitting} className={submitClass}>
            {submitting ? c.creatingBusiness : c.createBusinessSubmit}
          </button>
        </form>
        {modals}
      </CreateShell>
    </BusinessCreateGuard>
  );
}

/** /markets/create — market creation REQUEST, admin approves. */
export function MarketRequestForm() {
  const { language, t } = useLanguage();
  const c = t.createForms;
  const { run, submitting, modals } = useCreateSubmit("market", routes.marketCreate);
  const form = useForm<MarketRequestFormInput, unknown, MarketRequestFormValues>({
    resolver: zodResolver(useMemo(() => createMarketRequestSchema(language), [language])),
    defaultValues: {
      name: "",
      location: "",
      description: "",
      contactPhone: "",
      images: [],
      video: undefined,
    },
  });
  const errors = form.formState.errors;
  const selectedImages = useWatch({ control: form.control, name: "images" });
  const selectedVideo = useWatch({ control: form.control, name: "video" });

  const submit = (values: MarketRequestFormValues) =>
    run(
      () =>
        createService.requestMarket({
          name: values.name,
          location: values.location,
          description: values.description,
          contactPhone: values.contactPhone,
          images: values.images,
          video: values.video,
        }),
      { message: c.marketRequestSent, href: routes.markets, actionLabel: c.backToMarkets },
    );

  return (
    <BusinessCreateGuard kind="market" nextPath={routes.marketCreate} backHref={routes.markets}>
      <CreateShell
        title={c.marketTitle}
        description={c.marketDescription}
        backHref={routes.markets}
        backLabel={c.backToMarkets}
      >
        <form noValidate onSubmit={form.handleSubmit(submit)} className="space-y-3.5">
          <div className="grid gap-3 sm:grid-cols-2">
            <FormField id="marketName" label={c.marketName} error={errors.name?.message}>
              <Input
                id="marketName"
                placeholder={c.marketNamePlaceholder}
                className="py-2"
                {...fieldErrorProps("marketName", errors.name?.message)}
                {...form.register("name")}
              />
            </FormField>
            <FormField
              id="marketLocation"
              label={t.authForm.businessLocation}
              error={errors.location?.message}
            >
              <Input
                id="marketLocation"
                autoComplete="address-level2"
                placeholder={c.marketLocationPlaceholder}
                className="py-2"
                {...fieldErrorProps("marketLocation", errors.location?.message)}
                {...form.register("location")}
              />
            </FormField>
            <FormField
              id="marketContactPhone"
              label={c.contactPhone}
              error={errors.contactPhone?.message}
            >
              <Input
                id="marketContactPhone"
                type="tel"
                inputMode="numeric"
                autoComplete="tel"
                placeholder="01XXXXXXXXX"
                className="py-2"
                {...fieldErrorProps("marketContactPhone", errors.contactPhone?.message)}
                {...form.register("contactPhone")}
              />
            </FormField>
            <MultiImageUpload
              id="marketImages"
              label={c.marketImage}
              hint={c.marketImageHint}
              chooseLabel={c.chooseMarketImage}
              addMoreLabel={c.addAnotherImage}
              removeLabel={t.authForm.removePhoto}
              coverLabel={c.coverImage}
              value={selectedImages ?? []}
              error={errors.images?.message ?? errors.images?.[0]?.message}
              onChange={(files) =>
                form.setValue("images", files, {
                  shouldValidate: true,
                  shouldDirty: true,
                })
              }
            />
          </div>
          <VideoUpload
            id="marketVideo"
            label={c.marketVideo}
            hint={c.marketVideoHint}
            chooseLabel={c.chooseMarketVideo}
            changeLabel={t.authForm.changeVideo}
            removeLabel={t.authForm.removeVideo}
            value={selectedVideo}
            error={errors.video?.message}
            onChange={(file) =>
              form.setValue("video", file ?? undefined, {
                shouldValidate: true, shouldDirty: true,
              })}
          />
          <FormField id="marketDetails" label={c.marketDetails} error={errors.description?.message}>
            <textarea
              id="marketDetails"
              rows={3}
              placeholder={c.marketDetailsPlaceholder}
              className={textareaClass}
              {...fieldErrorProps("marketDetails", errors.description?.message)}
              {...form.register("description")}
            />
          </FormField>
          <button type="submit" disabled={submitting} className={submitClass}>
            {submitting ? c.sendingMarketRequest : c.sendMarketRequest}
          </button>
        </form>
        {modals}
      </CreateShell>
    </BusinessCreateGuard>
  );
}
