"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";

import { dictionaries, type Dictionary } from "@/lib/i18n/dictionary";
import type { Language } from "@/types/i18n";

/**
 * Global language state (বাংলা / English).
 * Default Bangla. The choice persists in localStorage + a cookie so it
 * survives reloads and navigation, and <html lang> follows it.
 * Server render + first client render use Bangla (no hydration
 * mismatch); a saved English choice applies right after mount.
 */
export const LANGUAGE_STORAGE_KEY = "bechakena-language";
const LANGUAGE_COOKIE = "bechakena-language";

const banglaDigits = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

/** Digits in the active language: ১২৩ for Bangla, 123 for English. */
export function localizeNumber(value: number, language: Language): string {
  if (language === "en") return String(value);
  return String(value).replace(/\d/g, (digit) => banglaDigits[Number(digit)]);
}

function isLanguage(value: string | null | undefined): value is Language {
  return value === "bn" || value === "en";
}

function readSavedLanguage(): Language | null {
  try {
    const stored = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (isLanguage(stored)) return stored;
  } catch {
    // Storage may be unavailable (private mode) — fall through to cookie.
  }
  const cookie = document.cookie
    .split("; ")
    .find((entry) => entry.startsWith(`${LANGUAGE_COOKIE}=`))
    ?.split("=")[1];
  return isLanguage(cookie) ? cookie : null;
}

interface LanguageContextValue {
  language: Language;
  setLanguage: (language: Language) => void;
  toggleLanguage: () => void;
  /** UI strings for the active language. */
  t: Dictionary;
  /** Number with digits in the active language. */
  formatNumber: (value: number) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

/**
 * External store over localStorage/cookie. Server snapshot is Bangla
 * (hydration-safe); the client snapshot reads the saved choice.
 */
let currentLanguage: Language | null = null;
const languageListeners = new Set<() => void>();

function subscribeToLanguage(onChange: () => void): () => void {
  languageListeners.add(onChange);
  const onStorage = () => {
    currentLanguage = readSavedLanguage() ?? "bn";
    onChange();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    languageListeners.delete(onChange);
    window.removeEventListener("storage", onStorage);
  };
}

function getLanguageSnapshot(): Language {
  currentLanguage ??= readSavedLanguage() ?? "bn";
  return currentLanguage;
}

function getServerLanguageSnapshot(): Language {
  return "bn";
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const language = useSyncExternalStore(
    subscribeToLanguage,
    getLanguageSnapshot,
    getServerLanguageSnapshot,
  );

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const setLanguage = useCallback((next: Language) => {
    currentLanguage = next;
    try {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, next);
    } catch {
      // Cookie below still persists the choice.
    }
    document.cookie = `${LANGUAGE_COOKIE}=${next}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
    languageListeners.forEach((listener) => listener());
  }, []);

  const value = useMemo<LanguageContextValue>(
    () => ({
      language,
      setLanguage,
      toggleLanguage: () => setLanguage(language === "bn" ? "en" : "bn"),
      t: dictionaries[language],
      formatNumber: (input) => localizeNumber(input, language),
    }),
    [language, setLanguage],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("useLanguage must be used within LanguageProvider");
  return context;
}
