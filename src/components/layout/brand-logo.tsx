"use client";

import Image from "next/image";
import { useState } from "react";

import { DEFAULT_LOGO_SRC, normalizeLogoSrc } from "@/lib/config/landing-settings";
import { cn } from "@/lib/utils/cn";

/**
 * THE navbar/footer image logo (admin-changeable in Admin Settings
 * → logo & contact). Never shows a broken-image icon: if the
 * admin-saved image fails to load (deleted upload, backend down,
 * bad pasted link), it falls back to the built-in /logo.svg, and
 * if even that fails, to a clean text wordmark. Shared by header
 * and footer so both behave identically.
 */
export function BrandLogo({
  src,
  brand,
  width,
  height,
  priority = false,
  className,
}: {
  src: string;
  brand: string;
  width: number;
  height: number;
  priority?: boolean;
  className?: string;
}) {
  const wanted = normalizeLogoSrc(src);
  // 0 = admin/default src, 1 = built-in default, 2 = text wordmark.
  // Keyed by src: a new saved logo (admin change / audience switch)
  // automatically retries from stage 0.
  const [failed, setFailed] = useState<{ src: string; stage: number } | null>(null);
  const stage = failed?.src === wanted ? failed.stage : 0;

  if (stage >= 2) {
    return (
      <span className={cn("inline-flex items-center gap-2", className)} role="img" aria-label={brand}>
        <span
          aria-hidden="true"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-t-full rounded-b-lg bg-gradient-to-br from-emerald-700 via-teal-600 to-amber-500 text-base font-bold text-white"
        >
          বে
        </span>
        <span aria-hidden="true" className="text-xl font-extrabold tracking-tight text-emerald-900">
          {brand}
        </span>
      </span>
    );
  }

  const current = stage === 1 ? DEFAULT_LOGO_SRC : wanted;
  return (
    <Image
      // Remount on fallback so the browser actually retries the new src.
      key={current}
      src={current}
      alt={brand}
      width={width}
      height={height}
      priority={priority}
      unoptimized={/\.svg($|\?)/i.test(current)}
      onError={() => setFailed({ src: wanted, stage: wanted === DEFAULT_LOGO_SRC ? 2 : stage + 1 })}
      className={className}
    />
  );
}
