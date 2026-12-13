"use client";

import { useState } from "react";

import { authApi } from "@/lib/api/auth";
import { isLocalAuthMode } from "@/lib/config/env";
import { useLanguage } from "@/lib/i18n/language-context";
import { useToast } from "@/lib/toast/toast-context";
import type { RegisterableRole } from "@/types/auth";

/** Official multicolour Google "G" mark. */
function GoogleMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 shrink-0">
      <path
        fill="#4285F4"
        d="M23.5 12.27c0-.85-.08-1.66-.22-2.45H12v4.64h6.45a5.52 5.52 0 0 1-2.4 3.58v2.97h3.88c2.27-2.09 3.57-5.17 3.57-8.74Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.96-1.07 7.94-2.91l-3.88-2.97c-1.08.72-2.45 1.15-4.06 1.15-3.12 0-5.76-2.11-6.7-4.94H1.29v3.07A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.3 14.33a7.2 7.2 0 0 1 0-4.66V6.6H1.29a12 12 0 0 0 0 10.8l4.01-3.07Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.73c1.76 0 3.34.6 4.58 1.8l3.44-3.44A11.98 11.98 0 0 0 12 0 12 12 0 0 0 1.29 6.6l4.01 3.07C6.24 6.84 8.88 4.73 12 4.73Z"
      />
    </svg>
  );
}

/**
 * "Sign in with Google" — shared by the login and registration pages
 * (Google covers both sign-in and registration; on registration the
 * selected role travels as ?role= so the backend creates the right
 * account type).
 *
 * Backend contract: GET /auth/google[?role=CUSTOMER|SHOPKEEPER|EMPLOYEE] answers
 * with a redirect to Google's consent screen; the callback sets the
 * httpOnly session cookie and redirects back to the frontend.
 *
 * Honest behaviour today: the backend Google OAuth is not built yet, so
 * clicking first probes the endpoint. Only a real redirect response
 * sends the browser there; anything else (backend down, endpoint
 * missing) shows the server-unreachable popup instead of stranding
 * the user on a browser error page. No fake success, ever.
 */
export function GoogleAuthButton({
  role,
  roleSelectId,
  onMissingRole,
}: {
  /** ""/undefined = not selected yet; Google must not proceed then. */
  role?: RegisterableRole | "";
  /** DOM id of the role select to focus/highlight when role is missing. */
  roleSelectId?: string;
  /** Lets the form show its inline role error too. */
  onMissingRole?: () => void;
}) {
  const { t } = useLanguage();
  const toast = useToast();
  const [connecting, setConnecting] = useState(false);

  const startGoogle = async () => {
    if (!role) {
      // User rule: select ক্রেতা/ব্যবসায়ী/কর্মচারী BEFORE Google proceeds.
      toast.error(t.authForm.selectRoleFirst);
      onMissingRole?.();
      const select = roleSelectId ? document.getElementById(roleSelectId) : null;
      select?.scrollIntoView({ behavior: "smooth", block: "center" });
      select?.focus();
      return;
    }
    if (isLocalAuthMode) {
      // Check mode has no backend, so Google cannot run — say so
      // honestly instead of simulating a Google account.
      toast.info(t.authForm.localGoogleNeedsBackend);
      return;
    }
    setConnecting(true);
    const url = authApi.googleAuthUrl(role);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6000);
    try {
      const response = await fetch(url, {
        credentials: "include",
        redirect: "manual",
        signal: controller.signal,
      });
      if (response.type === "opaqueredirect" || (response.status >= 300 && response.status < 400)) {
        window.location.assign(url);
        return;
      }
      throw new Error(`Google auth endpoint answered ${response.status}`);
    } catch {
      toast.error(t.common.serverUnreachable);
      setConnecting(false);
    } finally {
      clearTimeout(timeout);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3" aria-hidden="true">
        <span className="h-px flex-1 bg-gradient-to-r from-transparent via-emerald-200 to-amber-200" />
        <span className="text-xs font-medium uppercase tracking-wide text-stone-500">
          {t.authForm.orDivider}
        </span>
        <span className="h-px flex-1 bg-gradient-to-r from-amber-200 via-emerald-200 to-transparent" />
      </div>
      <button
        type="button"
        onClick={startGoogle}
        disabled={connecting}
        className="flex w-full items-center justify-center gap-3 rounded-md border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-stone-800 shadow-sm transition hover:border-emerald-300 hover:bg-emerald-50/60 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <GoogleMark />
        {connecting ? t.authForm.connectingGoogle : t.authForm.googleSignIn}
      </button>
    </div>
  );
}
