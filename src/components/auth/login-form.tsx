"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";

import { FormField, fieldErrorProps } from "@/components/auth/form-field";
import { GoogleAuthButton } from "@/components/auth/google-auth-button";
import { OtpVerify } from "@/components/auth/otp-verify";
import { PasswordInput } from "@/components/auth/password-input";
import { RoleSelect } from "@/components/auth/role-select";
import { Button } from "@/components/ui/button";
import { CentreModal } from "@/components/ui/centre-modal";
import { ApiError } from "@/lib/api/client";
import { publicRoleFromQuery, safeNextPath } from "@/lib/auth/return-path";
import { Input } from "@/components/ui/input";
import { authApi, authErrorMessage } from "@/lib/api/auth-api";
import { useAuth } from "@/lib/auth/auth-context";
import { homeRouteForRole } from "@/lib/auth/session";
import { useLanguage } from "@/lib/i18n/language-context";
import { useToast } from "@/lib/toast/toast-context";
import {
  createLoginSchema,
  createOtpLoginPhoneSchema,
  type AuthVariant,
  type LoginFormInput,
  type LoginFormValues,
  type OtpLoginPhoneFormInput,
  type OtpLoginPhoneFormValues,
} from "@/lib/auth/validation";
import { ROLES, type Role } from "@/lib/constants/roles";
import { routes } from "@/lib/constants/routes";
import { cn } from "@/lib/utils/cn";
import type { VerifyOtpResponse } from "@/types/auth";

type LoginMethod = "password" | "otp";

/**
 * Login form. Public variant (/login) asks ক্রেতা/ব্যবসায়ী/কর্মচারী and offers
 * Google; admin variant (/admin/login, user rule 2026-12-13) is the
 * same form with the role fixed to ADMIN — no role select, no Google,
 * no public forgot-password link.
 */
