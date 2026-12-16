"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

import { useLanguage } from "@/lib/i18n/language-context";
import { cn } from "@/lib/utils/cn";

/**
 * 360°-style image viewer (user rule, 2026-12-16): with several
 * photos, drag / hover-move / wheel cycles the sequence so the
 * product can be seen from every side (seller photos from all
 * sides look best). No Three.js — a real 3D model would be needed
 * for true 3D, the photo sequence is the honest lightweight path.
 * One photo: zoom + pan. Auto-rotate toggle, thumbnails,
 * prev/next, fullscreen; reduced-motion respected.
 */
export function GalleryViewer({
  images, name, index, onIndexChange, large = false, videoUrl,
}: {
  images: string[];
  name: string;
  index: number;
  onIndexChange: (index: number) => void;
  /** Wide details-page gallery: taller, full product visible. */
  large?: boolean;
  /** Real video (user rule, 2026-12-16): thumbnail beside the
   *  photos with a play icon; click plays inline in the main
   *  viewer. No video = nothing shown, never a fake video. */
  videoUrl?: string | null;
}) {
  const { language } = useLanguage();
  const [zoom, setZoom] = useState(false);
  const [showVideo, setShowVideo] = useState(false);
  const [auto, setAuto] = useState(false);
  const [origin, setOrigin] = useState("50% 50%");
  const dragX = useRef<number | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const count = images.length;
  const step = useCallback(
    (delta: number) => { if (count > 1) onIndexChange((index + delta + count) % count); },
    [count, index, onIndexChange],
  );

  useEffect(() => {
    if (!auto || count < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => step(1), 900);
    return () => clearInterval(timer);
  }, [auto, count, step]);

  if (!count && !videoUrl) return null;
  const rotateLabel = language === "bn" ? "ঘুরিয়ে দেখুন — টানুন" : "Drag to rotate";

  const onPointerMove = (event: React.PointerEvent) => {
    const rect = boxRef.current?.getBoundingClientRect();
    if (rect) {
      const x = ((event.clientX - rect.left) / rect.width) * 100;
      const y = ((event.clientY - rect.top) / rect.height) * 100;
      setOrigin(`${x}% ${y}%`);
    }
    if (zoom || count < 2) return;
    if (dragX.current == null) {
      // Hover-move rotates on desktop so every side is visible
      // without dragging (touch still drags).
      if (event.pointerType === "mouse" && rect) {
        const target = Math.min(count - 1, Math.max(0,
          Math.floor(((event.clientX - rect.left) / rect.width) * count)));
        if (target !== index) onIndexChange(target);
      }
      return;
    }
    const dx = event.clientX - dragX.current;
    if (Math.abs(dx) > 24) {
      step(dx < 0 ? 1 : -1);
      dragX.current = event.clientX;
    }
  };

  return (
    <div>
      <div
        ref={boxRef}
        role="img"
        aria-label={`${name} — ${rotateLabel}`}
        className="relative cursor-grab touch-pan-y select-none overflow-hidden rounded-lg bg-gradient-to-br from-emerald-50 via-white to-amber-50 active:cursor-grabbing"
        onPointerDown={(e) => { dragX.current = e.clientX; }}
        onPointerUp={() => { dragX.current = null; }}
        onPointerLeave={() => { dragX.current = null; }}
        onPointerMove={onPointerMove}
        onWheel={(e) => { if (!zoom) step(e.deltaY > 0 ? 1 : -1); }}
        onDoubleClick={() => setZoom((z) => !z)}
      >
        {showVideo && videoUrl ? (
          <video
            key={videoUrl}
            src={videoUrl}
            poster={images[0]}
            controls
            autoPlay
            playsInline
            preload="metadata"
            aria-label={`${name} — ${language === "bn" ? "ভিডিও" : "Video"}`}
            className="aspect-video w-full rounded-lg bg-black object-contain"
            onPointerDown={(e) => e.stopPropagation()}
          />
        ) : count ? (
        <Image
          src={images[index]} alt={name} width={800} height={600} unoptimized draggable={false}
          className={cn("w-full transition-transform duration-200 motion-reduce:transition-none",
            large
              ? "h-64 object-contain sm:h-96 lg:h-[30rem]"
              : "h-56 object-cover sm:h-72")}
          style={zoom ? { transform: "scale(1.9)", transformOrigin: origin } : undefined}
        />
        ) : null}
        {count > 1 && !showVideo ? (
          <span className="absolute bottom-2 left-2 rounded-lg bg-black/55 px-2 py-0.5 text-[11px] font-semibold text-white">
            {rotateLabel} · {index + 1}/{count}
          </span>
        ) : null}
        {!showVideo ? (
        <div className="absolute right-2 top-2 flex gap-1.5" onPointerDown={(e) => e.stopPropagation()}>
          {count > 1 ? (
            <button type="button" onClick={() => setAuto((a) => !a)}
              aria-pressed={auto} title={language === "bn" ? "অটো ঘূর্ণন" : "Auto rotate"}
              className={cn("rounded-lg px-2 py-1 text-xs font-bold shadow-sm",
                auto ? "bg-gradient-to-r from-emerald-700 to-amber-600 text-white" : "bg-white/90 text-stone-800")}>
              ⟳
            </button>
          ) : null}
          <button type="button" onClick={() => setZoom((z) => !z)} aria-pressed={zoom}
            title={language === "bn" ? "জুম" : "Zoom"}
            className="rounded-lg bg-white/90 px-2 py-1 text-xs font-bold text-stone-800 shadow-sm">
            {zoom ? "−" : "+"}
          </button>
          <button type="button" title={language === "bn" ? "বড় করে দেখুন" : "Fullscreen"}
            onClick={() => boxRef.current?.requestFullscreen?.().catch(() => undefined)}
            className="rounded-lg bg-white/90 px-2 py-1 text-xs font-bold text-stone-800 shadow-sm">
            ⛶
          </button>
        </div>
        ) : null}
        {count > 1 && !showVideo ? (
          <>
            <button type="button" aria-label="Previous" onClick={() => step(-1)}
              onPointerDown={(e) => e.stopPropagation()}
              className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-white/90 px-2.5 py-1 font-bold text-stone-800 shadow">‹</button>
            <button type="button" aria-label="Next" onClick={() => step(1)}
              onPointerDown={(e) => e.stopPropagation()}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-white/90 px-2.5 py-1 font-bold text-stone-800 shadow">›</button>
          </>
        ) : null}
      </div>
      {count > 1 || videoUrl ? (
        <ul className="mt-2 flex gap-2 overflow-x-auto pb-1">
          {images.map((src, i) => (
            <li key={`${src}-${i}`}>
              <button type="button" onClick={() => { setShowVideo(false); onIndexChange(i); }}
                aria-label={`${name} ${i + 1}`} aria-current={i === index}
                className={cn("block overflow-hidden rounded-lg ring-2",
                  i === index && !showVideo ? "ring-emerald-600" : "ring-transparent hover:ring-emerald-300")}>
                <Image src={src} alt="" width={64} height={64} unoptimized
                  loading="lazy" className="h-12 w-12 object-cover sm:h-14 sm:w-14" />
              </button>
            </li>
          ))}
          {videoUrl ? (
            <li>
              <button type="button" onClick={() => setShowVideo(true)}
                aria-label={`${name} — ${language === "bn" ? "ভিডিও চালান" : "Play video"}`}
                aria-current={showVideo}
                className={cn("relative block overflow-hidden rounded-lg ring-2",
                  showVideo ? "ring-emerald-600" : "ring-transparent hover:ring-emerald-300")}>
                {images[0] ? (
                  <Image src={images[0]} alt="" width={64} height={64} unoptimized
                    loading="lazy" className="h-12 w-12 object-cover brightness-75 sm:h-14 sm:w-14" />
                ) : (
                  <span className="block h-12 w-12 bg-stone-800 sm:h-14 sm:w-14" />
                )}
                <span className="absolute inset-0 flex items-center justify-center text-lg font-extrabold text-white drop-shadow">▶</span>
                <span className="absolute bottom-0 left-0 right-0 bg-black/55 py-px text-center text-[9px] font-bold text-white">
                  {language === "bn" ? "ভিডিও" : "Video"}
                </span>
              </button>
            </li>
          ) : null}
        </ul>
      ) : null}
    </div>
  );
}
