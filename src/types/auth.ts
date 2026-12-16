import type { SessionUser } from "@/lib/auth/session";
import type { Role } from "@/lib/constants/roles";

/**
 * Auth API contract — frontend defines it now, backend auth phase must
 * implement exactly this (all under NEXT_PUBLIC_API_URL, i.e. /api/v1).
 * Auth session = httpOnly cookie set by the backend; no token is ever
 * stored in browser storage (see lib/api/client.ts).
 *
 *   POST /auth/login            LoginRequest          -> AuthResponse
 *   POST /auth/register         RegisterRequest (multipart/form-data,
 *                               optional `image` file) -> RegisterResponse
 *   POST /auth/otp/send         SendOtpRequest        -> OtpSentResponse
 *   POST /auth/otp/verify       VerifyOtpRequest      -> AuthResponse
 *   POST /auth/forgot-password  ForgotPasswordRequest -> OtpSentResponse
 *   POST /auth/reset-password   ResetPasswordRequest  -> { message: string }
 *   GET  /auth/me               —                     -> SessionUser
 *   POST /auth/refresh          —                     -> AuthResponse
 *   POST /auth/logout           —                     -> { message: string }
 *   GET  /auth/google[?role=]   —                     -> 302 to Google consent
 *        (sign-in + registration in one; role only from the register page,
 *         CUSTOMER|SHOPKEEPER|EMPLOYEE; callback sets the session cookie and
 *         redirects back to the frontend)
 *
 * Errors use the standard envelope { success:false, error:{code,message} }
 * with a Bangla message the UI can show as-is.
 *
 * Registration is multipart/form-data: text fields name, phone, email,
 * password, role, plus an OPTIONAL `image` file part (profile photo,
 * JPG/PNG/WebP, max 5 MB — backend must enforce the same limits, store
 * the image and return its URL as user.imageUrl). No image part means
 * the user skipped it; registration must succeed without one.
 *
 * BUSINESS REGISTRATION (user rule, 2026-12-13): when role is
 * SHOPKEEPER (ব্যবসায়ী), registration also carries the business info
 * as text fields businessName, businessCategory (stable category key
 * from lib/config/business-categories.ts; admin-managed categories
 * later), ownerName, businessPhone, businessLocation, plus REQUIRED
 * `businessImage` (JPG/PNG/WebP, max 5 MB — user rule, 2026-12-13)
 * and OPTIONAL `businessVideo` (MP4/WebM, max 50 MB) file parts.
 * Backend must require the text fields and businessImage for
 * SHOPKEEPER, ignore/reject them for other roles, store
 * the files and return the info as user.business (SessionUser).
 * Google sign-in as ব্যবসায়ী has no business form yet — completing
 * business info after Google OAuth is a backend-phase step.
 *
 * EMPLOYEE REGISTRATION (user rule, 2026-12-13, clarified same day):
 * role EMPLOYEE (কর্মচারী) validates which business they belong to by
 * giving the BUSINESS's email OR the BUSINESS's phone number as text
 * fields businessEmail / businessPhone — ANY ONE of the two is enough
 * (at least one required, both allowed; frontend validates, backend
 * must too) so the backend can resolve and link the employee to that
 * seller/business UUID from that contact. Business NAME is not a
 * validation field and is not collected for employees. If the
 * business EMAIL is given, businessPassword is also REQUIRED
 * (user rule, 2026-12-13): backend verifies it against the seller
 * account server-side and must never store or log it plainly.
 * Business phone alone needs no password. Employee data
 * is scoped to that seller only; owner approval and per-employee
 * tick-style permissions are granted by the owner afterwards
 * (backend/dashboard phase) — an employee never sees owner profit or
 * creditors, cannot delete/edit the ledger, discount limit and audit
 * log enforced server-side. Employee registration REQUIRES OTP
 * validation sent to the BUSINESS contact given: business phone if
 * given, otherwise business email. Register answers
 * { otpRequired: true, phone: <business contact the OTP went to>,
 * otpChannel: "businessPhone" | "businessEmail" }, and
 * POST /auth/otp/verify (purpose REGISTER, role EMPLOYEE, phone =
 * that business contact) completes OTP validation but does NOT set
 * a session: it answers { approvalPending: true, joinRequestId,
 * status: "pending" } and the request shows in that business
 * owner's dashboard (owner-approval gate, user rule 2026-12-13 —
 * see src/types/employee-join.ts). Only after the owner approves
 * may the employee log in (password or OTP) and use the employee
 * dashboard; pending/rejected logins must be refused server-side
 * with a clear Bangla message. Resend (POST /auth/otp/send,
 * purpose REGISTER) re-sends to the same business contact. No field may be dropped
 * (no-data-missed rule): name, phone, email, password, role, image,
 * businessEmail, businessPhone all need DB columns (businessPassword
 * is verification-only, never persisted plainly).
 *
 * Login/OTP requests carry the role the user picked
 * (ক্রেতা/ব্যবসায়ী/কর্মচারী on the public pages, ADMIN only from the
 * separate /admin/login and
 * /admin/register pages — user rule, 2026-12-13) for UX/routing only
 * — the backend MUST verify the account's real role server-side and
 * never trust the client-sent role for authorization or data access.
 *
 * ADMIN REGISTRATION (user rule, 2026-12-13): admin has separate
 * /admin/login + /admin/register pages (never linked from the navbar
 * or landing, never in the public role select). In production the
 * backend MUST protect admin registration server-side (project-owner
 * approval / invite / secret) — a public self-registration endpoint
 * that creates ADMIN accounts would be a critical hole. The frontend
 * check flow stays unblocked so the owner can test it locally.
 *
 * Identity uniqueness is PER ROLE (user rule, 2026-12-13): the same
 * email or the same phone number may hold a ক্রেতা, a ব্যবসায়ী AND a
 * কর্মচারী account — separate account per role. Backend must use DB
 * unique constraints on (email, role) and (phone, role), never global
 * uniqueness; login lookup is by identifier+role; OTP codes are
 * scoped by phone+role+purpose; Google account linking is per role.
 * "Already registered" errors must be role-aware (same email/phone in
 * the OTHER role is not a conflict).
 */

