"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";

import { useAuth } from "@/lib/auth/auth-context";
import { homeRouteForRole } from "@/lib/auth/session";
import type { Role } from "@/lib/constants/roles";
import { routes } from "@/lib/constants/routes";
import { useLanguage } from "@/lib/i18n/language-context";
import { useToast } from "@/lib/toast/toast-context";

/**
 * Route guard for pages that need a logged-in user (dashboards,
 * settings, notifications). No session -> /login with a popup;
 * wrong role's dashboard -> own dashboard with a popup. This is UX
 * only — real authorization stays on the backend per API.
 * In local check mode the session comes from localStorage, so the
 * guard behaves the same way it will with backend auth.
 */
export function AuthGuard({
  allowedRoles,
  children,
}: {
  /** Omit to allow any logged-in role. */
  allowedRoles?: Role[];
  children: ReactNode;
}) {
  const { user, isLoading } = useAuth();
  const { t } = useLanguage();
  const toast = useToast();
  const router = useRouter();
  const notifiedRef = useRef(false);

  const allowed = Boolean(user && (!allowedRoles || allowedRoles.includes(user.role)));

  useEffect(() => {
    if (isLoading || allowed) return;
    if (!notifiedRef.current) {
      notifiedRef.current = true;
      toast.info(user ? t.authForm.wrongDashboard : t.authForm.loginRequired);
    }
    router.replace(user ? homeRouteForRole(user.role) : routes.auth.login);
  }, [allowed, isLoading, router, t, toast, user]);

  if (isLoading || !allowed) {
    return <p className="py-12 text-center text-stone-500">{t.common.loading}</p>;
  }
  return <>{children}</>;
}
