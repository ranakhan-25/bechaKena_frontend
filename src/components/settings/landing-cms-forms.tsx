"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import Image from "next/image";
import { createContext, useContext, useState, type ReactNode } from "react";

import {
  adminBlueButtonClass,
  adminGreenButtonClass,
  useAdminConfirm,
} from "@/components/admin/admin-shared";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { siteSettingsService } from "@/lib/api/project-api";
import {
  defaultBusinessSetting,
  defaultCategoryArchSetting,
  defaultCollectionsSetting,
  defaultCustomerBenefitsSetting,
  defaultCustomerSetting,
  defaultGrowthSetting,
  defaultHeroSetting,
  defaultAboutPageSetting,
  defaultContactBannerSetting,
  defaultFooterSetting,
  defaultLogoContactSetting,
  defaultBusinessesBannerSetting,
  defaultMarketsBannerSetting,
  defaultPackagesBannerSetting,
  defaultProductsBannerSetting,
  defaultShowcaseSetting,
  defaultTestimonialsSetting,
  defaultSliderSetting,
} from "@/lib/config/landing-settings";
import { useLanguage } from "@/lib/i18n/language-context";
import { cn } from "@/lib/utils/cn";
import type {
  HeroCopySetting,
  LandingCategoryArchSetting,
  LandingCollectionsSetting,
  LandingCustomerBenefitsSetting,
  LandingCustomerSetting,
  LandingHeroSetting,
  LandingShowcaseSetting,
  LandingTestimonialsSetting,
  AboutJourneyIcon,
  AboutPageSetting,
  ContactBannerSetting,
  FooterSetting,
  LogoContactSetting,
  PageBannerSetting,
  LandingSliderSetting,
  SiteSettingKey,
} from "@/types/site-settings";

/**
 * Admin Settings-dropdown CMS forms (user, 2026-12-14): landing
 * hero, slider, category section, customer/business/growth
 * audience sections. One shared shell (load saved value or
 * built-in defaults, save/reset with centre modal, invalidate
 * landing query) + shared image/colour/list fields, so future
 * dropdown items reuse the same pieces. Labels bn/en follow the
 * UI language toggle; content fields are always bn + en pairs.
 */

const L = {
  bn: {
    save: "সেভ করুন",
    reset: "ডিফল্টে ফিরুন",
    resetConfirm: "সেভ করা মান মুছে ডিফল্ট কনটেন্টে ফিরবেন?",
    saved: "সেভ হয়েছে — ল্যান্ডিং পেজে এখনই দেখা যাবে।",
    resetDone: "ডিফল্ট কনটেন্টে ফিরে গেছে।",
    loading: "লোড হচ্ছে…",
    imageUrl: "ছবির লিংক (URL)",
    upload: "ছবি আপলোড",
    uploading: "আপলোড হচ্ছে…",
    imageHint: "JPG/PNG/WebP, সর্বোচ্চ 5MB — অথবা লিংক বসান",
    badImage: "ছবি JPG/PNG/WebP এবং সর্বোচ্চ 5MB হতে হবে।",
    add: "+ যোগ করুন",
    remove: "বাদ দিন",
    up: "উপরে",
    down: "নিচে",
    altBn: "ছবির বর্ণনা (বাংলা)",
    altEn: "ছবির বর্ণনা (English)",
    required: "সব ঘর পূরণ করুন, ছবির লিংক ঠিক রাখুন।",
    lightOnly: "ব্যাকগ্রাউন্ড হালকা রঙ হতে হবে, গাঢ়/কালো রঙ দেওয়া যাবে না।",
    bgColour: "সেকশনের ব্যাকগ্রাউন্ড রঙ (হালকা)",
    sideImage: "পাশের ছবি",
    bgImages: "ব্যাকগ্রাউন্ড ছবি",
    title: "শিরোনাম",
    subtitle: "উপ-শিরোনাম / বর্ণনা",
    items: "তালিকার আইটেম",
    itemTitle: "আইটেমের শিরোনাম",
    itemText: "আইটেমের লেখা",
  },
  en: {
    save: "Save",
    reset: "Reset to default",
    resetConfirm: "Remove saved values and return to the default content?",
    saved: "Saved — the landing page shows it now.",
    resetDone: "Back to the default content.",
    loading: "Loading…",
    imageUrl: "Image link (URL)",
    upload: "Upload image",
    uploading: "Uploading…",
    imageHint: "JPG/PNG/WebP, max 5MB — or paste a link",
    badImage: "Image must be JPG/PNG/WebP and at most 5MB.",
    add: "+ Add",
    remove: "Remove",
    up: "Up",
    down: "Down",
    altBn: "Image description (Bangla)",
    altEn: "Image description (English)",
    required: "Fill every field and keep image links valid.",
    lightOnly: "Background must be a light colour, never dark/black.",
    bgColour: "Section background colour (light)",
    sideImage: "Side image",
    bgImages: "Background image",
    title: "Title",
    subtitle: "Subtitle / description",
    items: "List items",
    itemTitle: "Item heading",
    itemText: "Item text",
  },
} as const;

function useLabels() {
  const { language } = useLanguage();
  return L[language];
}

const labelClass = "block text-xs font-semibold text-stone-700 sm:text-sm";
const textareaClass =
  "w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100";
const smallButtonClass =
  "rounded-lg border border-emerald-900/15 bg-white px-2.5 py-1.5 text-xs font-semibold text-stone-700 transition hover:bg-emerald-50 disabled:opacity-40";

function TextField({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <label className={labelClass}>
      {label}
      <Input
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className="mt-1 py-2"
      />
    </label>
  );
}

function AreaField({
  label,
  value,
  onChange,
  rows = 3,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
}) {
  return (
    <label className={labelClass}>
      {label}
      <textarea
        value={value}
        rows={rows}
        onChange={(event) => onChange(event.target.value)}
        className={cn(textareaClass, "mt-1")}
      />
    </label>
  );
}

function ColourField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const valid = /^#[0-9a-fA-F]{6}$/.test(value);
  return (
    <label className={labelClass}>
      {label}
      <span className="mt-1 flex items-center gap-2">
        <input
          type="color"
          aria-label={label}
          value={valid ? value : "#ffffff"}
          onChange={(event) => onChange(event.target.value)}
          className="h-10 w-14 shrink-0 cursor-pointer rounded-lg border border-stone-300 bg-white p-1"
        />
        <Input
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="#fbf8f1"
          className="py-2"
        />
        <span
          aria-hidden="true"
          className="h-10 w-10 shrink-0 rounded-lg border border-stone-300"
          style={{ background: valid ? value : "transparent" }}
        />
      </span>
    </label>
  );
}

function ImageField({
  label,
  src,
  onChange,
  onError,
}: {
  label: string;
  src: string;
  onChange: (src: string) => void;
  onError: (error: unknown) => void;
}) {
  const labels = useLabels();
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const upload = async (file: File | undefined) => {
    if (!file) return;
    if (
      !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
      file.size > 5 * 1024 * 1024
    ) {
      setError(labels.badImage);
      return;
    }
    setError("");
    setUploading(true);
    try {
      const { url } = await siteSettingsService.uploadImage(file);
      onChange(url);
    } catch (uploadError) {
      onError(uploadError);
    } finally {
      setUploading(false);
    }
  };
  return (
    <div>
      <span className={labelClass}>{label}</span>
      <div className="mt-1 flex flex-col gap-2 sm:flex-row sm:items-start">
        <span className="relative block h-20 w-full shrink-0 overflow-hidden rounded-lg border border-emerald-900/10 bg-stone-100 sm:w-32">
          {src ? (
            <Image src={src} alt="" fill unoptimized sizes="128px" className="object-cover" />
          ) : null}
        </span>
        <span className="min-w-0 flex-1 space-y-1.5">
          <Input
            value={src}
            aria-label={`${label} — ${labels.imageUrl}`}
            placeholder={labels.imageUrl}
            onChange={(event) => onChange(event.target.value)}
            className="py-2"
          />
          <span className="flex flex-wrap items-center gap-2">
            <label className={cn(smallButtonClass, "cursor-pointer")}>
              {uploading ? labels.uploading : labels.upload}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                disabled={uploading}
                onChange={(event) => void upload(event.target.files?.[0])}
              />
            </label>
            <span className="text-xs text-stone-500">{labels.imageHint}</span>
          </span>
          {error ? <span className="block text-xs font-medium text-red-700">{error}</span> : null}
        </span>
      </div>
    </div>
  );
}

function ListControls({
  index,
  length,
  onMove,
  onRemove,
}: {
  index: number;
  length: number;
  onMove: (from: number, to: number) => void;
  onRemove: (index: number) => void;
}) {
  const labels = useLabels();
  return (
    <span className="flex shrink-0 gap-1.5">
      <button
        type="button"
        disabled={index === 0}
        onClick={() => onMove(index, index - 1)}
        className={smallButtonClass}
      >
        ↑ {labels.up}
      </button>
      <button
        type="button"
        disabled={index === length - 1}
        onClick={() => onMove(index, index + 1)}
        className={smallButtonClass}
      >
        ↓ {labels.down}
      </button>
      <button
        type="button"
        onClick={() => onRemove(index)}
        className={cn(smallButtonClass, "border-red-200 text-red-700 hover:bg-red-50")}
      >
        {labels.remove}
      </button>
    </span>
  );
}

function move<T>(list: T[], from: number, to: number): T[] {
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

function SectionCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="rounded-lg border border-emerald-900/10 bg-gradient-to-br from-emerald-50/60 via-white to-amber-50/50 p-3 shadow-sm sm:p-4">
      <legend className="px-1 text-sm font-bold text-emerald-950 sm:text-base">{title}</legend>
      <div className="space-y-3">{children}</div>
    </fieldset>
  );
}

/**
 * Settings audience (user, 2026-12-14): admin sets every item
 * separately for guest (not logged in) / customer / business /
 * employee (+ dynamic roles). Presentation only — data unchanged.
 */
export interface SettingsAudience {
  key: string;
  labelBn: string;
  labelEn: string;
}
export const GUEST_AUDIENCE: SettingsAudience = {
  key: "guest",
  labelBn: "অতিথি (লগইন ছাড়া)",
  labelEn: "Guest (not logged in)",
};
const SettingsAudienceContext = createContext<SettingsAudience>(GUEST_AUDIENCE);
export const SettingsAudienceProvider = SettingsAudienceContext.Provider;
function useSettingsAudience(): SettingsAudience {
  return useContext(SettingsAudienceContext);
}

/**
 * Shared Settings-item shell: loads the saved value (or built-in
 * defaults), renders the item form, Save (mobile full-width,
 * desktop right) + Reset-to-default, centre modal result.
 */
