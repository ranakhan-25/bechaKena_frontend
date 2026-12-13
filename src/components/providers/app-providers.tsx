"use client";

import type { ReactNode } from "react";

import { AuthProvider } from "@/lib/auth/auth-context";
import { LanguageProvider } from "@/lib/i18n/language-context";
import { ToastProvider } from "@/lib/toast/toast-context";

import { QueryProvider } from "./query-provider";

/**
 * Single place for every global provider (query cache, auth session,
 * offline sync, realtime socket). Add new providers here only.
 */
export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <QueryProvider>
      <LanguageProvider>
        <ToastProvider>
          <AuthProvider>{children}</AuthProvider>
        </ToastProvider>
      </LanguageProvider>
    </QueryProvider>
  );
}