/** Roles offered in the public role select. ADMIN registers only via /admin/register. */
export type RegisterableRole = Exclude<Role, "ADMIN">;

/** Why an OTP was issued; backend must scope codes to their purpose. */
export type OtpPurpose = "LOGIN" | "REGISTER" | "PASSWORD_RESET";

export interface LoginRequest {
  /** Bangladeshi mobile (01XXXXXXXXX) or email. */
  identifier: string;
  password: string;
  /** Role picked on the login page (built-in or dynamic role key);
   *  backend verifies the real role. */
  role: string;
}

/** Business info a ব্যবসায়ী gives at registration (user rule, 2026-12-13). */
export interface BusinessInfoInput {
  /** ব্যবসার নাম */
  name: string;
  /** Stable category key (lib/config/business-categories.ts). */
  category: string;
  /** মালিকের নাম */
  ownerName: string;
  /** ব্যবসার ফোন নম্বর, Bangladeshi mobile normalised to 01XXXXXXXXX. */
  phone: string;
  /** ব্যবসার লোকেশন (user wording: লোকেশন, not ঠিকানা) */
  location: string;
  /** যোগাযোগের ইমেইল shown to buyers on product/business details. */
  email?: string;
  latitude?: string; longitude?: string;
}

/** Business info as stored/returned on the session user. */
export interface BusinessInfo extends BusinessInfoInput {
  /** Business UUID (backend session). */
  id?: string;
  /** Approval status: pending | approved | rejected | suspended. */
  status?: string;
  /** Business photo URL if given at registration, else null/absent. */
  imageUrl?: string | null;
  /** Business video URL if given and stored, else null/absent. */
  videoUrl?: string | null;
  /**
   * Original video file name when only metadata is kept (local check
   * mode cannot persist a video in localStorage).
   */
  videoName?: string | null;
}

/** Business validation contact a কর্মচারী gives: email OR phone, any one. */
export interface EmployeeLinkInput {
  /** ব্যবসার ইমেইল */
  businessEmail?: string;
  /** ব্যবসার ফোন নম্বর, normalised to 01XXXXXXXXX. */
  businessPhone?: string;
  /**
   * ব্যবসার পাসওয়ার্ড — REQUIRED when businessEmail is given,
   * verified server-side against the seller account; never returned
   * in SessionUser and never stored/logged plainly.
   */
  businessPassword?: string;
}

export interface RegisterRequest {
  name: string;
  /** Bangladeshi mobile, normalised to 01XXXXXXXXX. */
  phone: string;
  email: string;
  password: string;
  role: Role;
  /** Optional profile photo; sent as the multipart `image` file part. */
  image?: File;
  /** Required when role is SHOPKEEPER; omitted for other roles. */
  business?: BusinessInfoInput;
  /** Business photos 1–10 — REQUIRED for SHOPKEEPER; multipart `businessImages`. */
  businessImages?: File[];
  /** Optional business video; multipart `businessVideo` file part. */
  businessVideo?: File;
  /** Required when role is EMPLOYEE; omitted for other roles. */
  employee?: EmployeeLinkInput;
}

export interface SendOtpRequest {
  phone: string;
  purpose: OtpPurpose;
  /** Role picked on the login page (purpose LOGIN); backend verifies. */
  role?: string;
}

export interface VerifyOtpRequest {
  phone: string;
  otp: string;
  purpose: OtpPurpose;
  /** Role picked on the login page (purpose LOGIN); backend verifies. */
  role?: string;
}

export interface ForgotPasswordRequest {
  /** Bangladeshi mobile (01XXXXXXXXX) or email. */
  identifier: string;
  /** Which account (built-in or dynamic role) — same identifier may hold all. */
  role: string;
}

export interface ResetPasswordRequest {
  identifier: string;
  otp: string;
  newPassword: string;
  /** Which account (built-in or dynamic role) — OTP scoped by identifier+role. */
  role: string;
}

export interface AuthResponse {
  user: SessionUser;
}

/**
 * OTP verification either logs the user in, or — employee
 * registration only — leaves the join request PENDING owner
 * approval (no session). The UI shows the pending state, never a
 * dashboard, until the owner approves.
 */
export type VerifyOtpResponse =
  | AuthResponse
  | {
      approvalPending: true;
      joinRequestId: string;
      status: "pending";
    };

/**
 * Registration either logs the user straight in, or asks for phone OTP
 * verification first ({ otpRequired: true }) — the UI handles both.
 */
export type RegisterResponse =
  | AuthResponse
  | {
      otpRequired: true;
      /** Business contact the validation OTP was sent to. */
      phone: string;
      /** Which business contact received the OTP (employee validation). */
      otpChannel?: "businessPhone" | "businessEmail";
      /** Local check mode ONLY — real backend must never return this. */
      previewCode?: string;
    };

export interface OtpSentResponse {
  otpSent: true;
  /** Seconds until the user may request another code. */
  resendAfterSeconds: number;
  /**
   * ONLY in the temporary frontend local check mode
   * (NEXT_PUBLIC_AUTH_MODE=local): the code is shown in a popup so the
   * flow can be tested without SMS. The real backend must NEVER
   * return the code to the browser.
   */
  previewCode?: string;
}

export interface MessageResponse {
  message: string;
}