function SettingShell<T>({
  settingKey,
  defaults,
  save,
  validate,
  children,
}: {
  settingKey: SiteSettingKey;
  defaults: () => T;
  save: (value: T, audience: string) => Promise<unknown>;
  validate: (value: T) => string | null;
  children: (value: T, setValue: (value: T) => void, onError: (e: unknown) => void) => ReactNode;
}) {
  const labels = useLabels();
  const { language } = useLanguage();
  const audience = useSettingsAudience();
  const queryClient = useQueryClient();
  const { ask, showSuccess, showError, modals } = useAdminConfirm();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const query = useQuery({
    queryKey: ["admin-site-setting", settingKey, audience.key],
    queryFn: () => siteSettingsService.adminGet<T>(settingKey, audience.key),
    retry: false,
    staleTime: 30_000,
  });
  const [draft, setDraft] = useState<T | null>(null);
  const value = draft ?? query.data?.value ?? defaults();

  const invalidate = async () => {
    await queryClient.invalidateQueries({ queryKey: ["admin-site-setting", settingKey] });
    await queryClient.invalidateQueries({ queryKey: ["site-setting", settingKey] });
  };

  const onSave = async () => {
    const problem = validate(value);
    setError(problem ?? "");
    if (problem) return;
    setSaving(true);
    try {
      await save(value, audience.key);
      showSuccess(labels.saved);
      await invalidate();
    } catch (saveError) {
      showError(saveError);
    } finally {
      setSaving(false);
    }
  };

  if (query.isLoading) {
    return <p className="py-10 text-center text-sm text-stone-500">{labels.loading}</p>;
  }

  const copyFromGuest = async () => {
    try {
      const guest = await siteSettingsService.adminGet<T>(settingKey, "guest");
      setDraft(guest.value ?? defaults());
    } catch (copyError) {
      showError(copyError);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-900/10 bg-gradient-to-r from-emerald-50 via-white to-amber-50 px-3 py-2">
        <p className="text-xs font-bold text-emerald-950 sm:text-sm">
          {language === "bn" ? "কার জন্য বদলাচ্ছেন: " : "Editing for: "}
          {language === "bn" ? audience.labelBn : audience.labelEn}
          {query.data && query.data.exactValue == null && audience.key !== "guest" ? (
            <span className="ml-2 font-medium text-amber-700">
              {language === "bn"
                ? "(এখন অতিথি version দেখাচ্ছে — সেভ করলে এই role-এর আলাদা version হবে)"
                : "(showing guest version — saving creates this role's own version)"}
            </span>
          ) : null}
        </p>
        {audience.key !== "guest" ? (
          <button type="button" className={smallButtonClass} onClick={() => void copyFromGuest()}>
            {language === "bn" ? "অতিথি version কপি করুন" : "Copy guest version"}
          </button>
        ) : null}
      </div>
      {children(value, setDraft, showError)}
      {error ? (
        <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-800">
          {error}
        </p>
      ) : null}
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button
          type="button"
          className={cn(adminBlueButtonClass, "w-full sm:w-auto")}
          onClick={() =>
            ask({
              message: labels.resetConfirm,
              action: () => siteSettingsService.reset(settingKey, audience.key),
              successMessage: labels.resetDone,
              onDone: async () => {
                setDraft(defaults());
                await invalidate();
              },
            })
          }
        >
          {labels.reset}
        </button>
        <button
          type="button"
          disabled={saving}
          onClick={() => void onSave()}
          className={cn(adminGreenButtonClass, "w-full sm:w-auto")}
        >
          {saving ? labels.loading : labels.save}
        </button>
      </div>
      {modals}
    </div>
  );
}

const SRC_OK = /^(\/|https?:\/\/)/;
function allFilled(values: string[]): boolean {
  return values.every((value) => value.trim().length > 0);
}
function luminance(hex: string): number {
  const clean = hex.replace("#", "");
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return 0;
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(clean.slice(i, i + 2), 16) / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/* ---------------- Hero ---------------- */

function HeroCopyFields({
  copy,
  onChange,
  heading,
}: {
  copy: HeroCopySetting;
  onChange: (copy: HeroCopySetting) => void;
  heading: string;
}) {
  const labels = useLabels();
  const set = (patch: Partial<HeroCopySetting>) => onChange({ ...copy, ...patch });
  return (
    <SectionCard title={heading}>
      <div className="grid gap-3 sm:grid-cols-2">
        <TextField label={`${labels.title} ১`} value={copy.titlePart1} onChange={(v) => set({ titlePart1: v })} />
        <ColourField label={`${labels.title} ১ — ${labels.bgColour.split("(")[0].trim()}`} value={copy.titlePart1Color} onChange={(v) => set({ titlePart1Color: v })} />
        <TextField label={`${labels.title} ২`} value={copy.titlePart2} onChange={(v) => set({ titlePart2: v })} />
        <ColourField label={`${labels.title} ২ — ${labels.bgColour.split("(")[0].trim()}`} value={copy.titlePart2Color} onChange={(v) => set({ titlePart2Color: v })} />
      </div>
      <AreaField label={labels.subtitle} value={copy.subtitle} onChange={(v) => set({ subtitle: v })} />
      <div className="grid gap-3 sm:grid-cols-2">
        <TextField label="CTA" value={copy.ctaLabel} onChange={(v) => set({ ctaLabel: v })} />
        <TextField label="CTA (logged in)" value={copy.ctaLoggedInLabel} onChange={(v) => set({ ctaLoggedInLabel: v })} />
        <TextField label={labels.title + " — search"} value={copy.searchLabel} onChange={(v) => set({ searchLabel: v })} />
        <TextField label="Search placeholder" value={copy.searchPlaceholder} onChange={(v) => set({ searchPlaceholder: v })} />
        <TextField label="Location label" value={copy.locationLabel} onChange={(v) => set({ locationLabel: v })} />
        <TextField label="Location placeholder" value={copy.locationPlaceholder} onChange={(v) => set({ locationPlaceholder: v })} />
        <TextField label="Search button" value={copy.searchButtonLabel} onChange={(v) => set({ searchButtonLabel: v })} />
        <TextField label="Empty search message" value={copy.emptyQueryMessage} onChange={(v) => set({ emptyQueryMessage: v })} />
        <TextField label="Stat — businesses" value={copy.statLabels.totalBusinesses} onChange={(v) => set({ statLabels: { ...copy.statLabels, totalBusinesses: v } })} />
        <TextField label="Stat — markets" value={copy.statLabels.totalMarkets} onChange={(v) => set({ statLabels: { ...copy.statLabels, totalMarkets: v } })} />
        <TextField label="Stat — categories" value={copy.statLabels.totalCategories} onChange={(v) => set({ statLabels: { ...copy.statLabels, totalCategories: v } })} />
        <TextField label="Stat — products" value={copy.statLabels.totalProducts} onChange={(v) => set({ statLabels: { ...copy.statLabels, totalProducts: v } })} />
      </div>
      <div className="space-y-2">
        <span className={labelClass}>{labels.items} — category tags</span>
        {copy.categories.map((tag, index) => (
          <div key={index} className="flex flex-col gap-2 rounded-lg border border-stone-200 bg-white p-2.5 sm:flex-row sm:items-end">
            <span className="grid flex-1 gap-2 sm:grid-cols-2">
              <TextField label="Label" value={tag.label} onChange={(v) => set({ categories: copy.categories.map((c, i) => (i === index ? { ...c, label: v } : c)) })} />
              <TextField label="Search query" value={tag.query} onChange={(v) => set({ categories: copy.categories.map((c, i) => (i === index ? { ...c, query: v } : c)) })} />
            </span>
            <ListControls index={index} length={copy.categories.length} onMove={(f, t) => set({ categories: move(copy.categories, f, t) })} onRemove={(i) => set({ categories: copy.categories.filter((_, x) => x !== i) })} />
          </div>
        ))}
        <button type="button" className={smallButtonClass} onClick={() => set({ categories: [...copy.categories, { label: "", query: "" }] })}>
          {labels.add}
        </button>
      </div>
    </SectionCard>
  );
}

export function HeroSettingForm() {
  const labels = useLabels();
  return (
    <SettingShell<LandingHeroSetting>
      settingKey="landingHero"
      defaults={defaultHeroSetting}
      save={(value, audience) => siteSettingsService.saveHero(value, audience)}
      validate={(value) => {
        const copies = [value.bn, value.en];
        const texts = copies.flatMap((copy) => [
          copy.titlePart1, copy.titlePart2, copy.subtitle, copy.ctaLabel,
          copy.ctaLoggedInLabel, copy.searchLabel, copy.searchPlaceholder,
          copy.locationLabel, copy.locationPlaceholder, copy.searchButtonLabel,
          copy.emptyQueryMessage, ...Object.values(copy.statLabels),
          ...copy.categories.flatMap((tag) => [tag.label, tag.query]),
        ]);
        if (!allFilled(texts)) return labels.required;
        if (!copies.every((copy) => /^#[0-9a-fA-F]{6}$/.test(copy.titlePart1Color) && /^#[0-9a-fA-F]{6}$/.test(copy.titlePart2Color)))
          return labels.required;
        if (!value.backgroundImages.length || !value.backgroundImages.every((src) => SRC_OK.test(src)))
          return labels.required;
        if (!value.floatingImages.every((image) => SRC_OK.test(image.src))) return labels.required;
        return null;
      }}
    >
      {(value, setValue, onError) => (
        <>
          <HeroCopyFields heading="বাংলা" copy={value.bn} onChange={(bn) => setValue({ ...value, bn })} />
          <HeroCopyFields heading="English" copy={value.en} onChange={(en) => setValue({ ...value, en })} />
          <SectionCard title={labels.sideImage + " — background"}>
            {value.backgroundImages.map((src, index) => (
              <div key={index} className="space-y-1.5 rounded-lg border border-stone-200 bg-white p-2.5">
                <ImageField label={`Background ${index + 1}`} src={src} onError={onError} onChange={(next) => setValue({ ...value, backgroundImages: value.backgroundImages.map((s, i) => (i === index ? next : s)) })} />
                <ListControls index={index} length={value.backgroundImages.length} onMove={(f, t) => setValue({ ...value, backgroundImages: move(value.backgroundImages, f, t) })} onRemove={(i) => setValue({ ...value, backgroundImages: value.backgroundImages.filter((_, x) => x !== i) })} />
              </div>
            ))}
            <button type="button" className={smallButtonClass} onClick={() => setValue({ ...value, backgroundImages: [...value.backgroundImages, ""] })}>
              {labels.add}
            </button>
          </SectionCard>
          <SectionCard title={labels.sideImage + " — floating (2 left, 2 right)"}>
            {value.floatingImages.map((image, index) => (
              <div key={index} className="space-y-2 rounded-lg border border-stone-200 bg-white p-2.5">
                <ImageField label={`${labels.sideImage} ${index + 1}`} src={image.src} onError={onError} onChange={(src) => setValue({ ...value, floatingImages: value.floatingImages.map((im, i) => (i === index ? { ...im, src } : im)) })} />
                <div className="grid gap-2 sm:grid-cols-2">
                  <TextField label={labels.altBn} value={image.altBn} onChange={(v) => setValue({ ...value, floatingImages: value.floatingImages.map((im, i) => (i === index ? { ...im, altBn: v } : im)) })} />
                  <TextField label={labels.altEn} value={image.altEn} onChange={(v) => setValue({ ...value, floatingImages: value.floatingImages.map((im, i) => (i === index ? { ...im, altEn: v } : im)) })} />
                </div>
                <ListControls index={index} length={value.floatingImages.length} onMove={(f, t) => setValue({ ...value, floatingImages: move(value.floatingImages, f, t) })} onRemove={(i) => setValue({ ...value, floatingImages: value.floatingImages.filter((_, x) => x !== i) })} />
              </div>
            ))}
            {value.floatingImages.length < 4 ? (
              <button type="button" className={smallButtonClass} onClick={() => setValue({ ...value, floatingImages: [...value.floatingImages, { src: "", altBn: "", altEn: "" }] })}>
                {labels.add}
              </button>
            ) : null}
          </SectionCard>
        </>
      )}
    </SettingShell>
  );
}

/* ---------------- Slider ---------------- */

export function SliderSettingForm() {
  const labels = useLabels();
  return (
    <SettingShell<LandingSliderSetting>
      settingKey="landingSlider"
      defaults={defaultSliderSetting}
      save={(value, audience) => siteSettingsService.saveSlider(value, audience)}
      validate={(value) =>
        allFilled([value.ariaLabelBn, value.ariaLabelEn]) &&
        value.images.length > 0 &&
        value.images.every((image) => SRC_OK.test(image.src) && SRC_OK.test(image.href))
          ? null
          : labels.required
      }
    >
      {(value, setValue, onError) => (
        <SectionCard title={labels.items}>
          <div className="grid gap-3 sm:grid-cols-2">
            <TextField label={`${labels.title} (বাংলা, aria)`} value={value.ariaLabelBn} onChange={(v) => setValue({ ...value, ariaLabelBn: v })} />
            <TextField label={`${labels.title} (English, aria)`} value={value.ariaLabelEn} onChange={(v) => setValue({ ...value, ariaLabelEn: v })} />
          </div>
          {value.images.map((image, index) => (
            <div key={index} className="space-y-2 rounded-lg border border-stone-200 bg-white p-2.5">
              <ImageField label={`${labels.sideImage} ${index + 1}`} src={image.src} onError={onError} onChange={(src) => setValue({ ...value, images: value.images.map((im, i) => (i === index ? { ...im, src } : im)) })} />
              <div className="grid gap-2 sm:grid-cols-3">
                <TextField label={labels.altBn} value={image.altBn} onChange={(v) => setValue({ ...value, images: value.images.map((im, i) => (i === index ? { ...im, altBn: v } : im)) })} />
                <TextField label={labels.altEn} value={image.altEn} onChange={(v) => setValue({ ...value, images: value.images.map((im, i) => (i === index ? { ...im, altEn: v } : im)) })} />
                <TextField label="Link" value={image.href} onChange={(v) => setValue({ ...value, images: value.images.map((im, i) => (i === index ? { ...im, href: v } : im)) })} />
              </div>
              <ListControls index={index} length={value.images.length} onMove={(f, t) => setValue({ ...value, images: move(value.images, f, t) })} onRemove={(i) => setValue({ ...value, images: value.images.filter((_, x) => x !== i) })} />
            </div>
          ))}
          <button type="button" className={smallButtonClass} onClick={() => setValue({ ...value, images: [...value.images, { src: "", altBn: "", altEn: "", href: "/search" }] })}>
            {labels.add}
          </button>
        </SectionCard>
      )}
    </SettingShell>
  );
}

/* ---------------- Category arch + banner ---------------- */

export function CategoryArchSettingForm() {
  const labels = useLabels();
  const { language } = useLanguage();
  return (
    <SettingShell<LandingCategoryArchSetting>
      settingKey="landingCategoryArch"
      defaults={defaultCategoryArchSetting}
      save={(value, audience) => siteSettingsService.saveCategoryArch(value, audience)}
      validate={(value) => {
        if (!value.items.length) return labels.required;
        for (const item of value.items) {
          if (!allFilled([item.labelBn, item.labelEn])) return labels.required;
          if (item.kind === "image" && (!item.image || !SRC_OK.test(item.image)))
            return labels.required;
        }
        const banner = value.banner;
        if (
          !allFilled([
            banner.titleBn, banner.titleEn, banner.brandBn, banner.brandEn,
            banner.taglineBn, banner.taglineEn, banner.ctaLabelBn, banner.ctaLabelEn,
          ]) ||
          !SRC_OK.test(banner.image) ||
          !SRC_OK.test(banner.ctaHref)
        )
          return labels.required;
        return null;
      }}
    >
      {(value, setValue, onError) => (
        <>
          <SectionCard title={labels.items}>
            {value.items.map((item, index) => (
              <div key={index} className="space-y-2 rounded-lg border border-stone-200 bg-white p-2.5">
                <div className="grid gap-2 sm:grid-cols-3">
                  <label className={labelClass}>
                    {language === "bn" ? "ধরন" : "Type"}
                    <Select
                      value={item.kind}
                      onChange={(event) =>
                        setValue({
                          ...value,
                          items: value.items.map((it, i) =>
                            i === index
                              ? { ...it, kind: event.target.value as "image" | "offers" }
                              : it,
                          ),
                        })
                      }
                      className="mt-1 py-2"
                    >
                      <option value="image">{language === "bn" ? "ছবি" : "Image"}</option>
                      <option value="offers">{language === "bn" ? "অফার (gradient)" : "Offers (gradient)"}</option>
                    </Select>
                  </label>
                  <TextField label={`${labels.title} (বাংলা)`} value={item.labelBn} onChange={(v) => setValue({ ...value, items: value.items.map((it, i) => (i === index ? { ...it, labelBn: v } : it)) })} />
                  <TextField label={`${labels.title} (English)`} value={item.labelEn} onChange={(v) => setValue({ ...value, items: value.items.map((it, i) => (i === index ? { ...it, labelEn: v } : it)) })} />
                </div>
                {item.kind === "image" ? (
                  <>
                    <ImageField label={labels.sideImage} src={item.image ?? ""} onError={onError} onChange={(src) => setValue({ ...value, items: value.items.map((it, i) => (i === index ? { ...it, image: src } : it)) })} />
                    <div className="grid gap-2 sm:grid-cols-2">
                      <TextField label="Search query (বাংলা)" value={item.queryBn} onChange={(v) => setValue({ ...value, items: value.items.map((it, i) => (i === index ? { ...it, queryBn: v } : it)) })} />
                      <TextField label="Search query (English)" value={item.queryEn} onChange={(v) => setValue({ ...value, items: value.items.map((it, i) => (i === index ? { ...it, queryEn: v } : it)) })} />
                      <TextField label={labels.altBn} value={item.altBn} onChange={(v) => setValue({ ...value, items: value.items.map((it, i) => (i === index ? { ...it, altBn: v } : it)) })} />
                      <TextField label={labels.altEn} value={item.altEn} onChange={(v) => setValue({ ...value, items: value.items.map((it, i) => (i === index ? { ...it, altEn: v } : it)) })} />
                    </div>
                  </>
                ) : (
                  <div className="grid gap-2 sm:grid-cols-2">
                    <TextField label="Arch text (বাংলা)" value={item.archTextBn ?? ""} onChange={(v) => setValue({ ...value, items: value.items.map((it, i) => (i === index ? { ...it, archTextBn: v } : it)) })} />
                    <TextField label="Arch text (English)" value={item.archTextEn ?? ""} onChange={(v) => setValue({ ...value, items: value.items.map((it, i) => (i === index ? { ...it, archTextEn: v } : it)) })} />
                  </div>
                )}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="flex items-center gap-2 text-sm font-medium text-stone-800">
                    <input
                      type="checkbox"
                      checked={item.isActive}
                      onChange={(event) =>
                        setValue({
                          ...value,
                          items: value.items.map((it, i) =>
                            i === index ? { ...it, isActive: event.target.checked } : it,
                          ),
                        })
                      }
                      className="h-4 w-4 accent-emerald-700"
                    />
                    {language === "bn" ? "দেখাবে" : "Visible"}
                  </label>
                  <ListControls index={index} length={value.items.length} onMove={(f, t) => setValue({ ...value, items: move(value.items, f, t) })} onRemove={(i) => setValue({ ...value, items: value.items.filter((_, x) => x !== i) })} />
                </div>
              </div>
            ))}
            <button
              type="button"
              className={smallButtonClass}
              onClick={() =>
                setValue({
                  ...value,
                  items: [
                    ...value.items,
                    {
                      kind: "image", labelBn: "", labelEn: "", queryBn: "", queryEn: "",
                      image: "", altBn: "", altEn: "", isActive: true,
                    },
                  ],
                })
              }
            >
              {labels.add}
            </button>
          </SectionCard>
          <SectionCard title={language === "bn" ? "নিচের ব্যানার" : "Banner below"}>
            <div className="grid gap-3 sm:grid-cols-2">
              <TextField label={`${labels.title} (বাংলা)`} value={value.banner.titleBn} onChange={(v) => setValue({ ...value, banner: { ...value.banner, titleBn: v } })} />
              <TextField label={`${labels.title} (English)`} value={value.banner.titleEn} onChange={(v) => setValue({ ...value, banner: { ...value.banner, titleEn: v } })} />
              <TextField label="Brand (বাংলা)" value={value.banner.brandBn} onChange={(v) => setValue({ ...value, banner: { ...value.banner, brandBn: v } })} />
              <TextField label="Brand (English)" value={value.banner.brandEn} onChange={(v) => setValue({ ...value, banner: { ...value.banner, brandEn: v } })} />
              <TextField label="Tagline (বাংলা)" value={value.banner.taglineBn} onChange={(v) => setValue({ ...value, banner: { ...value.banner, taglineBn: v } })} />
              <TextField label="Tagline (English)" value={value.banner.taglineEn} onChange={(v) => setValue({ ...value, banner: { ...value.banner, taglineEn: v } })} />
              <TextField label="Button (বাংলা)" value={value.banner.ctaLabelBn} onChange={(v) => setValue({ ...value, banner: { ...value.banner, ctaLabelBn: v } })} />
              <TextField label="Button (English)" value={value.banner.ctaLabelEn} onChange={(v) => setValue({ ...value, banner: { ...value.banner, ctaLabelEn: v } })} />
              <TextField label="Button link" value={value.banner.ctaHref} onChange={(v) => setValue({ ...value, banner: { ...value.banner, ctaHref: v } })} />
            </div>
            <ImageField label={labels.sideImage} src={value.banner.image} onError={onError} onChange={(src) => setValue({ ...value, banner: { ...value.banner, image: src } })} />
            <div className="grid gap-3 sm:grid-cols-2">
              <TextField label={labels.altBn} value={value.banner.altBn} onChange={(v) => setValue({ ...value, banner: { ...value.banner, altBn: v } })} />
              <TextField label={labels.altEn} value={value.banner.altEn} onChange={(v) => setValue({ ...value, banner: { ...value.banner, altEn: v } })} />
            </div>
          </SectionCard>
        </>
      )}
    </SettingShell>
  );
}

/* ---------------- Audience (customer / business / growth) ---------------- */

function AudienceSettingForm({
  settingKey,
  defaults,
  save,
}: {
  settingKey: SiteSettingKey;
  defaults: () => LandingCustomerSetting;
  save: (value: LandingCustomerSetting, audience: string) => Promise<unknown>;
}) {
  const labels = useLabels();
  return (
    <SettingShell<LandingCustomerSetting>
      settingKey={settingKey}
      defaults={defaults}
      save={save}
      validate={(value) => {
        if (luminance(value.backgroundColor) < 0.55) return labels.lightOnly;
        if (!SRC_OK.test(value.image)) return labels.required;
        for (const copy of [value.bn, value.en]) {
          if (!allFilled([copy.title, copy.description])) return labels.required;
          if (!copy.items.length) return labels.required;
          if (!copy.items.every((item) => allFilled([item.title, item.description])))
            return labels.required;
        }
        return null;
      }}
    >
      {(value, setValue, onError) => (
        <>
          <SectionCard title={labels.bgColour}>
            <ColourField
              label={labels.bgColour}
              value={value.backgroundColor}
              onChange={(backgroundColor) => setValue({ ...value, backgroundColor })}
            />
            <div
              aria-hidden="true"
              className="rounded-lg border border-emerald-900/10 px-4 py-6 text-center text-sm font-semibold text-stone-800"
              style={{ background: value.backgroundColor }}
            >
              {value.bn.title}
            </div>
            <ImageField label={labels.sideImage} src={value.image} onError={onError} onChange={(image) => setValue({ ...value, image })} />
            <div className="grid gap-3 sm:grid-cols-2">
              <TextField label={labels.altBn} value={value.altBn} onChange={(v) => setValue({ ...value, altBn: v })} />
              <TextField label={labels.altEn} value={value.altEn} onChange={(v) => setValue({ ...value, altEn: v })} />
            </div>
          </SectionCard>
          {(["bn", "en"] as const).map((lang) => (
            <SectionCard key={lang} title={lang === "bn" ? "বাংলা" : "English"}>
              <TextField label={labels.title} value={value[lang].title} onChange={(v) => setValue({ ...value, [lang]: { ...value[lang], title: v } })} />
              <AreaField label={labels.subtitle} value={value[lang].description} onChange={(v) => setValue({ ...value, [lang]: { ...value[lang], description: v } })} />
              <span className={labelClass}>{labels.items}</span>
              {value[lang].items.map((item, index) => (
                <div key={index} className="space-y-2 rounded-lg border border-stone-200 bg-white p-2.5">
                  <TextField
                    label={labels.itemTitle}
                    value={item.title}
                    onChange={(v) =>
                      setValue({
                        ...value,
                        [lang]: {
                          ...value[lang],
                          items: value[lang].items.map((it, i) => (i === index ? { ...it, title: v } : it)),
                        },
                      })
                    }
                  />
                  <AreaField
                    label={labels.itemText}
                    rows={2}
                    value={item.description}
                    onChange={(v) =>
                      setValue({
                        ...value,
                        [lang]: {
                          ...value[lang],
                          items: value[lang].items.map((it, i) =>
                            i === index ? { ...it, description: v } : it,
                          ),
                        },
                      })
                    }
                  />
                  <ListControls
                    index={index}
                    length={value[lang].items.length}
                    onMove={(f, t) =>
                      setValue({ ...value, [lang]: { ...value[lang], items: move(value[lang].items, f, t) } })
                    }
                    onRemove={(i) =>
                      setValue({
                        ...value,
                        [lang]: { ...value[lang], items: value[lang].items.filter((_, x) => x !== i) },
                      })
                    }
                  />
                </div>
              ))}
              <button
                type="button"
                className={smallButtonClass}
                onClick={() =>
                  setValue({
                    ...value,
                    [lang]: { ...value[lang], items: [...value[lang].items, { title: "", description: "" }] },
                  })
                }
              >
                {labels.add}
              </button>
            </SectionCard>
          ))}
        </>
      )}
    </SettingShell>
  );
}

export function CustomerSettingForm() {
  return (
    <AudienceSettingForm
      settingKey="landingCustomer"
      defaults={defaultCustomerSetting}
      save={(value, audience) => siteSettingsService.saveCustomer(value, audience)}
    />
  );
}

export function BusinessSettingForm() {
  return (
    <AudienceSettingForm
      settingKey="landingBusiness"
      defaults={defaultBusinessSetting}
      save={(value, audience) => siteSettingsService.saveBusiness(value, audience)}
    />
  );
}

export function GrowthSettingForm() {
  return (
    <AudienceSettingForm
      settingKey="landingGrowth"
      defaults={defaultGrowthSetting}
      save={(value, audience) => siteSettingsService.saveGrowth(value, audience)}
    />
  );
}

/* ---------------- Customer benefits ---------------- */

export function CustomerBenefitsSettingForm() {
  const labels = useLabels();
  return (
    <SettingShell<LandingCustomerBenefitsSetting>
      settingKey="landingCustomerBenefits"
      defaults={defaultCustomerBenefitsSetting}
      save={(value, audience) => siteSettingsService.saveCustomerBenefits(value, audience)}
      validate={(value) => {
        if (luminance(value.backgroundColor) < 0.55) return labels.lightOnly;
        if (!value.images.length || !value.images.every((image) => SRC_OK.test(image.src)))
          return labels.required;
        for (const copy of [value.bn, value.en]) {
          if (!allFilled([copy.title, copy.description])) return labels.required;
          if (!copy.items.length) return labels.required;
          if (!copy.items.every((item) => allFilled([item.title, item.description])))
            return labels.required;
        }
        return null;
      }}
    >
      {(value, setValue, onError) => (
        <>
          <SectionCard title={labels.bgColour}>
            <ColourField
              label={labels.bgColour}
              value={value.backgroundColor}
              onChange={(backgroundColor) => setValue({ ...value, backgroundColor })}
            />
            <div
              aria-hidden="true"
              className="rounded-lg border border-emerald-900/10 px-4 py-6 text-center text-sm font-semibold text-stone-800"
              style={{ background: value.backgroundColor }}
            >
              {value.bn.title}
            </div>
          </SectionCard>
          {(["bn", "en"] as const).map((lang) => (
            <SectionCard key={lang} title={lang === "bn" ? "বাংলা" : "English"}>
              <TextField label={labels.title} value={value[lang].title} onChange={(v) => setValue({ ...value, [lang]: { ...value[lang], title: v } })} />
              <AreaField label={labels.subtitle} value={value[lang].description} onChange={(v) => setValue({ ...value, [lang]: { ...value[lang], description: v } })} />
              <span className={labelClass}>{labels.items}</span>
              {value[lang].items.map((item, index) => (
                <div key={index} className="space-y-2 rounded-lg border border-stone-200 bg-white p-2.5">
                  <TextField label={labels.itemTitle} value={item.title} onChange={(v) => setValue({ ...value, [lang]: { ...value[lang], items: value[lang].items.map((it, i) => (i === index ? { ...it, title: v } : it)) } })} />
                  <AreaField label={labels.itemText} rows={2} value={item.description} onChange={(v) => setValue({ ...value, [lang]: { ...value[lang], items: value[lang].items.map((it, i) => (i === index ? { ...it, description: v } : it)) } })} />
                  <ListControls index={index} length={value[lang].items.length} onMove={(f, t) => setValue({ ...value, [lang]: { ...value[lang], items: move(value[lang].items, f, t) } })} onRemove={(i) => setValue({ ...value, [lang]: { ...value[lang], items: value[lang].items.filter((_, x) => x !== i) } })} />
                </div>
              ))}
              <button type="button" className={smallButtonClass} onClick={() => setValue({ ...value, [lang]: { ...value[lang], items: [...value[lang].items, { title: "", description: "" }] } })}>
                {labels.add}
              </button>
            </SectionCard>
          ))}
          <SectionCard title={labels.sideImage}>
            {value.images.map((image, index) => (
              <div key={index} className="space-y-2 rounded-lg border border-stone-200 bg-white p-2.5">
                <ImageField label={`${labels.sideImage} ${index + 1}`} src={image.src} onError={onError} onChange={(src) => setValue({ ...value, images: value.images.map((im, i) => (i === index ? { ...im, src } : im)) })} />
                <div className="grid gap-2 sm:grid-cols-2">
                  <TextField label={labels.altBn} value={image.altBn} onChange={(v) => setValue({ ...value, images: value.images.map((im, i) => (i === index ? { ...im, altBn: v } : im)) })} />
                  <TextField label={labels.altEn} value={image.altEn} onChange={(v) => setValue({ ...value, images: value.images.map((im, i) => (i === index ? { ...im, altEn: v } : im)) })} />
                </div>
                <ListControls index={index} length={value.images.length} onMove={(f, t) => setValue({ ...value, images: move(value.images, f, t) })} onRemove={(i) => setValue({ ...value, images: value.images.filter((_, x) => x !== i) })} />
              </div>
            ))}
            <button type="button" className={smallButtonClass} onClick={() => setValue({ ...value, images: [...value.images, { src: "", altBn: "", altEn: "" }] })}>
              {labels.add}
            </button>
          </SectionCard>
        </>
      )}
    </SettingShell>
  );
}

/* ---------------- Collections ---------------- */

export function CollectionsSettingForm() {
  const labels = useLabels();
  return (
    <SettingShell<LandingCollectionsSetting>
      settingKey="landingCollections"
      defaults={defaultCollectionsSetting}
      save={(value, audience) => siteSettingsService.saveCollections(value, audience)}
      validate={(value) => {
        if (luminance(value.backgroundColor) < 0.55) return labels.lightOnly;
        if (!allFilled([value.bn.title, value.bn.description, value.en.title, value.en.description]))
          return labels.required;
        if (!value.items.length) return labels.required;
        for (const item of value.items) {
          if (
            !allFilled([
              item.titleBn, item.titleEn, item.subtitleBn, item.subtitleEn,
              item.ctaLabelBn, item.ctaLabelEn,
            ]) ||
            !SRC_OK.test(item.image) ||
            !SRC_OK.test(item.href)
          )
            return labels.required;
        }
        return null;
      }}
    >
      {(value, setValue, onError) => (
        <>
          <SectionCard title={labels.bgColour}>
            <ColourField
              label={labels.bgColour}
              value={value.backgroundColor}
              onChange={(backgroundColor) => setValue({ ...value, backgroundColor })}
            />
            <div className="grid gap-3 sm:grid-cols-2">
              <TextField label={`${labels.title} (বাংলা)`} value={value.bn.title} onChange={(v) => setValue({ ...value, bn: { ...value.bn, title: v } })} />
              <TextField label={`${labels.title} (English)`} value={value.en.title} onChange={(v) => setValue({ ...value, en: { ...value.en, title: v } })} />
              <AreaField label={`${labels.subtitle} (বাংলা)`} rows={2} value={value.bn.description} onChange={(v) => setValue({ ...value, bn: { ...value.bn, description: v } })} />
              <AreaField label={`${labels.subtitle} (English)`} rows={2} value={value.en.description} onChange={(v) => setValue({ ...value, en: { ...value.en, description: v } })} />
            </div>
          </SectionCard>
          <SectionCard title={labels.items}>
            {value.items.map((item, index) => (
              <div key={index} className="space-y-2 rounded-lg border border-stone-200 bg-white p-2.5">
                <ImageField label={`${labels.sideImage} ${index + 1}`} src={item.image} onError={onError} onChange={(src) => setValue({ ...value, items: value.items.map((it, i) => (i === index ? { ...it, image: src } : it)) })} />
                <div className="grid gap-2 sm:grid-cols-2">
                  <TextField label={`${labels.title} (বাংলা)`} value={item.titleBn} onChange={(v) => setValue({ ...value, items: value.items.map((it, i) => (i === index ? { ...it, titleBn: v } : it)) })} />
                  <TextField label={`${labels.title} (English)`} value={item.titleEn} onChange={(v) => setValue({ ...value, items: value.items.map((it, i) => (i === index ? { ...it, titleEn: v } : it)) })} />
                  <TextField label={`${labels.subtitle} (বাংলা)`} value={item.subtitleBn} onChange={(v) => setValue({ ...value, items: value.items.map((it, i) => (i === index ? { ...it, subtitleBn: v } : it)) })} />
                  <TextField label={`${labels.subtitle} (English)`} value={item.subtitleEn} onChange={(v) => setValue({ ...value, items: value.items.map((it, i) => (i === index ? { ...it, subtitleEn: v } : it)) })} />
                  <TextField label="Button (বাংলা)" value={item.ctaLabelBn} onChange={(v) => setValue({ ...value, items: value.items.map((it, i) => (i === index ? { ...it, ctaLabelBn: v } : it)) })} />
                  <TextField label="Button (English)" value={item.ctaLabelEn} onChange={(v) => setValue({ ...value, items: value.items.map((it, i) => (i === index ? { ...it, ctaLabelEn: v } : it)) })} />
                  <TextField label="Button link" value={item.href} onChange={(v) => setValue({ ...value, items: value.items.map((it, i) => (i === index ? { ...it, href: v } : it)) })} />
                  <span className="grid gap-2">
                    <TextField label={labels.altBn} value={item.altBn} onChange={(v) => setValue({ ...value, items: value.items.map((it, i) => (i === index ? { ...it, altBn: v } : it)) })} />
                    <TextField label={labels.altEn} value={item.altEn} onChange={(v) => setValue({ ...value, items: value.items.map((it, i) => (i === index ? { ...it, altEn: v } : it)) })} />
                  </span>
                </div>
                <ListControls index={index} length={value.items.length} onMove={(f, t) => setValue({ ...value, items: move(value.items, f, t) })} onRemove={(i) => setValue({ ...value, items: value.items.filter((_, x) => x !== i) })} />
              </div>
            ))}
            <button
              type="button"
              className={smallButtonClass}
              onClick={() =>
                setValue({
                  ...value,
                  items: [
                    ...value.items,
                    {
                      titleBn: "", titleEn: "", subtitleBn: "", subtitleEn: "",
                      image: "", altBn: "", altEn: "",
                      ctaLabelBn: "", ctaLabelEn: "", href: "/search",
                    },
                  ],
                })
              }
            >
              {labels.add}
            </button>
          </SectionCard>
        </>
      )}
    </SettingShell>
  );
}

/* ---------------- Showcase ---------------- */

export function ShowcaseSettingForm() {
  const labels = useLabels();
  const { language } = useLanguage();
  const blurLabel = language === "bn" ? "ব্যাকগ্রাউন্ড ঝাপসা (blur)" : "Background blur";
  return (
    <SettingShell<LandingShowcaseSetting>
      settingKey="landingShowcase"
      defaults={defaultShowcaseSetting}
      save={(value, audience) => siteSettingsService.saveShowcase(value, audience)}
      validate={(value) => {
        if (!allFilled([value.bn.title, value.bn.hashtag, value.en.title, value.en.hashtag]))
          return labels.required;
        if (!SRC_OK.test(value.backgroundImage)) return labels.required;
        if (!value.images.length || !value.images.every((image) => SRC_OK.test(image.src)))
          return labels.required;
        return null;
      }}
    >
      {(value, setValue, onError) => (
        <>
          <SectionCard title={labels.title}>
            <div className="grid gap-3 sm:grid-cols-2">
              <TextField label={`${labels.title} (বাংলা)`} value={value.bn.title} onChange={(v) => setValue({ ...value, bn: { ...value.bn, title: v } })} />
              <TextField label={`${labels.title} (English)`} value={value.en.title} onChange={(v) => setValue({ ...value, en: { ...value.en, title: v } })} />
              <TextField label="Hashtag (বাংলা)" value={value.bn.hashtag} onChange={(v) => setValue({ ...value, bn: { ...value.bn, hashtag: v } })} />
              <TextField label="Hashtag (English)" value={value.en.hashtag} onChange={(v) => setValue({ ...value, en: { ...value.en, hashtag: v } })} />
            </div>
          </SectionCard>
          <SectionCard title={labels.bgImages}>
            <ImageField label={labels.bgImages} src={value.backgroundImage} onError={onError} onChange={(src) => setValue({ ...value, backgroundImage: src })} />
            <label className="block space-y-1.5">
              <span className={labelClass}>
                {blurLabel}: {value.backgroundBlurPx}px
              </span>
              <span className="flex items-center gap-3">
                <input
                  type="range"
                  min={0}
                  max={40}
                  step={1}
                  value={value.backgroundBlurPx}
                  onChange={(event) =>
                    setValue({ ...value, backgroundBlurPx: Number(event.target.value) })
                  }
                  className="min-w-0 flex-1 accent-emerald-600"
                />
                <input
                  type="number"
                  min={0}
                  max={40}
                  value={value.backgroundBlurPx}
                  onChange={(event) =>
                    setValue({
                      ...value,
                      backgroundBlurPx: Math.min(40, Math.max(0, Number(event.target.value) || 0)),
                    })
                  }
                  className="w-20 rounded-lg border border-stone-300 bg-white px-2 py-1.5 text-sm"
                />
              </span>
            </label>
            {SRC_OK.test(value.backgroundImage) ? (
              <div className="relative h-32 overflow-hidden rounded-lg border border-emerald-900/10">
                <Image
                  src={value.backgroundImage}
                  alt=""
                  fill
                  unoptimized
                  sizes="640px"
                  className="scale-110 object-cover opacity-80"
                  style={{ filter: `blur(${value.backgroundBlurPx}px)` }}
                />
                <div className="absolute inset-0 bg-gradient-to-b from-white/40 via-white/25 to-white/45" />
                <span className="absolute inset-0 flex items-center justify-center text-lg font-extrabold text-stone-900">
                  {value.bn.title}
                </span>
              </div>
            ) : null}
          </SectionCard>
          <SectionCard title={labels.sideImage}>
            {value.images.map((image, index) => (
              <div key={index} className="space-y-2 rounded-lg border border-stone-200 bg-white p-2.5">
                <ImageField label={`${labels.sideImage} ${index + 1}`} src={image.src} onError={onError} onChange={(src) => setValue({ ...value, images: value.images.map((im, i) => (i === index ? { ...im, src } : im)) })} />
                <div className="grid gap-2 sm:grid-cols-2">
                  <TextField label={labels.altBn} value={image.altBn} onChange={(v) => setValue({ ...value, images: value.images.map((im, i) => (i === index ? { ...im, altBn: v } : im)) })} />
                  <TextField label={labels.altEn} value={image.altEn} onChange={(v) => setValue({ ...value, images: value.images.map((im, i) => (i === index ? { ...im, altEn: v } : im)) })} />
                </div>
                <ListControls index={index} length={value.images.length} onMove={(f, t) => setValue({ ...value, images: move(value.images, f, t) })} onRemove={(i) => setValue({ ...value, images: value.images.filter((_, x) => x !== i) })} />
              </div>
            ))}
            <button type="button" className={smallButtonClass} onClick={() => setValue({ ...value, images: [...value.images, { src: "", altBn: "", altEn: "" }] })}>
              {labels.add}
            </button>
          </SectionCard>
        </>
      )}
    </SettingShell>
  );
}

/* ---------------- Testimonials ---------------- */

export function TestimonialsSettingForm() {
  const labels = useLabels();
  const { language } = useLanguage();
  const extra =
    language === "bn"
      ? {
          note: "উদাহরণ নোট",
          exampleBadge: "উদাহরণ ব্যাজ",
          quote: "মতামত",
          name: "নাম (ঐচ্ছিক)",
          role: "ভূমিকা/পরিচয়",
          avatar: "ছবি (ঐচ্ছিক)",
          isExample: "উদাহরণ মতামত",
          isActive: "সক্রিয়",
        }
      : {
          note: "Example note",
          exampleBadge: "Example badge",
          quote: "Quote",
          name: "Name (optional)",
          role: "Role/label",
          avatar: "Avatar (optional)",
          isExample: "Example testimonial",
          isActive: "Active",
        };
  return (
    <SettingShell<LandingTestimonialsSetting>
      settingKey="landingTestimonials"
      defaults={defaultTestimonialsSetting}
      save={(value, audience) => siteSettingsService.saveTestimonials(value, audience)}
      validate={(value) => {
        if (luminance(value.backgroundColor) < 0.55) return labels.lightOnly;
        for (const copy of [value.bn, value.en]) {
          if (
            !allFilled([
              copy.title, copy.description, copy.exampleLabel,
              copy.previousLabel, copy.nextLabel,
            ])
          )
            return labels.required;
        }
        if (!value.items.length) return labels.required;
        for (const item of value.items) {
          if (!allFilled([item.quoteBn, item.quoteEn, item.roleBn, item.roleEn]))
            return labels.required;
          if (item.avatar && !SRC_OK.test(item.avatar)) return labels.required;
        }
        return null;
      }}
    >
      {(value, setValue, onError) => (
        <>
          <SectionCard title={labels.bgColour}>
            <ColourField
              label={labels.bgColour}
              value={value.backgroundColor}
              onChange={(backgroundColor) => setValue({ ...value, backgroundColor })}
            />
            {(["bn", "en"] as const).map((lang) => (
              <div key={lang} className="grid gap-3 sm:grid-cols-2">
                <TextField label={`${labels.title} (${lang === "bn" ? "বাংলা" : "English"})`} value={value[lang].title} onChange={(v) => setValue({ ...value, [lang]: { ...value[lang], title: v } })} />
                <TextField label={`${extra.exampleBadge} (${lang === "bn" ? "বাংলা" : "English"})`} value={value[lang].exampleLabel} onChange={(v) => setValue({ ...value, [lang]: { ...value[lang], exampleLabel: v } })} />
                <AreaField label={`${labels.subtitle} (${lang === "bn" ? "বাংলা" : "English"})`} rows={2} value={value[lang].description} onChange={(v) => setValue({ ...value, [lang]: { ...value[lang], description: v } })} />
                <AreaField label={`${extra.note} (${lang === "bn" ? "বাংলা" : "English"})`} rows={2} value={value[lang].exampleNote} onChange={(v) => setValue({ ...value, [lang]: { ...value[lang], exampleNote: v } })} />
              </div>
            ))}
          </SectionCard>
          <SectionCard title={labels.items}>
            {value.items.map((item, index) => {
              const patch = (changes: Partial<typeof item>) =>
                setValue({
                  ...value,
                  items: value.items.map((it, i) => (i === index ? { ...it, ...changes } : it)),
                });
              return (
                <div key={index} className="space-y-2 rounded-lg border border-stone-200 bg-white p-2.5">
                  <div className="grid gap-2 sm:grid-cols-2">
                    <AreaField label={`${extra.quote} (বাংলা)`} rows={2} value={item.quoteBn} onChange={(v) => patch({ quoteBn: v })} />
                    <AreaField label={`${extra.quote} (English)`} rows={2} value={item.quoteEn} onChange={(v) => patch({ quoteEn: v })} />
                    <TextField label={`${extra.name} (বাংলা)`} value={item.nameBn} onChange={(v) => patch({ nameBn: v })} />
                    <TextField label={`${extra.name} (English)`} value={item.nameEn} onChange={(v) => patch({ nameEn: v })} />
                    <TextField label={`${extra.role} (বাংলা)`} value={item.roleBn} onChange={(v) => patch({ roleBn: v })} />
                    <TextField label={`${extra.role} (English)`} value={item.roleEn} onChange={(v) => patch({ roleEn: v })} />
                  </div>
                  <ImageField label={extra.avatar} src={item.avatar} onError={onError} onChange={(src) => patch({ avatar: src })} />
                  <div className="flex flex-wrap items-center gap-4">
                    <label className="flex items-center gap-2 text-xs font-semibold text-stone-700">
                      <input type="checkbox" checked={item.isExample} onChange={(event) => patch({ isExample: event.target.checked })} className="accent-amber-600" />
                      {extra.isExample}
                    </label>
                    <label className="flex items-center gap-2 text-xs font-semibold text-stone-700">
                      <input type="checkbox" checked={item.isActive} onChange={(event) => patch({ isActive: event.target.checked })} className="accent-emerald-600" />
                      {extra.isActive}
                    </label>
                  </div>
                  <ListControls index={index} length={value.items.length} onMove={(f, t) => setValue({ ...value, items: move(value.items, f, t) })} onRemove={(i) => setValue({ ...value, items: value.items.filter((_, x) => x !== i) })} />
                </div>
              );
            })}
            <button
              type="button"
              className={smallButtonClass}
              onClick={() =>
                setValue({
                  ...value,
                  items: [
                    ...value.items,
                    {
                      quoteBn: "", quoteEn: "", nameBn: "", nameEn: "",
                      roleBn: "", roleEn: "", avatar: "",
                      isExample: false, isActive: true,
                    },
                  ],
                })
              }
            >
              {labels.add}
            </button>
          </SectionCard>
        </>
      )}
    </SettingShell>
  );
}

/* ---------------- Shop products banner ---------------- */

function PageBannerSettingForm({
  settingKey,
  defaults,
  save,
  showButton = true,
}: {
  settingKey:
    | "shopProductsBanner"
    | "shopBusinessesBanner"
    | "shopMarketsBanner"
    | "packagesBanner";
  defaults: () => PageBannerSetting;
  save: (value: PageBannerSetting, audience: string) => Promise<unknown>;
  showButton?: boolean;
}) {
  const labels = useLabels();
  return (
    <SettingShell<PageBannerSetting>
      settingKey={settingKey}
      defaults={defaults}
      save={save}
      validate={(value) => {
        if (luminance(value.backgroundColor) < 0.55) return labels.lightOnly;
        if (
          !allFilled([
            value.bn.title, value.bn.subtitle,
            value.en.title, value.en.subtitle,
            ...(showButton ? [value.bn.buttonLabel, value.en.buttonLabel] : []),
          ])
        )
          return labels.required;
        if (!value.images.length || !value.images.every((image) => SRC_OK.test(image.src)))
          return labels.required;
        return null;
      }}
    >
      {(value, setValue, onError) => (
        <>
          <SectionCard title={labels.bgColour}>
            <ColourField
              label={labels.bgColour}
              value={value.backgroundColor}
              onChange={(backgroundColor) => setValue({ ...value, backgroundColor })}
            />
            <div
              aria-hidden="true"
              className="rounded-lg border border-emerald-900/10 px-4 py-6"
              style={{ background: value.backgroundColor }}
            >
              <p className="text-lg font-extrabold text-stone-900">{value.bn.title}</p>
              <p className="mt-1 text-sm text-stone-600">{value.bn.subtitle}</p>
            </div>
            {(["bn", "en"] as const).map((lang) => (
              <div key={lang} className="grid gap-3 sm:grid-cols-2">
                <TextField label={`${labels.title} (${lang === "bn" ? "বাংলা" : "English"})`} value={value[lang].title} onChange={(v) => setValue({ ...value, [lang]: { ...value[lang], title: v } })} />
                {showButton ? (
                  <TextField label={`Button (${lang === "bn" ? "বাংলা" : "English"})`} value={value[lang].buttonLabel} onChange={(v) => setValue({ ...value, [lang]: { ...value[lang], buttonLabel: v } })} />
                ) : null}
                <AreaField label={`${labels.subtitle} (${lang === "bn" ? "বাংলা" : "English"})`} rows={2} value={value[lang].subtitle} onChange={(v) => setValue({ ...value, [lang]: { ...value[lang], subtitle: v } })} />
              </div>
            ))}
          </SectionCard>
          <SectionCard title={labels.sideImage}>
            {value.images.map((image, index) => (
              <div key={index} className="space-y-2 rounded-lg border border-stone-200 bg-white p-2.5">
                <ImageField label={`${labels.sideImage} ${index + 1}`} src={image.src} onError={onError} onChange={(src) => setValue({ ...value, images: value.images.map((im, i) => (i === index ? { ...im, src } : im)) })} />
                <div className="grid gap-2 sm:grid-cols-2">
                  <TextField label={labels.altBn} value={image.altBn} onChange={(v) => setValue({ ...value, images: value.images.map((im, i) => (i === index ? { ...im, altBn: v } : im)) })} />
                  <TextField label={labels.altEn} value={image.altEn} onChange={(v) => setValue({ ...value, images: value.images.map((im, i) => (i === index ? { ...im, altEn: v } : im)) })} />
                </div>
                <ListControls index={index} length={value.images.length} onMove={(f, t) => setValue({ ...value, images: move(value.images, f, t) })} onRemove={(i) => setValue({ ...value, images: value.images.filter((_, x) => x !== i) })} />
              </div>
            ))}
            <button type="button" className={smallButtonClass} onClick={() => setValue({ ...value, images: [...value.images, { src: "", altBn: "", altEn: "" }] })}>
              {labels.add}
            </button>
          </SectionCard>
        </>
      )}
    </SettingShell>
  );
}

export function ProductsBannerSettingForm() {
  return (
    <PageBannerSettingForm
      settingKey="shopProductsBanner"
      defaults={defaultProductsBannerSetting}
      save={(value, audience) => siteSettingsService.saveShopProductsBanner(value, audience)}
    />
  );
}

export function BusinessesBannerSettingForm() {
  return (
    <PageBannerSettingForm
      settingKey="shopBusinessesBanner"
      defaults={defaultBusinessesBannerSetting}
      save={(value, audience) => siteSettingsService.saveShopBusinessesBanner(value, audience)}
    />
  );
}

export function MarketsBannerSettingForm() {
  return (
    <PageBannerSettingForm
      settingKey="shopMarketsBanner"
      defaults={defaultMarketsBannerSetting}
      save={(value, audience) => siteSettingsService.saveShopMarketsBanner(value, audience)}
    />
  );
}

/* ---------------- About page + landing About ---------------- */

const ABOUT_ICONS: AboutJourneyIcon[] = ["store", "cart", "ledger", "users", "ahead"];

export function AboutPageSettingForm() {
  const labels = useLabels();
  const { language } = useLanguage();
  const extra =
    language === "bn"
      ? { eyebrow: "উপরের ছোট লেখা", icon: "আইকন", journey: "যাত্রার ধাপ", landing: "ল্যান্ডিং পেজের About সেকশন", link: "লিংক", linkText: "লিংকের লেখা", linkLoggedIn: "লগইন থাকলে লিংক", linkTextLoggedIn: "লগইন থাকলে লিংকের লেখা" }
      : { eyebrow: "Eyebrow", icon: "Icon", journey: "Journey rows", landing: "Landing About section", link: "Link", linkText: "Link text", linkLoggedIn: "Link when logged in", linkTextLoggedIn: "Link text when logged in" };
  return (
    <SettingShell<AboutPageSetting>
      settingKey="aboutPage"
      defaults={defaultAboutPageSetting}
      save={(value, audience) => siteSettingsService.saveAboutPage(value, audience)}
      validate={(value) => {
        for (const copy of [value.bn, value.en]) {
          if (!allFilled([copy.eyebrow, copy.title, copy.subtitle])) return labels.required;
        }
        if (!value.rows.length || !value.landingPoints.length) return labels.required;
        for (const row of value.rows) {
          if (
            !allFilled([row.titleBn, row.titleEn, row.descriptionBn, row.descriptionEn]) ||
            !SRC_OK.test(row.image)
          )
            return labels.required;
        }
        if (
          !allFilled([
            value.landingBn.title, value.landingBn.description,
            value.landingEn.title, value.landingEn.description,
          ])
        )
          return labels.required;
        for (const point of value.landingPoints) {
          if (
            !allFilled([
              point.titleBn, point.titleEn, point.descriptionBn, point.descriptionEn,
              point.linkLabelBn, point.linkLabelEn,
              point.linkLabelLoggedInBn, point.linkLabelLoggedInEn,
            ]) ||
            !SRC_OK.test(point.href) ||
            !SRC_OK.test(point.hrefLoggedIn)
          )
            return labels.required;
        }
        return null;
      }}
    >
      {(value, setValue, onError) => (
        <>
          <SectionCard title={labels.title}>
            {(["bn", "en"] as const).map((lang) => (
              <div key={lang} className="grid gap-3 sm:grid-cols-2">
                <TextField label={`${extra.eyebrow} (${lang === "bn" ? "বাংলা" : "English"})`} value={value[lang].eyebrow} onChange={(v) => setValue({ ...value, [lang]: { ...value[lang], eyebrow: v } })} />
                <TextField label={`${labels.title} (${lang === "bn" ? "বাংলা" : "English"})`} value={value[lang].title} onChange={(v) => setValue({ ...value, [lang]: { ...value[lang], title: v } })} />
                <AreaField label={`${labels.subtitle} (${lang === "bn" ? "বাংলা" : "English"})`} rows={2} value={value[lang].subtitle} onChange={(v) => setValue({ ...value, [lang]: { ...value[lang], subtitle: v } })} />
              </div>
            ))}
          </SectionCard>
          <SectionCard title={extra.journey}>
            {value.rows.map((row, index) => {
              const patch = (changes: Partial<typeof row>) =>
                setValue({ ...value, rows: value.rows.map((r, i) => (i === index ? { ...r, ...changes } : r)) });
              return (
                <div key={index} className="space-y-2 rounded-lg border border-stone-200 bg-white p-2.5">
                  <label className="block space-y-1.5">
                    <span className={labelClass}>{extra.icon}</span>
                    <select
                      value={row.icon}
                      onChange={(event) => patch({ icon: event.target.value as AboutJourneyIcon })}
                      className="min-h-11 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-600"
                    >
                      {ABOUT_ICONS.map((icon) => (
                        <option key={icon} value={icon}>{icon}</option>
                      ))}
                    </select>
                  </label>
                  <ImageField label={`${labels.sideImage} ${index + 1}`} src={row.image} onError={onError} onChange={(src) => patch({ image: src })} />
                  <div className="grid gap-2 sm:grid-cols-2">
                    <TextField label={`${labels.title} (বাংলা)`} value={row.titleBn} onChange={(v) => patch({ titleBn: v })} />
                    <TextField label={`${labels.title} (English)`} value={row.titleEn} onChange={(v) => patch({ titleEn: v })} />
                    <AreaField label={`${labels.itemText} (বাংলা)`} rows={3} value={row.descriptionBn} onChange={(v) => patch({ descriptionBn: v })} />
                    <AreaField label={`${labels.itemText} (English)`} rows={3} value={row.descriptionEn} onChange={(v) => patch({ descriptionEn: v })} />
                    <TextField label={labels.altBn} value={row.altBn} onChange={(v) => patch({ altBn: v })} />
                    <TextField label={labels.altEn} value={row.altEn} onChange={(v) => patch({ altEn: v })} />
                  </div>
                  <ListControls index={index} length={value.rows.length} onMove={(f, t) => setValue({ ...value, rows: move(value.rows, f, t) })} onRemove={(i) => setValue({ ...value, rows: value.rows.filter((_, x) => x !== i) })} />
                </div>
              );
            })}
            <button
              type="button"
              className={smallButtonClass}
              onClick={() =>
                setValue({
                  ...value,
                  rows: [
                    ...value.rows,
                    { icon: "ahead", titleBn: "", titleEn: "", descriptionBn: "", descriptionEn: "", image: "", altBn: "", altEn: "" },
                  ],
                })
              }
            >
              {labels.add}
            </button>
          </SectionCard>
          <SectionCard title={extra.landing}>
            <div className="grid gap-3 sm:grid-cols-2">
              <TextField label={`${labels.title} (বাংলা)`} value={value.landingBn.title} onChange={(v) => setValue({ ...value, landingBn: { ...value.landingBn, title: v } })} />
              <TextField label={`${labels.title} (English)`} value={value.landingEn.title} onChange={(v) => setValue({ ...value, landingEn: { ...value.landingEn, title: v } })} />
              <AreaField label={`${labels.subtitle} (বাংলা)`} rows={2} value={value.landingBn.description} onChange={(v) => setValue({ ...value, landingBn: { ...value.landingBn, description: v } })} />
              <AreaField label={`${labels.subtitle} (English)`} rows={2} value={value.landingEn.description} onChange={(v) => setValue({ ...value, landingEn: { ...value.landingEn, description: v } })} />
            </div>
            {value.landingPoints.map((point, index) => {
              const patch = (changes: Partial<typeof point>) =>
                setValue({ ...value, landingPoints: value.landingPoints.map((pt, i) => (i === index ? { ...pt, ...changes } : pt)) });
              return (
                <div key={index} className="space-y-2 rounded-lg border border-stone-200 bg-white p-2.5">
                  <div className="grid gap-2 sm:grid-cols-2">
                    <TextField label={`${labels.itemTitle} (বাংলা)`} value={point.titleBn} onChange={(v) => patch({ titleBn: v })} />
                    <TextField label={`${labels.itemTitle} (English)`} value={point.titleEn} onChange={(v) => patch({ titleEn: v })} />
                    <AreaField label={`${labels.itemText} (বাংলা)`} rows={2} value={point.descriptionBn} onChange={(v) => patch({ descriptionBn: v })} />
                    <AreaField label={`${labels.itemText} (English)`} rows={2} value={point.descriptionEn} onChange={(v) => patch({ descriptionEn: v })} />
                    <TextField label={extra.link} value={point.href} onChange={(v) => patch({ href: v })} />
                    <TextField label={extra.linkLoggedIn} value={point.hrefLoggedIn} onChange={(v) => patch({ hrefLoggedIn: v })} />
                    <TextField label={`${extra.linkText} (বাংলা)`} value={point.linkLabelBn} onChange={(v) => patch({ linkLabelBn: v })} />
                    <TextField label={`${extra.linkText} (English)`} value={point.linkLabelEn} onChange={(v) => patch({ linkLabelEn: v })} />
                    <TextField label={`${extra.linkTextLoggedIn} (বাংলা)`} value={point.linkLabelLoggedInBn} onChange={(v) => patch({ linkLabelLoggedInBn: v })} />
                    <TextField label={`${extra.linkTextLoggedIn} (English)`} value={point.linkLabelLoggedInEn} onChange={(v) => patch({ linkLabelLoggedInEn: v })} />
                  </div>
                  <ListControls index={index} length={value.landingPoints.length} onMove={(f, t) => setValue({ ...value, landingPoints: move(value.landingPoints, f, t) })} onRemove={(i) => setValue({ ...value, landingPoints: value.landingPoints.filter((_, x) => x !== i) })} />
                </div>
              );
            })}
            <button
              type="button"
              className={smallButtonClass}
              onClick={() =>
                setValue({
                  ...value,
                  landingPoints: [
                    ...value.landingPoints,
                    {
                      titleBn: "", titleEn: "", descriptionBn: "", descriptionEn: "",
                      href: "/login", linkLabelBn: "", linkLabelEn: "",
                      hrefLoggedIn: "/dashboard", linkLabelLoggedInBn: "", linkLabelLoggedInEn: "",
                    },
                  ],
                })
              }
            >
              {labels.add}
            </button>
          </SectionCard>
        </>
      )}
    </SettingShell>
  );
}

export function PackagesBannerSettingForm() {
  return (
    <PageBannerSettingForm
      settingKey="packagesBanner"
      defaults={defaultPackagesBannerSetting}
      save={(value, audience) => siteSettingsService.savePackagesBanner(value, audience)}
      showButton={false}
    />
  );
}

/* ---------------- Contact banner ---------------- */

export function ContactBannerSettingForm() {
  const labels = useLabels();
  return (
    <SettingShell<ContactBannerSetting>
      settingKey="contactBanner"
      defaults={defaultContactBannerSetting}
      save={(value, audience) => siteSettingsService.saveContactBanner(value, audience)}
      validate={(value) => {
        if (!allFilled([value.bn.title, value.en.title])) return labels.required;
        if (!SRC_OK.test(value.image)) return labels.required;
        return null;
      }}
    >
      {(value, setValue, onError) => (
        <SectionCard title={labels.bgImages}>
          <ImageField label={labels.bgImages} src={value.image} onError={onError} onChange={(src) => setValue({ ...value, image: src })} />
          <div className="grid gap-3 sm:grid-cols-2">
            <TextField label={`${labels.title} (বাংলা)`} value={value.bn.title} onChange={(v) => setValue({ ...value, bn: { ...value.bn, title: v } })} />
            <TextField label={`${labels.title} (English)`} value={value.en.title} onChange={(v) => setValue({ ...value, en: { ...value.en, title: v } })} />
            <AreaField label={`${labels.subtitle} (বাংলা)`} rows={2} value={value.bn.subtitle} onChange={(v) => setValue({ ...value, bn: { ...value.bn, subtitle: v } })} />
            <AreaField label={`${labels.subtitle} (English)`} rows={2} value={value.en.subtitle} onChange={(v) => setValue({ ...value, en: { ...value.en, subtitle: v } })} />
            <TextField label={labels.altBn} value={value.altBn} onChange={(v) => setValue({ ...value, altBn: v })} />
            <TextField label={labels.altEn} value={value.altEn} onChange={(v) => setValue({ ...value, altEn: v })} />
          </div>
        </SectionCard>
      )}
    </SettingShell>
  );
}

/* ---------------- Logo & contact info ---------------- */

export function LogoContactSettingForm() {
  const labels = useLabels();
  const { language } = useLanguage();
  const extra =
    language === "bn"
      ? { navbarLogo: "ন্যাভবার লোগো (ছবি)", footerLogo: "ফুটার লোগো (ছবি)", same: "ফুটারে ন্যাভবারের লোগোই ব্যবহার করুন", email: "ইমেইল", phones: "ফোন নম্বর", address: "ঠিকানা / লোকেশন" }
      : { navbarLogo: "Navbar logo (image)", footerLogo: "Footer logo (image)", same: "Use the navbar logo in the footer", email: "Email", phones: "Phone numbers", address: "Address / location" };
  return (
    <SettingShell<LogoContactSetting>
      settingKey="logoContact"
      defaults={defaultLogoContactSetting}
      save={(value, audience) => siteSettingsService.saveLogoContact(value, audience)}
      validate={(value) => {
        if (!SRC_OK.test(value.navbarLogo)) return labels.required;
        if (!value.footerSameAsNavbar && value.footerLogo && !SRC_OK.test(value.footerLogo))
          return labels.required;
        if (value.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value.email))
          return labels.required;
        for (const url of Object.values(value.socials)) {
          if (url && !/^https?:\/\//.test(url)) return labels.required;
        }
        return null;
      }}
    >
      {(value, setValue, onError) => (
        <>
          <SectionCard title={extra.navbarLogo}>
            <ImageField label={extra.navbarLogo} src={value.navbarLogo} onError={onError} onChange={(src) => setValue({ ...value, navbarLogo: src })} />
            <label className="flex items-center gap-2 text-xs font-semibold text-stone-700 sm:text-sm">
              <input
                type="checkbox"
                checked={value.footerSameAsNavbar}
                onChange={(event) => setValue({ ...value, footerSameAsNavbar: event.target.checked })}
                className="accent-emerald-600"
              />
              {extra.same}
            </label>
            {!value.footerSameAsNavbar ? (
              <ImageField label={extra.footerLogo} src={value.footerLogo} onError={onError} onChange={(src) => setValue({ ...value, footerLogo: src })} />
            ) : null}
          </SectionCard>
          <SectionCard title={extra.email}>
            <div className="grid gap-3 sm:grid-cols-2">
              <TextField label={extra.email} value={value.email} onChange={(v) => setValue({ ...value, email: v })} />
              <TextField label={`${extra.address} (বাংলা)`} value={value.addressBn} onChange={(v) => setValue({ ...value, addressBn: v })} />
              <TextField label={`${extra.address} (English)`} value={value.addressEn} onChange={(v) => setValue({ ...value, addressEn: v })} />
            </div>
            <span className={labelClass}>{extra.phones}</span>
            {value.phones.map((phone, index) => (
              <div key={index} className="flex items-end gap-2">
                <div className="min-w-0 flex-1">
                  <TextField label={`${extra.phones} ${index + 1}`} value={phone} onChange={(v) => setValue({ ...value, phones: value.phones.map((ph, i) => (i === index ? v : ph)) })} />
                </div>
                <button type="button" className={smallButtonClass} onClick={() => setValue({ ...value, phones: value.phones.filter((_, i) => i !== index) })}>
                  {labels.remove}
                </button>
              </div>
            ))}
            {value.phones.length < 3 ? (
              <button type="button" className={smallButtonClass} onClick={() => setValue({ ...value, phones: [...value.phones, ""] })}>
                {labels.add}
              </button>
            ) : null}
            <div className="grid gap-3 sm:grid-cols-3">
              {(["facebook", "instagram", "twitter"] as const).map((name) => (
                <TextField
                  key={name}
                  label={`${name[0].toUpperCase()}${name.slice(1)} URL`}
                  value={value.socials[name]}
                  onChange={(v) => setValue({ ...value, socials: { ...value.socials, [name]: v } })}
                />
              ))}
            </div>
          </SectionCard>
        </>
      )}
    </SettingShell>
  );
}

/* ---------------- Footer ---------------- */

export function FooterSettingForm() {
  const labels = useLabels();
  const { language } = useLanguage();
  const extra =
    language === "bn"
      ? { type: "ব্যাকগ্রাউন্ডের ধরন", colour: "রঙ", image: "ছবি", blur: "ঝাপসা (blur) — 0 মানে ঝাপসা নেই", quick: "দ্রুত লিংকের শিরোনাম", dash: "ড্যাশবোর্ড শিরোনাম", note: "নিচের নোট", links: "ড্যাশবোর্ড লিংক" }
      : { type: "Background type", colour: "Colour", image: "Image", blur: "Blur — 0 means no blur", quick: "Quick links title", dash: "Dashboard title", note: "Bottom note", links: "Dashboard links" };
  return (
    <SettingShell<FooterSetting>
      settingKey="footer"
      defaults={defaultFooterSetting}
      save={(value, audience) => siteSettingsService.saveFooter(value, audience)}
      validate={(value) => {
        if (luminance(value.backgroundColor) < 0.55) return labels.lightOnly;
        if (value.backgroundType === "image" && !SRC_OK.test(value.backgroundImage))
          return labels.required;
        if (value.bottomImage && !SRC_OK.test(value.bottomImage)) return labels.required;
        for (const copy of [value.bn, value.en]) {
          if (!allFilled([copy.description, copy.quickLinksTitle, copy.dashboardTitle, copy.note]))
            return labels.required;
        }
        if (!value.dashboardLinks.length) return labels.required;
        for (const link of value.dashboardLinks) {
          if (!allFilled([link.labelBn, link.labelEn]) || !SRC_OK.test(link.href))
            return labels.required;
        }
        return null;
      }}
    >
      {(value, setValue, onError) => (
        <>
          <SectionCard title={extra.type}>
            <div className="flex flex-wrap gap-2">
              {(["colour", "image"] as const).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setValue({ ...value, backgroundType: type })}
                  className={
                    value.backgroundType === type
                      ? "min-h-11 rounded-lg bg-gradient-to-r from-emerald-700 to-teal-600 px-4 py-2 text-sm font-bold text-white shadow-sm"
                      : "min-h-11 rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-semibold text-stone-700"
                  }
                >
                  {type === "colour" ? extra.colour : extra.image}
                </button>
              ))}
            </div>
            {value.backgroundType === "colour" ? (
              <ColourField
                label={labels.bgColour}
                value={value.backgroundColor}
                onChange={(backgroundColor) => setValue({ ...value, backgroundColor })}
              />
            ) : (
              <>
                <ImageField label={labels.bgImages} src={value.backgroundImage} onError={onError} onChange={(src) => setValue({ ...value, backgroundImage: src })} />
                <label className="block space-y-1.5">
                  <span className={labelClass}>
                    {extra.blur}: {value.backgroundBlurPx}px
                  </span>
                  <span className="flex items-center gap-3">
                    <input
                      type="range"
                      min={0}
                      max={40}
                      step={1}
                      value={value.backgroundBlurPx}
                      onChange={(event) => setValue({ ...value, backgroundBlurPx: Number(event.target.value) })}
                      className="min-w-0 flex-1 accent-emerald-600"
                    />
                    <input
                      type="number"
                      min={0}
                      max={40}
                      value={value.backgroundBlurPx}
                      onChange={(event) =>
                        setValue({
                          ...value,
                          backgroundBlurPx: Math.min(40, Math.max(0, Number(event.target.value) || 0)),
                        })
                      }
                      className="w-20 rounded-lg border border-stone-300 bg-white px-2 py-1.5 text-sm"
                    />
                  </span>
                </label>
              </>
            )}
            <div
              aria-hidden="true"
              className="relative h-28 overflow-hidden rounded-lg border border-emerald-900/10"
              style={
                value.backgroundType === "colour"
                  ? { background: value.backgroundColor }
                  : undefined
              }
            >
              {value.backgroundType === "image" && SRC_OK.test(value.backgroundImage) ? (
                <>
                  <Image
                    src={value.backgroundImage}
                    alt=""
                    fill
                    unoptimized
                    sizes="640px"
                    className="scale-110 object-cover"
                    style={{ filter: `blur(${value.backgroundBlurPx}px)` }}
                  />
                  <div className="absolute inset-0 bg-white/75" />
                </>
              ) : null}
              <span className="absolute inset-0 flex items-center justify-center px-4 text-center text-sm font-semibold text-stone-800">
                {value.bn.description}
              </span>
            </div>
          </SectionCard>
          <SectionCard title={labels.title}>
            {(["bn", "en"] as const).map((lang) => (
              <div key={lang} className="grid gap-3 sm:grid-cols-2">
                <AreaField label={`${labels.subtitle} (${lang === "bn" ? "বাংলা" : "English"})`} rows={2} value={value[lang].description} onChange={(v) => setValue({ ...value, [lang]: { ...value[lang], description: v } })} />
                <TextField label={`${extra.note} (${lang === "bn" ? "বাংলা" : "English"})`} value={value[lang].note} onChange={(v) => setValue({ ...value, [lang]: { ...value[lang], note: v } })} />
                <TextField label={`${extra.quick} (${lang === "bn" ? "বাংলা" : "English"})`} value={value[lang].quickLinksTitle} onChange={(v) => setValue({ ...value, [lang]: { ...value[lang], quickLinksTitle: v } })} />
                <TextField label={`${extra.dash} (${lang === "bn" ? "বাংলা" : "English"})`} value={value[lang].dashboardTitle} onChange={(v) => setValue({ ...value, [lang]: { ...value[lang], dashboardTitle: v } })} />
              </div>
            ))}
            <span className={labelClass}>{extra.links}</span>
            {value.dashboardLinks.map((link, index) => (
              <div key={index} className="space-y-2 rounded-lg border border-stone-200 bg-white p-2.5">
                <div className="grid gap-2 sm:grid-cols-3">
                  <TextField label={`${labels.itemTitle} (বাংলা)`} value={link.labelBn} onChange={(v) => setValue({ ...value, dashboardLinks: value.dashboardLinks.map((l, i) => (i === index ? { ...l, labelBn: v } : l)) })} />
                  <TextField label={`${labels.itemTitle} (English)`} value={link.labelEn} onChange={(v) => setValue({ ...value, dashboardLinks: value.dashboardLinks.map((l, i) => (i === index ? { ...l, labelEn: v } : l)) })} />
                  <TextField label="Link" value={link.href} onChange={(v) => setValue({ ...value, dashboardLinks: value.dashboardLinks.map((l, i) => (i === index ? { ...l, href: v } : l)) })} />
                </div>
                <ListControls index={index} length={value.dashboardLinks.length} onMove={(f, t) => setValue({ ...value, dashboardLinks: move(value.dashboardLinks, f, t) })} onRemove={(i) => setValue({ ...value, dashboardLinks: value.dashboardLinks.filter((_, x) => x !== i) })} />
              </div>
            ))}
            <button type="button" className={smallButtonClass} onClick={() => setValue({ ...value, dashboardLinks: [...value.dashboardLinks, { labelBn: "", labelEn: "", href: "/dashboard" }] })}>
              {labels.add}
            </button>
          </SectionCard>
          <SectionCard title={language === "bn" ? "ফুটারের নিচের ছবি" : "Footer bottom image"}>
            <ImageField
              label={language === "bn" ? "ফুটারের নিচের ছবি" : "Footer bottom image"}
              src={value.bottomImage}
              onError={onError}
              onChange={(src) => setValue({ ...value, bottomImage: src })}
            />
            <div className="grid gap-3 sm:grid-cols-2">
              <TextField label={labels.altBn} value={value.bottomImageAltBn} onChange={(v) => setValue({ ...value, bottomImageAltBn: v })} />
              <TextField label={labels.altEn} value={value.bottomImageAltEn} onChange={(v) => setValue({ ...value, bottomImageAltEn: v })} />
            </div>
            <label className="flex items-center gap-2 text-xs font-semibold text-stone-700 sm:text-sm">
              <input
                type="checkbox"
                checked={value.showBottomImage}
                onChange={(event) => setValue({ ...value, showBottomImage: event.target.checked })}
                className="accent-emerald-600"
              />
              {language === "bn" ? "ছবিটি দেখান" : "Show the image"}
            </label>
          </SectionCard>
        </>
      )}
    </SettingShell>
  );
}
