"use client";

import { useEffect, useState } from "react";

import { AuthAlert } from "@/components/auth/auth-shell";
import { OtpInput } from "@/components/auth/otp-input";
import { Button } from "@/components/ui/button";
import { authApi, authErrorMessage } from "@/lib/api/auth";
import { useLanguage } from "@/lib/i18n/language-context";
import type { AuthResponse, OtpPurpose } from "@/types/auth";

const DEFAULT_RESEND_SECONDS = 60;

/**
 * Shared OTP verification step (login-by-OTP, registration verification):
 * code entry, verify submit, resend with countdown. Honest errors only —
 * nothing here pretends a code was sent or accepted.
 */
export function OtpVerify({
  phone,
  purpose,
  onVerified,
  initialCountdown = 0,
  submitLabel,
}: {
  phone: string;
  purpose: OtpPurpose;
  onVerified: (response: AuthResponse) => void;
  /** Set when a code was just sent, so resend waits. */
  initialCountdown?: number;
  submitLabel?: string;
}) {
  const { language, t, formatNumber } = useLanguage();
  const [otp, setOtp] = useState("");
  const [otpError, setOtpError] = useState<string>();
  const [formError, setFormError] = useState<string>();
  const [notice, setNotice] = useState<string>();
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [countdown, setCountdown] = useState(initialCountdown);

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = window.setInterval(() => setCountdown((value) => Math.max(value - 1, 0)), 1000);
    return () => window.clearInterval(timer);
  }, [countdown]);

  const verify = async () => {
    if (!/^\d{6}$/.test(otp)) {
      setOtpError(t.authForm.enterOtpCode);
      return;
    }
    setOtpError(undefined);
    setFormError(undefined);
    setNotice(undefined);
    setSubmitting(true);
    try {
      const response = await authApi.verifyOtp({ phone, otp, purpose });
      onVerified(response);
    } catch (error) {
      setFormError(authErrorMessage(error, language));
    } finally {
      setSubmitting(false);
    }
  };

  const resend = async () => {
    setFormError(undefined);
    setNotice(undefined);
    setResending(true);
    try {
      const response = await authApi.sendOtp({ phone, purpose });
      setCountdown(response.resendAfterSeconds || DEFAULT_RESEND_SECONDS);
      setNotice(t.authForm.newCodeSentTo(phone));
    } catch (error) {
      setFormError(authErrorMessage(error, language));
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-stone-600">{t.authForm.codeSentTo(phone)}</p>
      {formError ? <AuthAlert kind="error" message={formError} /> : null}
      {notice ? <AuthAlert kind="success" message={notice} /> : null}
      <OtpInput id="otp" value={otp} onChange={setOtp} disabled={submitting} error={otpError} />
      <Button
        type="button"
        className="w-full py-3 text-base"
        disabled={submitting}
        onClick={() => void verify()}
      >
        {submitting ? t.authForm.verifying : (submitLabel ?? t.authForm.verifyAndContinue)}
      </Button>
      <p className="text-center text-sm text-stone-600">
        {t.authForm.noCode}{" "}
        {countdown > 0 ? (
          <span className="font-medium text-stone-500">
            {t.authForm.resendIn(formatNumber(countdown))}
          </span>
        ) : (
          <button
            type="button"
            disabled={resending}
            onClick={() => void resend()}
            className="font-semibold text-emerald-700 transition hover:text-emerald-900 disabled:opacity-50"
          >
            {resending ? t.authForm.sending : t.authForm.resendCode}
          </button>
        )}
      </p>
    </div>
  );
}