export function LoginForm({ variant = "public" }: { variant?: AuthVariant }) {
  const isAdmin = variant === "admin";
  const router = useRouter();
  const { language, t } = useLanguage();
  const toast = useToast();
  const { refresh } = useAuth();
  const [method, setMethod] = useState<LoginMethod>("password");
  // Create-flow gate return path (user rule, 2026-12-14): arriving
  // from a hero create button preselects ব্যবসায়ী and returns to
  // the create form after login. Public variant only.
  const searchParams = useSearchParams();
  const nextPath = isAdmin ? undefined : safeNextPath(searchParams.get("next"));
  const queryRole = isAdmin ? undefined : publicRoleFromQuery(searchParams.get("role"));
  // Same email/phone may hold both a ক্রেতা and a ব্যবসায়ী account, so the
  // user picks which one they are logging into (shared by both tabs).
  const [role, setRole] = useState<Role | "">(isAdmin ? ROLES.ADMIN : (queryRole ?? ""));
  const [otpPhone, setOtpPhone] = useState<string>();
  const [blockedKind, setBlockedKind] = useState<"banned" | "rejected" | null>(null);
  const [otpCountdown, setOtpCountdown] = useState(0);

  const passwordForm = useForm<LoginFormInput, unknown, LoginFormValues>({
    resolver: zodResolver(useMemo(() => createLoginSchema(language, variant), [language, variant])),
    defaultValues: {
      identifier: "",
      password: "",
      role: isAdmin ? ROLES.ADMIN : (queryRole ?? ""),
    },
  });
  const phoneForm = useForm<OtpLoginPhoneFormInput, unknown, OtpLoginPhoneFormValues>({
    resolver: zodResolver(
      useMemo(() => createOtpLoginPhoneSchema(language, variant), [language, variant]),
    ),
    defaultValues: { phone: "", role: isAdmin ? ROLES.ADMIN : (queryRole ?? "") },
  });

  // Validation messages follow the language toggle.
  useEffect(() => {
    passwordForm.clearErrors();
    phoneForm.clearErrors();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language]);

  const onLoggedIn = async (response: VerifyOtpResponse) => {
    if (!("user" in response)) {
      toast.info(t.authForm.employeeApprovalPending);
      return;
    }
    toast.success(t.authForm.loginSuccess);
    // Refresh the global session first so the navbar profile and the
    // dashboard guard see the logged-in user immediately.
    await refresh();
    router.push(nextPath ?? homeRouteForRole(response.user.role));
    router.refresh();
  };

  const submitPassword = async (values: LoginFormValues) => {
    try {
      await onLoggedIn(await authApi.login(values));
    } catch (error) {
      // Banned account (admin full control, 2026-12-14): big centre
      // modal explaining the ban, not a corner toast.
      if (
        error instanceof ApiError &&
        (error.code === "ACCOUNT_BANNED" || error.code === "ACCOUNT_REJECTED")
      ) {
        setBlockedKind(error.code === "ACCOUNT_BANNED" ? "banned" : "rejected");
        return;
      }
      toast.error(authErrorMessage(error, language));
    }
  };

  const submitPhone = async (values: OtpLoginPhoneFormValues) => {
    try {
      const response = await authApi.sendOtp({
        phone: values.phone,
        purpose: "LOGIN",
        role: values.role,
      });
      setOtpCountdown(response.resendAfterSeconds || 60);
      setOtpPhone(values.phone);
      if (response.previewCode) {
        // Local check mode only: no SMS yet, show the code in a popup.
        toast.info(t.authForm.localOtpPreview(response.previewCode));
      } else {
        toast.success(t.authForm.otpSent);
      }
    } catch (error) {
      toast.error(authErrorMessage(error, language));
    }
  };

  const changeRole = (next: Role) => {
    setRole(next);
    passwordForm.setValue("role", next, { shouldValidate: true });
    phoneForm.setValue("role", next, { shouldValidate: true });
  };

  const switchMethod = (next: LoginMethod) => {
    setMethod(next);
    setOtpPhone(undefined);
  };

  return (
    <div>
      {isAdmin ? null : (
        <div className="mb-3.5">
          <RoleSelect
            id="login-role"
            label={t.authForm.loggingInAs}
            value={role as Exclude<Role, "ADMIN"> | ""}
            className="py-2.5"
            error={
              passwordForm.formState.errors.role?.message ??
              phoneForm.formState.errors.role?.message
            }
            onChange={changeRole}
          />
        </div>
      )}
      <div
        role="tablist"
        aria-label={t.authForm.loginMethod}
        className="grid grid-cols-2 rounded-lg bg-stone-100 p-1"
      >
        {(
          [
            { value: "password", label: t.authForm.withPassword },
            { value: "otp", label: t.authForm.withOtp },
          ] as const
        ).map((tab) => (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={method === tab.value}
            onClick={() => switchMethod(tab.value)}
            className={cn(
              "rounded-md px-3 py-2 text-sm font-semibold transition",
              method === tab.value
                ? "bg-white text-emerald-800 shadow-sm"
                : "text-stone-600 hover:text-stone-900",
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="mt-4">
        {method === "password" ? (
          <form
            noValidate
            onSubmit={passwordForm.handleSubmit(submitPassword, (formErrors) => {
              if (formErrors.role) document.getElementById("login-role")?.focus();
            })}
            className="space-y-4"
          >
            <FormField
              id="identifier"
              label={t.authForm.identifier}
              error={passwordForm.formState.errors.identifier?.message}
            >
              <Input
                id="identifier"
                autoComplete="username"
                placeholder={t.authForm.identifierPlaceholder}
                className="py-2.5"
                {...fieldErrorProps(
                  "identifier",
                  passwordForm.formState.errors.identifier?.message,
                )}
                {...passwordForm.register("identifier")}
              />
            </FormField>
            <FormField
              id="password"
              label={t.authForm.password}
              error={passwordForm.formState.errors.password?.message}
            >
              <PasswordInput
                id="password"
                autoComplete="current-password"
                placeholder={t.authForm.yourPassword}
                {...fieldErrorProps("password", passwordForm.formState.errors.password?.message)}
                {...passwordForm.register("password")}
              />
            </FormField>
            {isAdmin ? null : (
              <div className="text-right">
                <Link
                  href={routes.auth.forgotPassword}
                  className="text-sm font-medium text-emerald-700 transition hover:text-emerald-900"
                >
                  {t.authForm.forgotPassword}
                </Link>
              </div>
            )}
            <Button
              type="submit"
              className="w-full py-3 text-base"
              disabled={passwordForm.formState.isSubmitting}
            >
              {passwordForm.formState.isSubmitting ? t.authForm.loggingIn : t.common.loginAction}
            </Button>
          </form>
        ) : otpPhone ? (
          <div className="space-y-4">
            <OtpVerify
              phone={otpPhone}
              purpose="LOGIN"
              role={role || undefined}
              initialCountdown={otpCountdown}
              submitLabel={t.authForm.verifyAndLogin}
              onVerified={(response) => void onLoggedIn(response)}
            />
            <button
              type="button"
              onClick={() => setOtpPhone(undefined)}
              className="w-full text-center text-sm font-medium text-stone-600 transition hover:text-stone-900"
            >
              {t.authForm.useAnotherNumber}
            </button>
          </div>
        ) : (
          <form
            noValidate
            onSubmit={phoneForm.handleSubmit(submitPhone, (formErrors) => {
              if (formErrors.role) document.getElementById("login-role")?.focus();
            })}
            className="space-y-4"
          >
            <FormField
              id="phone"
              label={t.authForm.phone}
              hint={t.authForm.otpPhoneHint}
              error={phoneForm.formState.errors.phone?.message}
            >
              <Input
                id="phone"
                type="tel"
                inputMode="numeric"
                autoComplete="tel"
                placeholder="01XXXXXXXXX"
                className="py-2.5"
                {...fieldErrorProps("phone", phoneForm.formState.errors.phone?.message)}
                {...phoneForm.register("phone")}
              />
            </FormField>
            <Button
              type="submit"
              className="w-full py-3 text-base"
              disabled={phoneForm.formState.isSubmitting}
            >
              {phoneForm.formState.isSubmitting ? t.authForm.sendingCode : t.authForm.sendOtp}
            </Button>
          </form>
        )}
      </div>

      <CentreModal
        open={blockedKind !== null}
        kind="error"
        title={blockedKind === "rejected" ? t.adminManage.rejectedTitle : t.adminManage.bannedTitle}
        message={
          blockedKind === "rejected" ? t.adminManage.rejectedMessage : t.adminManage.bannedMessage
        }
        onClose={() => setBlockedKind(null)}
        actions={[
          {
            label: t.createForms.modalOk,
            primary: true,
            onClick: () => setBlockedKind(null),
          },
        ]}
      />
      {isAdmin ? null : (
        <div className="mt-4">
          <GoogleAuthButton
            role={role as Exclude<Role, "ADMIN"> | ""}
            roleSelectId="login-role"
            onMissingRole={() => {
              passwordForm.setError("role", { message: t.validation.role });
              phoneForm.setError("role", { message: t.validation.role });
            }}
          />
        </div>
      )}
    </div>
  );
}
