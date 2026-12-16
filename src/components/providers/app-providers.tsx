"use client";

import type { ReactNode } from "react";

import { AuthProvider } from "@/lib/auth/auth-context";
import { LanguageProvider } from "@/lib/i18n/language-context";
import { ToastProvider } from "@/lib/toast/toast-context";

import { QueryProvider } from "./query-provider";
import { PreferencesApplier } from "@/components/settings/personal-settings";
import { ScrollManager } from "./scroll-manager";

/**
 * Single place for every global provider (query cache, auth session,
 * offline sync, realtime socket). Add new providers here only.
 */
export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <QueryProvider>
      <LanguageProvider>
        <ToastProvider>
          <AuthProvider><PreferencesApplier /><ScrollManager />{children}</AuthProvider>
        </ToastProvider>
      </LanguageProvider>
    </QueryProvider>
  );
}
