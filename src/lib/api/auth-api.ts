import { ApiError, api } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import { env, isLocalAuthMode } from "@/lib/config/env";
import { localAuth, LocalAuthError, normalisePhone } from "@/lib/auth/local-auth";
import type { SessionUser } from "@/lib/auth/session";
import { dictionaries } from "@/lib/i18n/dictionary";
import type { Language } from "@/types/i18n";
import type {
  EmployeeJoinRequest,
  EmployeeJoinRequestList,
} from "@/types/employee-join";
import type {
  AuthResponse,
  ForgotPasswordRequest,
  LoginRequest,
  MessageResponse,
  OtpSentResponse,
  RegisterableRole,
  RegisterRequest,
  RegisterResponse,
  ResetPasswordRequest,
  SendOtpRequest,
  VerifyOtpRequest,
  VerifyOtpResponse,
} from "@/types/auth";

/**
 * THE authentication API file (user rule, 2026-12-13): every
 * authentication call lives here — register, login, OTP send/verify,
 * forgot/reset password, Google, me, refresh, logout, and employee
 * join requests (owner approval is part of authentication).
 * All calls go through the one global client (src/lib/api/client.ts);
 * paths come from src/lib/api/endpoints.ts. Contract: src/types/auth.ts.
 *
 * No fake success: if the backend is down or auth is not built yet, the
 * request really fails and the UI shows an honest Bangla error.
 *
 * Temporary check mode (NEXT_PUBLIC_AUTH_MODE=local, the default until
 * backend auth exists): the same methods run against browser
 * localStorage via lib/auth/local-auth.ts so register/login ->
 * dashboard can be checked now. Set NEXT_PUBLIC_AUTH_MODE=api to use
 * the real backend contract below; production must use api.
 */
