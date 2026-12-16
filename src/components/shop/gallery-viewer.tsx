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
  images, name, index, onIndexChange,
}: {
  images: string[];
  name: string;
  index: number;
  onIndexChange: (index: number) => void;
}) {
  const { language } = useLanguage();
  const [zoom, setZoom] = useState(false);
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

  if (!count) return null;
  const rotateLabel = language === "bn" ? "ঘুরিয়ে দেখুন — টানুন" : "Drag to rotate";

  const onPointerMove = (event: React.PointerEvent) => {
    const rect = boxRef.current?.getBoundingClientRect();
    if (rect) {
      const x = ((event.clientX - rect.left) / rect.width) * 100;
      const y = ((event.clientY - rect.top) / rect.height) * 100;
      setOrigin(`${x}% ${y}%`);
    }
    if (dragX.current == null || zoom || count < 2) return;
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
        className="relative cursor-grab touch-pan-y select-none overflow-hidden rounded-lg bg-stone-100 active:cursor-grabbing"
        onPointerDown={(e) => { dragX.current = e.clientX; }}
        onPointerUp={() => { dragX.current = null; }}
        onPointerLeave={() => { dragX.current = null; }}
        onPointerMove={onPointerMove}
        onWheel={(e) => { if (!zoom) step(e.deltaY > 0 ? 1 : -1); }}
        onDoubleClick={() => setZoom((z) => !z)}
      >
        <Image
          src={images[index]} alt={name} width={800} height={600} unoptimized draggable={false}
          className="h-56 w-full object-cover transition-transform duration-200 motion-reduce:transition-none sm:h-72"
          style={zoom ? { transform: "scale(1.9)", transformOrigin: origin } : undefined}
        />
        {count > 1 ? (
          <span className="absolute bottom-2 left-2 rounded-lg bg-black/55 px-2 py-0.5 text-[11px] font-semibold text-white">
            {rotateLabel} · {index + 1}/{count}
          </span>
        ) : null}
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
        {count > 1 ? (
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
      {count > 1 ? (
        <ul className="mt-2 flex gap-2 overflow-x-auto pb-1">
          {images.map((src, i) => (
            <li key={`${src}-${i}`}>
              <button type="button" onClick={() => onIndexChange(i)}
                aria-label={`${name} ${i + 1}`} aria-current={i === index}
                className={cn("block overflow-hidden rounded-lg ring-2",
                  i === index ? "ring-emerald-600" : "ring-transparent hover:ring-emerald-300")}>
                <Image src={src} alt="" width={64} height={64} unoptimized
                  loading="lazy" className="h-12 w-12 object-cover sm:h-14 sm:w-14" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
