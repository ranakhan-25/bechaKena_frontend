"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import { Label } from "@/components/ui/label";
import {
  IMAGE_ACCEPT,
  MAX_IMAGES,
  isAcceptedImageType,
  isWithinImageSizeLimit,
} from "@/lib/constants/image-upload";
import { cn } from "@/lib/utils/cn";

/**
 * ONE shared multiple-image picker (user rule, 2026-12-16) for
 * পণ্য / ব্যবসা / market create+edit forms: select many at once,
 * thumbnail previews, remove each, first image = cover (badge).
 * Max 10, JPG/PNG/WebP ≤5MB each — same limits backend enforces.
 * All copy comes from the caller (bn/en dictionary).
 */
export function MultiImageUpload({
  id, label, hint, chooseLabel, addMoreLabel, removeLabel, coverLabel,
  value, onChange, error, disabled,
}: {
  id: string;
  label: string;
  hint?: string;
  chooseLabel: string;
  addMoreLabel: string;
  removeLabel: string;
  coverLabel: string;
  value: File[];
  onChange: (files: File[]) => void;
  error?: string;
  disabled?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [previews, setPreviews] = useState<string[]>([]);

  useEffect(() => {
    let cancelled = false;
    Promise.all(
      value.map(
        (file) =>
          new Promise<string>((resolve) => {
            if (!isAcceptedImageType(file) || !isWithinImageSizeLimit(file)) return resolve("");
            const reader = new FileReader();
            reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : "");
            reader.onerror = () => resolve("");
            reader.readAsDataURL(file);
          }),
      ),
    ).then((urls) => { if (!cancelled) setPreviews(urls); });
    return () => { cancelled = true; };
  }, [value]);

  const handleSelect = (list: FileList | null) => {
    if (!list?.length) return;
    onChange([...value, ...Array.from(list)].slice(0, MAX_IMAGES));
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      {value.length > 0 ? (
        <ul className="flex flex-wrap gap-2">
          {value.map((file, index) => (
            <li key={`${file.name}-${index}`} className="relative">
              {previews[index] ? (
                <Image src={previews[index]} alt="" width={64} height={64} unoptimized
                  className="h-14 w-14 rounded-lg object-cover ring-1 ring-emerald-100 sm:h-16 sm:w-16" />
              ) : (
                <span className="flex h-14 w-14 items-center justify-center rounded-lg bg-stone-100 text-[10px] text-stone-500 sm:h-16 sm:w-16">
                  {file.name.slice(0, 8)}
                </span>
              )}
              {index === 0 ? (
                <span className="absolute left-0.5 top-0.5 rounded-lg bg-gradient-to-r from-emerald-700 to-amber-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                  {coverLabel}
                </span>
              ) : null}
              <button type="button" disabled={disabled}
                aria-label={`${removeLabel}: ${file.name}`}
                onClick={() => onChange(value.filter((_, i) => i !== index))}
                className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-red-600 text-xs font-bold text-white shadow disabled:opacity-50">
                ×
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      {value.length < MAX_IMAGES ? (
        <button type="button" disabled={disabled} onClick={() => inputRef.current?.click()}
          className={cn(
            "flex w-full items-center gap-2 rounded-lg border border-dashed border-emerald-300 bg-emerald-50/50 px-3 py-2 text-left text-sm font-semibold text-emerald-800 transition hover:bg-emerald-50 disabled:opacity-50",
            error ? "border-red-300" : null,
          )}>
          + {value.length ? addMoreLabel : chooseLabel} ({value.length}/{MAX_IMAGES})
        </button>
      ) : null}
      <input ref={inputRef} id={id} type="file" accept={IMAGE_ACCEPT} multiple
        className="sr-only" disabled={disabled}
        aria-invalid={error ? true : undefined}
        onChange={(event) => handleSelect(event.target.files)} />
      {hint && !error ? <p className="text-xs text-stone-500">{hint}</p> : null}
      {error ? <p role="alert" className="text-sm text-red-700">{error}</p> : null}
    </div>
  );
}
