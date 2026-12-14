import { PUBLIC_ROLES, type PublicRole } from "@/lib/constants/roles";
import { routes } from "@/lib/constants/routes";

/**
 * Auth return-path helpers (user rule, 2026-12-14): the create
 * buttons on the /products, /businesses and /markets hero/banner
 * sections redirect to a create form; a logged-out visitor first
 * goes to ব্যবসায়ী login/register and must land back on that form
 * afterwards. The destination travels as ?role=SHOPKEEPER&next=<path>
 * and is honoured by the login/register forms after a successful
 * auth. One shared helper so every entry point builds/validates the
 * same way — the next path is only ever an internal path, never an
 * external URL (open-redirect guard).
 */

/** A safe internal return path, or undefined when missing/unsafe. */
export function safeNextPath(value: string | null | undefined): string | undefined {
  if (!value) return undefined;
  // Internal absolute path only: no protocol, no protocol-relative
  // "//host", no backslash tricks, no auth pages (would loop).
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\")) {
    return undefined;
  }
  if (
    value === routes.auth.login ||
    value === routes.auth.register ||
    value.startsWith(`${routes.auth.login}?`) ||
    value.startsWith(`${routes.auth.register}?`)
  ) {
    return undefined;
  }
  return value;
}

/** A public role from a query value (ক্রেতা/ব্যবসায়ী/কর্মচারী), else undefined. */
export function publicRoleFromQuery(value: string | null | undefined): PublicRole | undefined {
  return (PUBLIC_ROLES as readonly string[]).includes(value ?? "")
    ? (value as PublicRole)
    : undefined;
}

/** /login or /register href with the role preselected + return path. */
export function authHref(page: "login" | "register", role: PublicRole, next?: string): string {
  const params = new URLSearchParams({ role });
  const safeNext = safeNextPath(next);
  if (safeNext) params.set("next", safeNext);
  const base = page === "login" ? routes.auth.login : routes.auth.register;
  return `${base}?${params.toString()}`;
}
