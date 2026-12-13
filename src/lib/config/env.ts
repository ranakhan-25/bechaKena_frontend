import { z } from "zod";

/**
 * Public environment variables, validated once at startup.
 * Server-only secrets must never be added here.
 */
const envSchema = z.object({
  NEXT_PUBLIC_API_URL: z.url().default("http://localhost:5000/api/v1"),
  NEXT_PUBLIC_SITE_URL: z.url().default("http://localhost:3000"),
  /**
   * Auth mode: "local" = temporary frontend-only check mode (accounts in
   * browser localStorage, see lib/auth/local-auth.ts) so register/login
   * -> dashboard can be tested before backend auth exists. "api" = real
   * backend auth (httpOnly cookie). Default is api now that backend
   * auth exists; local is an explicit dev-only fallback and must
   * never ship to production.
   */
  NEXT_PUBLIC_AUTH_MODE: z.enum(["local", "api"]).default("api"),
});

export const env = envSchema.parse({
  NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
  NEXT_PUBLIC_AUTH_MODE: process.env.NEXT_PUBLIC_AUTH_MODE,
});

/** True while the temporary frontend-only auth check mode is active. */
export const isLocalAuthMode = env.NEXT_PUBLIC_AUTH_MODE === "local";
