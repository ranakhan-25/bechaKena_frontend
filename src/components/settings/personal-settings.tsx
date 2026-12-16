"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { CentreModal } from "@/components/ui/centre-modal";
import { api } from "@/lib/api/client";
import { useAuth } from "@/lib/auth/auth-context";
import { useLanguage } from "@/lib/i18n/language-context";

/**
 * Personal settings (user rule, 2026-12-16): every logged-in user
 * changes ONLY their own UI font/size/accent. Saved per-user in
 * DB, applied instantly via CSS variables. Site content/logo/CMS
 * can never be changed here (Admin Settings stays admin-only).
 */
export interface UiPreferences { font: string; fontSize: string; accent: string }

export const FONT_STACKS: Record<string, string> = {
  default: 'ui-sans-serif, system-ui, "Nirmala UI", sans-serif',
  "hind-siliguri": '"Hind Siliguri", "Nirmala UI", sans-serif',
  "noto-sans-bengali": '"Noto Sans Bengali", "Nirmala UI", sans-serif',
  "baloo-da-2": '"Baloo Da 2", "Nirmala UI", sans-serif',
};
export const ACCENTS: Record<string, string> = {
  emerald: "#059669", teal: "#0d9488", blue: "#2563eb",
  amber: "#d97706", rose: "#e11d48", violet: "#7c3aed",
};

export function applyPreferences(prefs: UiPreferences) {
  const root = document.documentElement;
  root.style.setProperty("--font-sans", FONT_STACKS[prefs.font] ?? FONT_STACKS.default);
  root.style.setProperty("--bk-accent", ACCENTS[prefs.accent] ?? ACCENTS.emerald);
  root.style.fontSize = prefs.fontSize === "small" ? "14px"
    : prefs.fontSize === "large" ? "18px" : "16px";
  root.dataset.bkAccent = prefs.accent;
}

/** Loads + applies own preferences on every page when logged in. */
export function PreferencesApplier() {
  const { user } = useAuth();
  const { data } = useQuery({
    queryKey: ["ui-preferences", user?.id],
    queryFn: () => api.get<UiPreferences>("/auth/preferences"),
    enabled: Boolean(user), retry: false, staleTime: 60_000,
  });
  useEffect(() => {
    if (data) applyPreferences(data);
  }, [data]);
  return null;
}

