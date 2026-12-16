"use client";

import { publicService } from "@/lib/api/project-api";
import { useState } from "react";

import { CentreModal } from "@/components/ui/centre-modal";
import { GradientDefs } from "@/components/ui/gradient-defs";
import { env } from "@/lib/config/env";
import { useLanguage } from "@/lib/i18n/language-context";

/**
 * ONE shared share modal (user rule, 2026-12-14): every business
 * card (grid + column/list) has a share icon opening this centre
 * modal — social share-intent links (Facebook, WhatsApp,
 * Messenger, X, LinkedIn, Telegram, Email), a copy-link field with
 * copied feedback, and the Web Share API when the device supports
 * it. Built reusable so product/market cards can use it later
 * without duplication. Only PUBLIC info goes into the share text
 * (name, category, লোকেশন) — never private data. These are
 * share-intent URLs, not the site's own social profiles, so the
 * no-dummy-social-URLs rule is not violated.
 */

export interface ShareTarget {
  /** Public display name, e.g. the business name. */
  name: string;
  /** Public path, e.g. /businesses/<id>. */
  path: string;
  /** Extra public text (category, লোকেশন). */
  text?: string;
  /** False when pending/suspended/deleted — modal notes it honestly. */
  isPublic: boolean;
}

/** Absolute public URL from NEXT_PUBLIC_SITE_URL (never hardcoded). */
export function publicShareUrl(path: string): string {
  const base = env.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}

export function ShareIconButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={(event) => {
        // Never trigger card details navigation.
        event.stopPropagation();
        onClick();
      }}
      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-emerald-900/15 bg-white shadow-sm transition hover:border-emerald-300 hover:shadow focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/40 active:scale-95 motion-reduce:transition-none"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="url(#share-icon-gradient)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-5 w-5"
      >
        <GradientDefs id="share-icon-gradient" />
        <circle cx="18" cy="5" r="3" />
        <circle cx="6" cy="12" r="3" />
        <circle cx="18" cy="19" r="3" />
        <path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4" />
      </svg>
    </button>
  );
}

export function ShareModal({
  target,
  onClose,
}: {
  target: ShareTarget | null;
  onClose: () => void;
}) {
  const { t } = useLanguage();
  const a = t.adminManage;
  // Parent keys this component by target path, so copied state
  // resets for each business without an effect.
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);
  const [canDeviceShare] = useState(
    () => typeof navigator !== "undefined" && typeof navigator.share === "function",
  );

  if (!target) return null;
  const url = publicShareUrl(target.path);
  const shareText = target.text ? `${target.name} — ${target.text}` : target.name;
  const encodedUrl = encodeURIComponent(url);
  const encodedText = encodeURIComponent(shareText);

  const links = [
    {
      label: "Facebook",
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
    },
    {
      label: "WhatsApp",
      href: `https://wa.me/?text=${encodeURIComponent(`${shareText} ${url}`)}`,
    },
    {
      label: "Messenger",
      href: `https://www.facebook.com/dialog/send?link=${encodedUrl}&app_id=&redirect_uri=${encodedUrl}`,
    },
    {
      label: "X (Twitter)",
      href: `https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`,
    },
    {
      label: "LinkedIn",
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
    },
    {
      label: "Telegram",
      href: `https://t.me/share/url?url=${encodedUrl}&text=${encodedText}`,
    },
    {
      label: "Email",
      href: `mailto:?subject=${encodedText}&body=${encodeURIComponent(`${shareText}\n${url}`)}`,
    },
  ];

  // Real share count for products (2026-12-16): any share
  // channel or copy from this modal counts once per action.
  const recordShare = () => {
    const match = target.path.match(/^\/products\/([^/?#]+)/) ?? target.path.match(/^\/products\?id=([^&]+)/);
    if (match) publicService.recordProductShare(match[1]).catch(() => undefined);
  };

  const copyLink = async () => {
    recordShare();
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
      } else {
        // Fallback when the clipboard API is unavailable.
        const field = document.createElement("textarea");
        field.value = url;
        field.style.position = "fixed";
        field.style.opacity = "0";
        document.body.appendChild(field);
        field.select();
        const ok = document.execCommand("copy");
        document.body.removeChild(field);
        if (!ok) throw new Error("copy failed");
      }
      setCopied(true);
      setCopyFailed(false);
    } catch {
      setCopied(false);
      setCopyFailed(true);
    }
  };

  const deviceShare = async () => {
    try {
      recordShare();
      await navigator.share({ title: target.name, text: shareText, url });
    } catch {
      // User cancelled the device share sheet — nothing to report.
    }
  };

  return (
    <CentreModal
      open
      kind="info"
      title={a.shareTitle(target.name)}
      message={target.isPublic ? shareText : a.shareNotPublic}
      onClose={onClose}
      actions={[{ label: t.createForms.modalOk, primary: true, onClick: onClose }]}
    >
      <div className="mt-4 space-y-3 text-left">
        <div className="flex flex-wrap justify-center gap-2">
          {links.map((link) => (
            <a
              key={link.label}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg border border-emerald-900/15 bg-white px-3 py-1.5 text-xs font-semibold text-stone-800 shadow-sm transition hover:border-emerald-300 hover:text-emerald-800 sm:text-sm"
            >
              {link.label}
            </a>
          ))}
          {canDeviceShare ? (
            <button
              type="button"
              onClick={() => void deviceShare()}
              className="rounded-lg bg-gradient-to-r from-emerald-700 via-teal-600 to-amber-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:shadow-md sm:text-sm"
            >
              {a.shareViaDevice}
            </button>
          ) : null}
        </div>
        <div className="flex gap-2">
          <input
            readOnly
            value={url}
            aria-label={a.copyLink}
            onFocus={(event) => event.target.select()}
            className="min-w-0 flex-1 rounded-lg border border-stone-300 bg-stone-50 px-3 py-2 text-xs text-stone-700 outline-none focus:border-emerald-600 sm:text-sm"
          />
          <button
            type="button"
            onClick={() => void copyLink()}
            className="shrink-0 rounded-lg bg-gradient-to-r from-emerald-700 via-teal-600 to-amber-600 px-3 py-2 text-xs font-semibold text-white shadow-sm transition hover:shadow-md active:scale-95 motion-reduce:transition-none sm:text-sm"
          >
            {copied ? a.copied : a.copyLink}
          </button>
        </div>
        {copied ? (
          <p role="status" className="text-center text-sm font-medium text-emerald-800">
            {a.linkCopied}
          </p>
        ) : null}
        {copyFailed ? (
          <p role="alert" className="text-center text-sm font-medium text-red-700">
            {a.copyFailed}
          </p>
        ) : null}
      </div>
    </CentreModal>
  );
}
