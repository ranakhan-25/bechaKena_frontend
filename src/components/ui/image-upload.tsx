"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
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
  /** Small helper text under the label (accepted types / max size). */
  hint?: string;
  chooseLabel: string;
  changeLabel: string;
  removeLabel: string;
  /** Selected file, or null/undefined when none (image is optional). */
  value?: File | null;
  onChange: (file: File | null) => void;
  /** Validation error shown inline under the picker. */
  error?: string;
  /** Initial shown in the gradient placeholder (e.g. first letter of name). */
  fallbackText?: string;
  disabled?: boolean;
}

/**
 * Shared optional image picker: compact circular preview with a
 * gradient placeholder, choose/change/remove actions. Reusable for
 * registration now and profile settings later. Validation rules live
 * in lib/constants/image-upload + the caller's form schema; an invalid
 * file shows no preview (placeholder stays) and the caller shows the
 * error. All copy comes from the caller so it follows the bn/en toggle.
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
  const gradientId = useId().replace(/[^a-zA-Z0-9]/g, "");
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
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={openPicker}
          disabled={disabled}
          aria-label={value ? changeLabel : chooseLabel}
          className={cn(
            "relative h-14 w-14 shrink-0 overflow-hidden rounded-full ring-2 ring-emerald-100 transition",
            "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600",
            "disabled:cursor-not-allowed disabled:opacity-50",
            error ? "ring-red-200" : "hover:ring-emerald-200",
          )}
        >
          {hasValidImage && previewUrl ? (
            <Image
              src={previewUrl}
              alt=""
              width={56}
              height={56}
              unoptimized
              className="h-full w-full object-cover"
            />
          ) : (
            <span className="flex h-full w-full items-center justify-center bg-gradient-to-br from-emerald-600 via-teal-500 to-amber-500 text-white">
              {initial ? (
                <span aria-hidden="true" className="text-xl font-bold">
                  {initial}
                </span>
              ) : (
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-6 w-6">
                  <defs>
                    <linearGradient id={gradientId} x1="0" y1="0" x2="24" y2="24">
                      <stop offset="0%" stopColor="#ffffff" />
                      <stop offset="100%" stopColor="#fde68a" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M12 12a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z"
                    stroke={`url(#${gradientId})`}
                    strokeWidth="1.8"
                  />
                  <path
                    d="M4.5 20c1.2-3.2 4-4.8 7.5-4.8s6.3 1.6 7.5 4.8"
                    stroke={`url(#${gradientId})`}
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                </svg>
              )}
            </span>
          )}
        </button>

        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={openPicker}
              disabled={disabled}
              className="border-emerald-200 px-3 py-1.5 text-emerald-800 hover:bg-emerald-50"
            >
              {value ? changeLabel : chooseLabel}
            </Button>
            {value ? (
              <Button
                type="button"
                variant="ghost"
                onClick={handleRemove}
                disabled={disabled}
                className="px-2 py-1.5 text-red-700 hover:bg-red-50"
              >
                {removeLabel}
              </Button>
            ) : null}
          </div>
          {value ? (
            <p className="truncate text-xs text-stone-500">{value.name}</p>
          ) : hint ? (
            <p className="text-xs text-stone-500">{hint}</p>
          ) : null}
        </div>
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
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-sm text-red-700">
          {error}
        </p>
      ) : null}
    </div>
  );
}
