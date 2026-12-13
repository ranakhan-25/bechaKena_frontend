import { ApiError, api } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import { env } from "@/lib/config/env";
import type { SessionUser } from "@/lib/auth/session";
import { dictionaries } from "@/lib/i18n/dictionary";
import type { Language } from "@/types/i18n";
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
} from "@/types/auth";

/**
 * The single auth service — every auth page calls these, never the API
 * client directly. Contract: src/types/auth.ts.
 *
 * No fake success: if the backend is down or auth is not built yet, the
 * request really fails and the UI shows an honest Bangla error.
 */
export const authApi = {
  login: (body: LoginRequest) => api.post<AuthResponse>(endpoints.auth.login, body),
  /**
   * Registration is multipart/form-data so the optional profile image
   * can ride along as the `image` file part; omitted when not chosen.
   */
  register: (body: RegisterRequest) => {
    const formData = new FormData();
    formData.append("name", body.name);
    formData.append("phone", body.phone);
    formData.append("email", body.email);
    formData.append("password", body.password);
    formData.append("role", body.role);
    if (body.image) formData.append("image", body.image);
    return api.post<RegisterResponse>(endpoints.auth.register, formData);
  },
  sendOtp: (body: SendOtpRequest) => api.post<OtpSentResponse>(endpoints.auth.sendOtp, body),
  verifyOtp: (body: VerifyOtpRequest) => api.post<AuthResponse>(endpoints.auth.verifyOtp, body),
  forgotPassword: (body: ForgotPasswordRequest) =>
    api.post<OtpSentResponse>(endpoints.auth.forgotPassword, body),
  resetPassword: (body: ResetPasswordRequest) =>
    api.post<MessageResponse>(endpoints.auth.resetPassword, body),
  /**
   * Browser-redirect URL that starts Google sign-in/registration.
   * The role is only sent from the registration page.
   */
  googleAuthUrl: (role?: RegisterableRole) =>
    `${env.NEXT_PUBLIC_API_URL}${endpoints.auth.google}${
      role ? `?role=${encodeURIComponent(role)}` : ""
    }`,
  me: () => api.get<SessionUser>(endpoints.auth.me),
  logout: () => api.post<MessageResponse>(endpoints.auth.logout),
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
  if (error instanceof ApiError) {
    if (error.status === 404 || error.status >= 500) return unreachable;
    return error.message;
  }
  return unreachable;
}
