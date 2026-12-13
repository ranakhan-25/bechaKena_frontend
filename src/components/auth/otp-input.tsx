"use client";

import { useRef } from "react";

import { useLanguage } from "@/lib/i18n/language-context";
import { cn } from "@/lib/utils/cn";

const OTP_LENGTH = 6;

/**
 * Reusable 6-digit OTP input: auto-advance, backspace to previous box,
 * arrow-key navigation and full-code paste. Value is a plain digit string.
 */
export function OtpInput({
  id,
  value,
  onChange,
  disabled,
  error,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  error?: string;
}) {
  const { t, formatNumber } = useLanguage();
  const inputsRef = useRef<Array<HTMLInputElement | null>>([]);
  const digits = value.padEnd(OTP_LENGTH, " ").slice(0, OTP_LENGTH).split("");

  const focusBox = (index: number) => {
    const target = inputsRef.current[Math.min(Math.max(index, 0), OTP_LENGTH - 1)];
    target?.focus();
    target?.select();
  };

  const setDigit = (index: number, digit: string) => {
    const next = digits.map((current, i) => (i === index ? digit : current.trim()));
    onChange(next.join("").replace(/\s/g, ""));
  };

  return (
    <div>
      <div className="flex justify-between gap-2" role="group" aria-label={t.authForm.otpCodeGroup}>
        {digits.map((digit, index) => (
          <input
            key={index}
            id={index === 0 ? id : undefined}
            ref={(element) => {
              inputsRef.current[index] = element;
            }}
            type="text"
            inputMode="numeric"
            autoComplete={index === 0 ? "one-time-code" : "off"}
            aria-label={t.authForm.otpDigit(formatNumber(index + 1))}
            aria-invalid={Boolean(error)}
            disabled={disabled}
            value={digit.trim()}
            onChange={(event) => {
              const entered = event.target.value.replace(/\D/g, "");
              if (!entered) {
                setDigit(index, "");
                return;
              }
              // Typing or pasting several digits fills from this box onward.
              const next = digits.map((current) => current.trim());
              entered
                .slice(0, OTP_LENGTH - index)
                .split("")
                .forEach((char, offset) => {
                  next[index + offset] = char;
                });
              onChange(next.join(""));
              focusBox(index + entered.length);
            }}
            onKeyDown={(event) => {
              if (event.key === "Backspace" && !digit.trim() && index > 0) {
                event.preventDefault();
                setDigit(index - 1, "");
                focusBox(index - 1);
              } else if (event.key === "ArrowLeft") {
                event.preventDefault();
                focusBox(index - 1);
              } else if (event.key === "ArrowRight") {
                event.preventDefault();
                focusBox(index + 1);
              }
            }}
            onPaste={(event) => {
              const pasted = event.clipboardData.getData("text").replace(/\D/g, "");
              if (!pasted) return;
              event.preventDefault();
              onChange(pasted.slice(0, OTP_LENGTH));
              focusBox(Math.min(pasted.length, OTP_LENGTH - 1));
            }}
            onFocus={(event) => event.target.select()}
            className={cn(
              "h-12 w-full min-w-0 rounded-md border bg-white text-center text-lg font-semibold outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100 disabled:opacity-50",
              error ? "border-red-400" : "border-stone-300",
            )}
          />
        ))}
      </div>
      {error ? (
        <p role="alert" className="mt-1.5 text-sm text-red-700">
          {error}
        </p>
      ) : null}
    </div>
  );
}