export const authApi = {
  login: (body: LoginRequest) =>
    isLocalAuthMode ? localAuth.login(body) : api.post<AuthResponse>(endpoints.auth.login, body),
  /**
   * Registration is multipart/form-data so the optional profile image
   * can ride along as the `image` file part; omitted when not chosen.
   */
  register: (body: RegisterRequest) => {
    if (isLocalAuthMode) return localAuth.register(body);
    const formData = new FormData();
    formData.append("name", body.name);
    formData.append("phone", body.phone);
    formData.append("email", body.email);
    formData.append("password", body.password);
    formData.append("role", body.role);
    if (body.image) formData.append("image", body.image);
    // Business info (ব্যবসায়ী only): text fields + optional photo/video.
    if (body.business) {
      formData.append("businessName", body.business.name);
      formData.append("businessCategory", body.business.category);
      formData.append("ownerName", body.business.ownerName);
      formData.append("businessPhone", normalisePhone(body.business.phone));
      if (body.business.email) formData.append("businessEmail", body.business.email);
      if (body.business.latitude) formData.append("businessLatitude", body.business.latitude);
      if (body.business.longitude) formData.append("businessLongitude", body.business.longitude);
      formData.append("businessLocation", body.business.location);
      for (const f of body.businessImages ?? []) formData.append("businessImages", f);
      if (body.businessVideo) formData.append("businessVideo", body.businessVideo);
    }
    // Employee business validation (কর্মচারী only): businessEmail OR
    // businessPhone — any one — identifies the seller; OTP goes there.
    if (body.employee) {
      if (body.employee.businessEmail) formData.append("businessEmail", body.employee.businessEmail);
      if (body.employee.businessPassword)
        formData.append("businessPassword", body.employee.businessPassword);
      if (body.employee.businessPhone)
        formData.append("businessPhone", normalisePhone(body.employee.businessPhone));
    }
    return api.post<RegisterResponse>(endpoints.auth.register, formData);
  },
  sendOtp: (body: SendOtpRequest) =>
    isLocalAuthMode
      ? localAuth.sendOtp(body)
      : api.post<OtpSentResponse>(endpoints.auth.sendOtp, body),
  verifyOtp: (body: VerifyOtpRequest) =>
    isLocalAuthMode
      ? localAuth.verifyOtp(body)
      : api.post<VerifyOtpResponse>(endpoints.auth.verifyOtp, body),
  forgotPassword: (body: ForgotPasswordRequest) =>
    isLocalAuthMode
      ? localAuth.forgotPassword(body)
      : api.post<OtpSentResponse>(endpoints.auth.forgotPassword, body),
  resetPassword: (body: ResetPasswordRequest) =>
    isLocalAuthMode
      ? localAuth.resetPassword(body)
      : api.post<MessageResponse>(endpoints.auth.resetPassword, body),
  /**
   * Browser-redirect URL that starts Google sign-in/registration.
   * The role is only sent from the registration page.
   */
  googleAuthUrl: (role?: RegisterableRole) =>
    `${env.NEXT_PUBLIC_API_URL}${endpoints.auth.google}${
      role ? `?role=${encodeURIComponent(role)}` : ""
    }`,
  me: () => (isLocalAuthMode ? localAuth.me() : api.get<SessionUser>(endpoints.auth.me)),
  logout: () =>
    isLocalAuthMode ? localAuth.logout() : api.post<MessageResponse>(endpoints.auth.logout),
  /** Rotate the httpOnly refresh cookie (global client also auto-retries on 401). */
  refresh: () =>
    isLocalAuthMode ? localAuth.me().then((user) => ({ user })) : api.post<AuthResponse>(endpoints.auth.refresh),
  /**
   * Start Google OAuth: probe the backend endpoint first; only a real
   * redirect sends the browser there, anything else throws so the UI
   * shows an honest popup instead of a browser error page.
   */
  startGoogle: async (role: RegisterableRole): Promise<void> => {
    const url = authApi.googleAuthUrl(role);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6000);
    try {
      const response = await fetch(url, {
        credentials: "include",
        redirect: "manual",
        signal: controller.signal,
      });
      if (response.type === "opaqueredirect" || (response.status >= 300 && response.status < 400)) {
        window.location.assign(url);
        return;
      }
      throw new Error(`Google auth endpoint answered ${response.status}`);
    } finally {
      clearTimeout(timeout);
    }
  },
  /** Employee join requests / owner approval (authentication gate). */
  joinRequests: {
    list: () =>
      isLocalAuthMode
        ? localAuth.listEmployeeJoinRequests()
        : api.get<EmployeeJoinRequestList>(endpoints.employees.joinRequests),
    approve: (joinRequestId: string) =>
      isLocalAuthMode
        ? localAuth.decideEmployeeJoinRequest(joinRequestId, "approved")
        : api.post<EmployeeJoinRequest>(endpoints.employees.approveJoinRequest(joinRequestId)),
    reject: (joinRequestId: string) =>
      isLocalAuthMode
        ? localAuth.decideEmployeeJoinRequest(joinRequestId, "rejected")
        : api.post<EmployeeJoinRequest>(endpoints.employees.rejectJoinRequest(joinRequestId)),
  },
};

export const SERVER_UNREACHABLE_MESSAGE = dictionaries.bn.common.serverUnreachable;

/**
 * Turn any auth failure into a message safe to show the user, in the
 * active UI language. Network failure / missing endpoint (404) / server
 * error (5xx) get the honest generic message; real 4xx validation/auth
 * errors show the backend's own message.
 */
export function authErrorMessage(error: unknown, language: Language = "bn"): string {
  const unreachable = dictionaries[language].common.serverUnreachable;
  if (error instanceof LocalAuthError) {
    const m = dictionaries[language].authForm;
    switch (error.code) {
      case "DUPLICATE_EMAIL":
        return m.localDuplicateEmail;
      case "DUPLICATE_PHONE":
        return m.localDuplicatePhone;
      case "INVALID_CREDENTIALS":
        return m.localInvalidCredentials;
      case "ACCOUNT_NOT_FOUND":
        return m.localAccountNotFound;
      case "OTP_INVALID":
        return m.localOtpInvalid;
      case "OTP_EXPIRED":
        return m.localOtpExpired;
      case "OTP_TOO_MANY_ATTEMPTS":
        return m.localOtpTooManyAttempts;
      case "OTP_REQUIRED":
        return m.employeeOtpRequired;
      case "EMPLOYEE_APPROVAL_PENDING":
        return m.employeeApprovalPending;
      case "EMPLOYEE_APPROVAL_REJECTED":
        return m.employeeApprovalRejected;
      default:
        return m.localStorageUnavailable;
    }
  }
  if (error instanceof ApiError) {
    if (error.status === 404 || error.status >= 500) return unreachable;
    return error.message;
  }
  return unreachable;
}
