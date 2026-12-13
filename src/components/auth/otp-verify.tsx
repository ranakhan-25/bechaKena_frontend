"use client";

import { useEffect, useState } from "react";

import { OtpInput } from "@/components/auth/otp-input";
import { Button } from "@/components/ui/button";
import { authApi, authErrorMessage } from "@/lib/api/auth-api";
import { useLanguage } from "@/lib/i18n/language-context";
import { useToast } from "@/lib/toast/toast-context";
import type { Role } from "@/lib/constants/roles";
import type { OtpPurpose, VerifyOtpResponse } from "@/types/auth";

const DEFAULT_RESEND_SECONDS = 60;

/**
 * Shared OTP verification step (login-by-OTP, registration verification):
 * code entry, verify submit, resend with countdown. Honest errors only —
 * nothing here pretends a code was sent or accepted.
 */
export function OtpVerify({
  phone,
  purpose,
  role,
  roleSelectId,
  onVerified,
  initialCountdown = 0,
  submitLabel,
  sentToText,
  newCodeSentText,
  previewText,
}: {
  phone: string;
  purpose: OtpPurpose;
  /** Login role (ক্রেতা/ব্যবসায়ী/কর্মচারী); OTP is scoped by phone+role+purpose. */
  role?: Role;
  /** DOM id of the role select to focus when role is missing (LOGIN). */
  roleSelectId?: string;
  onVerified: (response: VerifyOtpResponse) => void;
  /** Set when a code was just sent, so resend waits. */
  initialCountdown?: number;
  submitLabel?: string;
  /** Override "code sent to …" line (employee business-contact OTP). */
  sentToText?: string;
  /** Override resend success line. */
  newCodeSentText?: string;
  /** Override local check-mode OTP preview popup text. */
  previewText?: (code: string) => string;
}) {
  const { language, t, formatNumber } = useLanguage();
  const toast = useToast();
  const [otp, setOtp] = useState("");
  const [otpError, setOtpError] = useState<string>();
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [countdown, setCountdown] = useState(initialCountdown);

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = window.setInterval(() => setCountdown((value) => Math.max(value - 1, 0)), 1000);
    return () => window.clearInterval(timer);
  }, [countdown]);

  const requireRole = (): boolean => {
    if (purpose === "LOGIN" && !role) {
      toast.error(t.authForm.selectRoleFirst);
      const select = roleSelectId ? document.getElementById(roleSelectId) : null;
      select?.scrollIntoView({ behavior: "smooth", block: "center" });
      select?.focus();
      return false;
    }
    return true;
  };

  const verify = async () => {
    if (!requireRole()) return;
    if (!/^\d{6}$/.test(otp)) {
      setOtpError(t.authForm.enterOtpCode);
      return;
    }
    setOtpError(undefined);
    setSubmitting(true);
    try {
      const response = await authApi.verifyOtp({ phone, otp, purpose, role });
      onVerified(response);
    } catch (error) {
      toast.error(authErrorMessage(error, language));
    } finally {
      setSubmitting(false);
    }
  };

  const resend = async () => {
    if (!requireRole()) return;
    setResending(true);
    try {
      const response = await authApi.sendOtp({ phone, purpose, role });
      setCountdown(response.resendAfterSeconds || DEFAULT_RESEND_SECONDS);
      if (response.previewCode) {
        toast.info(
          previewText
            ? previewText(response.previewCode)
            : t.authForm.localOtpPreview(response.previewCode),
        );
      } else {
        toast.success(newCodeSentText ?? t.authForm.newCodeSentTo(phone));
      }
    } catch (error) {
      toast.error(authErrorMessage(error, language));
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-stone-600">{sentToText ?? t.authForm.codeSentTo(phone)}</p>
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