export function PersonalSettingsPage() {
  const { t } = useLanguage();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [saved, setSaved] = useState(false);
  const { data } = useQuery({
    queryKey: ["ui-preferences", user?.id],
    queryFn: () => api.get<UiPreferences>("/auth/preferences"),
    enabled: Boolean(user), retry: false,
  });
  const [draft, setDraft] = useState<UiPreferences | null>(null);
  const prefs = draft ?? data ?? { font: "default", fontSize: "normal", accent: "emerald" };

  const update = async (next: UiPreferences) => {
    setDraft(next);
    applyPreferences(next);
    await api.patch<UiPreferences>("/auth/preferences", next).catch(() => undefined);
    await queryClient.invalidateQueries({ queryKey: ["ui-preferences"] });
    setSaved(true);
  };
  const reset = () => update({ font: "default", fontSize: "normal", accent: "emerald" });

  const fonts = [
    { key: "default", label: "Default (Nirmala UI)" },
    { key: "hind-siliguri", label: "Hind Siliguri" },
    { key: "noto-sans-bengali", label: "Noto Sans Bengali" },
    { key: "baloo-da-2", label: "Baloo Da 2" },
  ];
  const sizes = [
    { key: "small", label: t.compareBuy.fontSmall },
    { key: "normal", label: t.compareBuy.fontNormal },
    { key: "large", label: t.compareBuy.fontLarge },
  ];
  return (
    <div className="mx-auto w-full max-w-3xl">
      {/* eslint-disable-next-line @next/next/no-page-custom-font */}
      <link rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Baloo+Da+2:wght@400;700&family=Hind+Siliguri:wght@400;600;700&family=Noto+Sans+Bengali:wght@400;600;700&display=swap" />
      <section className="rounded-lg border border-emerald-900/10 bg-white p-4 shadow-sm sm:p-6">
        <h2 className="text-base font-extrabold text-stone-900 sm:text-xl">🎨 {t.compareBuy.personalSettings}</h2>
        <p className="mt-1 text-sm text-stone-600">{t.compareBuy.personalSettingsBody}</p>

        <h3 className="mt-5 text-sm font-bold text-stone-800">{t.compareBuy.fontLabel}</h3>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {fonts.map((font) => (
            <button key={font.key} type="button"
              onClick={() => update({ ...prefs, font: font.key })}
              style={{ fontFamily: FONT_STACKS[font.key] }}
              className={prefs.font === font.key
                ? "rounded-lg border-2 border-emerald-600 bg-emerald-50 px-3 py-2.5 text-left text-sm font-bold text-emerald-900"
                : "rounded-lg border border-stone-200 bg-white px-3 py-2.5 text-left text-sm font-semibold text-stone-700 transition hover:bg-emerald-50"}>
              {font.label} — বেচাকেনা ১২৩
            </button>
          ))}
        </div>

        <h3 className="mt-5 text-sm font-bold text-stone-800">{t.compareBuy.fontSizeLabel}</h3>
        <div className="mt-2 flex flex-wrap gap-2">
          {sizes.map((size) => (
            <button key={size.key} type="button"
              onClick={() => update({ ...prefs, fontSize: size.key })}
              className={prefs.fontSize === size.key
                ? "rounded-lg bg-gradient-to-r from-emerald-600 to-teal-600 px-4 py-2 text-sm font-bold text-white shadow"
                : "rounded-lg border border-stone-200 bg-white px-4 py-2 text-sm font-semibold text-stone-700 transition hover:bg-emerald-50"}>
              {size.label}
            </button>
          ))}
        </div>

        <h3 className="mt-5 text-sm font-bold text-stone-800">{t.compareBuy.accentLabel}</h3>
        <div className="mt-2 flex flex-wrap gap-2">
          {Object.entries(ACCENTS).map(([key, colour]) => (
            <button key={key} type="button" aria-label={key}
              onClick={() => update({ ...prefs, accent: key })}
              style={{ background: colour }}
              className={prefs.accent === key
                ? "h-10 w-10 rounded-full ring-4 ring-stone-900/30"
                : "h-10 w-10 rounded-full ring-1 ring-stone-300 transition hover:scale-110"} />
          ))}
        </div>

        <div className="mt-6 rounded-lg border border-stone-200 bg-gradient-to-br from-white to-emerald-50 p-4"
          style={{ fontFamily: FONT_STACKS[prefs.font] }}>
          <p className="text-xs font-bold uppercase tracking-wide text-stone-500">{t.compareBuy.preview}</p>
          <p className="mt-1 text-lg font-extrabold" style={{ color: ACCENTS[prefs.accent] }}>
            বেচাকেনা — আপনার ব্যবসা, আপনার হিসাব
          </p>
          <p className="text-sm text-stone-700">মূল্য: ৳১,২৫০ · পণ্য · ব্যবসা · মার্কেট</p>
          <span className="mt-2 inline-block rounded-lg px-4 py-2 text-sm font-bold text-white"
            style={{ background: ACCENTS[prefs.accent] }}>
            {t.compareBuy.buyNow}
          </span>
        </div>

        <button type="button" onClick={reset}
          className="mt-4 rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-bold text-stone-700 transition hover:bg-stone-50">
          ↺ {t.compareBuy.resetDefault}
        </button>
      </section>
      <CentreModal open={saved} kind="success"
        title={t.compareBuy.personalSettings} message={t.compareBuy.saved}
        onClose={() => setSaved(false)}
        actions={[{ label: t.createForms.modalOk, primary: true, onClick: () => setSaved(false) }]} />
    </div>
  );
}
