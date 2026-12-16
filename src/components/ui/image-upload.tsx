"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import { Label } from "@/components/ui/label";
import {
  IMAGE_ACCEPT,
  isAcceptedImageType,
  isWithinImageSizeLimit,
} from "@/lib/constants/image-upload";
import { cn } from "@/lib/utils/cn";

export interface ImageUploadProps {
  id: string;
  /** Field label, e.g. "ছবি দিন (ঐচ্ছিক)" — caller supplies i18n text. */
  label: string;
  /** Small helper text under the field (accepted types / max size). */
  hint?: string;
  chooseLabel: string;
  changeLabel: string;
  removeLabel: string;
  /** Selected file, or null/undefined when none (image is optional). */
  value?: File | null;
  onChange: (file: File | null) => void;
  /** Validation error shown inline under the field. */
  error?: string;
  /** Initial shown in the small placeholder (e.g. first letter of name). */
  fallbackText?: string;
  disabled?: boolean;
}

/**
 * Shared optional image picker, same size and design as the other
 * form fields (user rule, 2026-12-13): one input-height box with a
 * small thumbnail inside, file name / choose text, and change/remove
 * actions — it never makes the form long. Reusable for registration
 * now and profile settings later. Validation rules live in
 * lib/constants/image-upload + the caller's form schema; an invalid
 * file shows no preview and the caller shows the error. All copy
 * comes from the caller so it follows the bn/en toggle.
 */
export function ImageUpload({
  id,
  label,
  hint,
  chooseLabel,
  changeLabel,
  removeLabel,
  value,
  onChange,
  error,
  fallbackText,
  disabled,
}: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const hasValidImage =
    value != null && isAcceptedImageType(value) && isWithinImageSizeLimit(value);

  useEffect(() => {
    if (!hasValidImage || !value) return;
    let cancelled = false;
    const reader = new FileReader();
    reader.onload = () => {
      if (!cancelled && typeof reader.result === "string") setPreviewUrl(reader.result);
    };
    reader.readAsDataURL(value);
    return () => {
      cancelled = true;
    };
  }, [hasValidImage, value]);

  const openPicker = () => inputRef.current?.click();

  const handleSelect = (fileList: FileList | null) => {
    const file = fileList?.[0];
    if (file) onChange(file);
  };

  const handleRemove = () => {
    onChange(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  const initial = fallbackText?.trim().charAt(0);

  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <div
        className={cn(
          // Same box as ui/input.tsx: full width, py-2 field height.
          "flex w-full items-center gap-2 rounded-md border border-stone-300 bg-white px-3 py-1.5 text-sm",
          "focus-within:border-emerald-600 focus-within:ring-2 focus-within:ring-emerald-100",
          error ? "border-red-300" : null,
          disabled ? "opacity-50" : null,
        )}
      >
        <button
          type="button"
          onClick={openPicker}
          disabled={disabled}
          aria-label={value ? changeLabel : chooseLabel}
          className="flex min-w-0 flex-1 items-center gap-2 text-left disabled:cursor-not-allowed"
        >
          {hasValidImage && previewUrl ? (
            <Image
              src={previewUrl}
              alt=""
              width={24}
              height={24}
              unoptimized
              className="h-6 w-6 shrink-0 rounded-full object-cover ring-1 ring-emerald-100"
            />
          ) : (
            <span
              aria-hidden="true"
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-emerald-600 via-teal-500 to-amber-500 text-[11px] font-bold text-white"
            >
              {initial || (
                <svg viewBox="0 0 24 24" fill="none" className="h-3.5 w-3.5">
                  <path
                    d="M12 12a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z"
                    stroke="currentColor"
                    strokeWidth="2"
                  />
                  <path
                    d="M4.5 20c1.2-3.2 4-4.8 7.5-4.8s6.3 1.6 7.5 4.8"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              )}
            </span>
          )}
          <span className={cn("truncate", value ? "text-stone-800" : "text-stone-500")}>
            {value ? value.name : chooseLabel}
          </span>
        </button>
        {value ? (
          <>
            <button
              type="button"
              onClick={openPicker}
              disabled={disabled}
              className="shrink-0 font-semibold text-emerald-700 transition hover:text-emerald-900 disabled:cursor-not-allowed"
            >
              {changeLabel}
            </button>
            <button
              type="button"
              onClick={handleRemove}
              disabled={disabled}
              className="shrink-0 font-semibold text-red-700 transition hover:text-red-900 disabled:cursor-not-allowed"
            >
              {removeLabel}
            </button>
          </>
        ) : null}
      </div>

      <input
        ref={inputRef}
        id={id}
        type="file"
        accept={IMAGE_ACCEPT}
        className="sr-only"
        disabled={disabled}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        onChange={(event) => handleSelect(event.target.files)}
      />
      {hint && !error ? <p className="text-xs text-stone-500">{hint}</p> : null}
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-sm text-red-700">
          {error}
        </p>
      ) : null}
    </div>
  );
}
