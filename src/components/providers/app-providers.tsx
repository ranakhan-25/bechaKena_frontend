"use client";

import type { ReactNode } from "react";

import { QueryProvider } from "./query-provider";

/**
 * Single place for every global provider (query cache, auth session,
 * offline sync, realtime socket). Add new providers here only.
 */
export function AppProviders({ children }: { children: ReactNode }) {
  return <QueryProvider>{children}</QueryProvider>;
}
