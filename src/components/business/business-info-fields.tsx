"use client";

import type { FieldErrors, FieldValues, UseFormRegister, UseFormReturn } from "react-hook-form";

import { FormField, fieldErrorProps } from "@/components/auth/form-field";
import { MultiImageUpload } from "@/components/ui/multi-image-upload";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { VideoUpload } from "@/components/ui/video-upload";
import { useCategories } from "@/lib/config/business-categories";
import { useLanguage } from "@/lib/i18n/language-context";
import { cn } from "@/lib/utils/cn";

/**
 * The ONE ব্যবসার তথ্য field set (user rules, 2026-12-13/14): used by
 * ব্যবসায়ী registration AND the /businesses/create form, so the
 * fields can never drift apart or be written twice. ব্যবসার নাম,
 * ক্যাটাগরি, মালিকের নাম, ব্যবসার ফোন, লোকেশন (label লোকেশন/
 * Location, NOT ঠিকানা), ব্যবসার ছবি (required, ≤5MB), ব্যবসার
 * ভিডিও (optional, MP4/WebM ≤50MB). Every field travels in the API
 * contract (src/types/auth.ts, src/types/create.ts) — none dropped.
 */
export interface BusinessInfoFormShape {
  business: {
    name: string;
    category: string;
    ownerName: string;
    phone: string;
    email?: string;
    location: string;
    latitude?: string; longitude?: string;
  };
  businessImages?: File[];
  businessVideo?: File;
}

export function BusinessInfoFields<T extends BusinessInfoFormShape & FieldValues>({
  form,
  selectedCategory,
  selectedImages,
  selectedVideo,
}: {
  form: UseFormReturn<T>;
  selectedCategory: string | undefined;
  selectedImages: File[] | undefined;
  selectedVideo: File | undefined;
}) {
  const { language, t } = useLanguage();
  const categories = useCategories();
  const register = form.register as unknown as UseFormRegister<BusinessInfoFormShape>;
  const setValue = form.setValue as unknown as UseFormReturn<BusinessInfoFormShape>["setValue"];
  const errors = form.formState.errors as FieldErrors<BusinessInfoFormShape>;

  return (
    <div className="mt-3 grid gap-3 sm:grid-cols-2">
      <FormField
        id="businessName"
        label={t.authForm.businessName}
        error={errors.business?.name?.message}
      >
        <Input
          id="businessName"
          autoComplete="organization"
          placeholder={t.authForm.businessNamePlaceholder}
          className="py-2"
          {...fieldErrorProps("businessName", errors.business?.name?.message)}
          {...register("business.name")}
        />
      </FormField>
      <FormField
        id="businessCategory"
        label={t.authForm.businessCategory}
        error={errors.business?.category?.message}
      >
        <Select
          id="businessCategory"
          className={cn(
            "py-2",
            errors.business?.category ? "border-red-500 ring-2 ring-red-100" : null,
          )}
          value={selectedCategory ?? ""}
          onChange={(event) =>
            setValue("business.category", event.target.value, {
              shouldValidate: true,
              shouldDirty: true,
            })
          }
          {...fieldErrorProps("businessCategory", errors.business?.category?.message)}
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
      <FormField
        id="ownerName"
        label={t.authForm.ownerName}
        error={errors.business?.ownerName?.message}
      >
        <Input
          id="ownerName"
          autoComplete="name"
          placeholder={t.authForm.ownerNamePlaceholder}
          className="py-2"
          {...fieldErrorProps("ownerName", errors.business?.ownerName?.message)}
          {...register("business.ownerName")}
        />
      </FormField>
      <FormField
        id="businessPhone"
        label={t.authForm.businessPhone}
        error={errors.business?.phone?.message}
      >
        <Input
          id="businessPhone"
          type="tel"
          inputMode="numeric"
          autoComplete="tel"
          placeholder="01XXXXXXXXX"
          className="py-2"
          {...fieldErrorProps("businessPhone", errors.business?.phone?.message)}
          {...register("business.phone")}
        />
      </FormField>
      <FormField
        id="businessEmail"
        label={t.authForm.businessEmail}
        error={errors.business?.email?.message}
      >
        <Input
          id="businessEmail"
          type="email"
          autoComplete="email"
          placeholder="shop@example.com"
          className="py-2"
          {...fieldErrorProps("businessEmail", errors.business?.email?.message)}
          {...register("business.email")}
        />
      </FormField>
      <div className="sm:col-span-2">
        <FormField
          id="businessLocation"
          label={t.authForm.businessLocation}
          error={errors.business?.location?.message}
        >
          <Input
            id="businessLocation"
            autoComplete="address-level2"
            placeholder={t.authForm.businessLocationPlaceholder}
            className="py-2"
            {...fieldErrorProps("businessLocation", errors.business?.location?.message)}
            {...register("business.location")}
          />
        </FormField>
      </div>
      <div className="sm:col-span-2">
        <button type="button"
          onClick={() => {
            navigator.geolocation?.getCurrentPosition((pos) => {
              setValue("business.latitude", String(pos.coords.latitude), { shouldDirty: true });
              setValue("business.longitude", String(pos.coords.longitude), { shouldDirty: true });
            });
          }}
          className="rounded-lg bg-gradient-to-r from-sky-600 to-teal-600 px-4 py-2 text-sm font-bold text-white shadow">
          📍 {t.compareBuy.useMyLocation}
        </button>
      </div>
      <FormField id="businessLatitude" label={t.compareBuy.latitude}>
        <Input id="businessLatitude" inputMode="decimal" className="py-2"
          {...register("business.latitude")} />
      </FormField>
      <FormField id="businessLongitude" label={t.compareBuy.longitude}>
        <Input id="businessLongitude" inputMode="decimal" className="py-2"
          {...register("business.longitude")} />
      </FormField>
      <MultiImageUpload
        id="businessImages"
        label={t.authForm.businessPhoto}
        hint={t.authForm.businessPhotoHint}
        chooseLabel={t.authForm.chooseBusinessPhoto}
        addMoreLabel={t.createForms.addAnotherImage}
        removeLabel={t.authForm.removePhoto}
        coverLabel={t.createForms.coverImage}
        value={selectedImages ?? []}
        error={errors.businessImages?.message ?? errors.businessImages?.[0]?.message}
        onChange={(files) =>
          setValue("businessImages", files, {
            shouldValidate: true,
            shouldDirty: true,
          })
        }
      />
      <VideoUpload
        id="businessVideo"
        label={t.authForm.businessVideo}
        hint={t.authForm.businessVideoHint}
        chooseLabel={t.authForm.chooseBusinessVideo}
        changeLabel={t.authForm.changeVideo}
        removeLabel={t.authForm.removeVideo}
        value={selectedVideo ?? null}
        error={errors.businessVideo?.message}
        onChange={(file) =>
          setValue("businessVideo", file ?? undefined, {
            shouldValidate: true,
            shouldDirty: true,
          })
        }
      />
    </div>
  );
}
