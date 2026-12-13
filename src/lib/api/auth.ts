import { ApiError, api } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import type { SessionUser } from "@/lib/auth/session";
import type {
  AuthResponse,
  ForgotPasswordRequest,
  LoginRequest,
  MessageResponse,
  OtpSentResponse,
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
  register: (body: RegisterRequest) => api.post<RegisterResponse>(endpoints.auth.register, body),
  sendOtp: (body: SendOtpRequest) => api.post<OtpSentResponse>(endpoints.auth.sendOtp, body),
  verifyOtp: (body: VerifyOtpRequest) => api.post<AuthResponse>(endpoints.auth.verifyOtp, body),
  forgotPassword: (body: ForgotPasswordRequest) =>
    api.post<OtpSentResponse>(endpoints.auth.forgotPassword, body),
  resetPassword: (body: ResetPasswordRequest) =>
    api.post<MessageResponse>(endpoints.auth.resetPassword, body),
  me: () => api.get<SessionUser>(endpoints.auth.me),
  logout: () => api.post<MessageResponse>(endpoints.auth.logout),
};

export const SERVER_UNREACHABLE_MESSAGE =
  "সার্ভারের সাথে সংযোগ হচ্ছে না। কিছুক্ষণ পরে আবার চেষ্টা করুন।";

/**
 * Turn any auth failure into a Bangla message safe to show the user.
 * Network failure / missing endpoint (404) / server error (5xx) get the
 * honest generic message; real 4xx validation/auth errors show the
 * backend's own Bangla message.
 */
export function authErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 404 || error.status >= 500) return SERVER_UNREACHABLE_MESSAGE;
    return error.message;
  }
  return SERVER_UNREACHABLE_MESSAGE;
}
