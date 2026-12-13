import type { SessionUser } from "@/lib/auth/session";
import type { Role } from "@/lib/constants/roles";

/**
 * Auth API contract — frontend defines it now, backend auth phase must
 * implement exactly this (all under NEXT_PUBLIC_API_URL, i.e. /api/v1).
 * Auth session = httpOnly cookie set by the backend; no token is ever
 * stored in browser storage (see lib/api/client.ts).
 *
 *   POST /auth/login            LoginRequest          -> AuthResponse
 *   POST /auth/register         RegisterRequest       -> RegisterResponse
 *   POST /auth/otp/send         SendOtpRequest        -> OtpSentResponse
 *   POST /auth/otp/verify       VerifyOtpRequest      -> AuthResponse
 *   POST /auth/forgot-password  ForgotPasswordRequest -> OtpSentResponse
 *   POST /auth/reset-password   ResetPasswordRequest  -> { message: string }
 *   GET  /auth/me               —                     -> SessionUser
 *   POST /auth/refresh          —                     -> AuthResponse
 *   POST /auth/logout           —                     -> { message: string }
 *   GET  /auth/google[?role=]   —                     -> 302 to Google consent
 *        (sign-in + registration in one; role only from the register page,
 *         CUSTOMER|SHOPKEEPER; callback sets the session cookie and
 *         redirects back to the frontend)
 *
 * Errors use the standard envelope { success:false, error:{code,message} }
 * with a Bangla message the UI can show as-is.
 */

/** Roles a visitor may self-register as. ADMIN can never register. */
export type RegisterableRole = Exclude<Role, "ADMIN">;

/** Why an OTP was issued; backend must scope codes to their purpose. */
export type OtpPurpose = "LOGIN" | "REGISTER" | "PASSWORD_RESET";

export interface LoginRequest {
  /** Bangladeshi mobile (01XXXXXXXXX) or email. */
  identifier: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  /** Bangladeshi mobile, normalised to 01XXXXXXXXX. */
  phone: string;
  email: string;
  password: string;
  role: RegisterableRole;
}

export interface SendOtpRequest {
  phone: string;
  purpose: OtpPurpose;
}

export interface VerifyOtpRequest {
  phone: string;
  otp: string;
  purpose: OtpPurpose;
}

export interface ForgotPasswordRequest {
  /** Bangladeshi mobile (01XXXXXXXXX) or email. */
  identifier: string;
}

export interface ResetPasswordRequest {
  identifier: string;
  otp: string;
  newPassword: string;
}

export interface AuthResponse {
  user: SessionUser;
}

/**
 * Registration either logs the user straight in, or asks for phone OTP
 * verification first ({ otpRequired: true }) — the UI handles both.
 */
export type RegisterResponse = AuthResponse | { otpRequired: true; phone: string };

export interface OtpSentResponse {
  otpSent: true;
  /** Seconds until the user may request another code. */
  resendAfterSeconds: number;
}

export interface MessageResponse {
  message: string;
}
