"use client";

import { useEffect, useMemo, useRef } from "react";

import { Label } from "@/components/ui/label";
import {
  VIDEO_ACCEPT,
  isAcceptedVideoType,
  isWithinVideoSizeLimit,
} from "@/lib/constants/video-upload";
import { cn } from "@/lib/utils/cn";

export interface VideoUploadProps {
  id: string;
  /** Field label, e.g. "ব্যবসার ভিডিও (ঐচ্ছিক)" — caller supplies i18n text. */
  label: string;
  /** Small helper text under the field (accepted types / max size). */
  hint?: string;
  chooseLabel: string;
  changeLabel: string;
  removeLabel: string;
  /** Selected file, or null/undefined when none (video is optional). */
  value?: File | null;
  onChange: (file: File | null) => void;
  /** Validation error shown inline under the field. */
  error?: string;
  disabled?: boolean;
}

/**
 * Shared optional video picker, same size and design as the other
 * form fields (mirrors ui/image-upload.tsx): one input-height box
 * with a small video preview inside, file name / choose text, and
 * change/remove actions. Validation rules live in
 * lib/constants/video-upload + the caller's form schema; an invalid
 * file shows no preview and the caller shows the error. All copy
 * comes from the caller so it follows the bn/en toggle.
 */
export function VideoUpload({
  id,
  label,
  hint,
  chooseLabel,
  changeLabel,
  removeLabel,
  value,
  onChange,
  error,
  disabled,
}: VideoUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const hasValidVideo =
    value != null && isAcceptedVideoType(value) && isWithinVideoSizeLimit(value);

  const previewUrl = useMemo(
    () => (hasValidVideo && value ? URL.createObjectURL(value) : null),
    [hasValidVideo, value],
  );

  useEffect(() => {
    if (!previewUrl) return;
    return () => URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  const openPicker = () => inputRef.current?.click();

  const handleSelect = (fileList: FileList | null) => {
    const file = fileList?.[0];
    if (file) onChange(file);
  };

  const handleRemove = () => {
    onChange(null);
    if (inputRef.current) inputRef.current.value = "";
  };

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
          {hasValidVideo && previewUrl ? (
            <video
              src={previewUrl}
              muted
              playsInline
              preload="metadata"
              aria-hidden="true"
              className="h-6 w-9 shrink-0 rounded-md object-cover ring-1 ring-emerald-100"
            />
          ) : (
            <span
              aria-hidden="true"
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-emerald-600 via-teal-500 to-amber-500 text-white"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" className="ml-0.5 h-3 w-3">
                <path d="M8 5.5v13l11-6.5-11-6.5Z" />
              </svg>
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
        accept={VIDEO_ACCEPT}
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
