import type { SessionUser } from "@/lib/auth/session";
import type { Role } from "@/lib/constants/roles";
import type {
  AuthResponse,
  BusinessInfo,
  EmployeeLinkInput,
  ForgotPasswordRequest,
  LoginRequest,
  MessageResponse,
  OtpPurpose,
  OtpSentResponse,
  RegisterRequest,
  RegisterResponse,
  ResetPasswordRequest,
  SendOtpRequest,
  VerifyOtpRequest,
  VerifyOtpResponse,
} from "@/types/auth";
import type {
  EmployeeApprovalStatus,
  EmployeeJoinRequest,
  EmployeeJoinRequestList,
} from "@/types/employee-join";

/**
 * TEMPORARY frontend-only check mode (NEXT_PUBLIC_AUTH_MODE=local).
 *
 * Backend auth does not exist yet, so this lets the owner check the
 * real register -> dashboard / login -> dashboard flow in the browser.
 * Accounts live ONLY in this browser's localStorage — nothing is sent
 * anywhere, and this is NOT production auth. When backend auth lands,
 * set NEXT_PUBLIC_AUTH_MODE=api and the same UI uses the API contract
 * in src/types/auth.ts (see src/lib/api/auth.ts, which switches here).
 *
 * Rules kept identical to the planned backend:
 * - identity uniqueness is PER ROLE: same email/phone may hold a
 *   ক্রেতা, a ব্যবসায়ী, a কর্মচারী and an admin account, never two same-role;
 * - passwords are stored only as a salted SHA-256 hash, never plain;
 * - OTP codes are scoped by identifier+role+purpose, expire in
 *   5 minutes and allow at most 5 wrong attempts. In check mode the
 *   code is shown in a popup (previewCode) instead of SMS/email;
 * - employee owner-approval gate (user rule, 2026-12-13): after
 *   OTP verification an employee join request is PENDING and shows
 *   in that business owner's dashboard; only an owner-approved
 *   employee can log in / use the dashboard. In check mode the
 *   owner must register/login in this same browser to approve —
 *   requests match the business account by business email/phone.
 */

export type LocalAuthErrorCode =
  | "DUPLICATE_EMAIL"
  | "DUPLICATE_PHONE"
  | "INVALID_CREDENTIALS"
  | "ACCOUNT_NOT_FOUND"
  | "OTP_INVALID"
  | "OTP_EXPIRED"
  | "OTP_TOO_MANY_ATTEMPTS"
  | "OTP_REQUIRED"
  | "EMPLOYEE_APPROVAL_PENDING"
  | "EMPLOYEE_APPROVAL_REJECTED"
  | "JOIN_REQUEST_NOT_FOUND"
  | "NO_SESSION"
  | "STORAGE_UNAVAILABLE";

export class LocalAuthError extends Error {
  readonly code: LocalAuthErrorCode;

  constructor(code: LocalAuthErrorCode) {
    super(code);
    this.name = "LocalAuthError";
    this.code = code;
  }
}

interface LocalAccount {
  id: string;
  name: string;
  phone: string;
  email: string;
  role: Role;
  salt: string;
  passwordHash: string;
  /** Downscaled data URL, or null when no photo / it did not fit. */
  imageUrl: string | null;
  /**
   * Business info for ব্যবসায়ী accounts (user rule, 2026-12-13).
   * Photo is a downscaled data URL; the optional video itself cannot
   * live in localStorage, so only its file name is kept locally —
   * in API mode the real file is uploaded as `businessVideo`.
   */
  business?: BusinessInfo;
  /**
   * Business validation contact for কর্মচারী (user rule, 2026-12-13).
   * The business password itself is never stored — only a salted hash
   * for check mode, and it is stripped from SessionUser.
   */
  employee?: EmployeeLinkInput & {
    businessPasswordHash?: string;
    businessPasswordSalt?: string;
    /** Owner-approval gate (user rule, 2026-12-13). */
    approvalStatus?: EmployeeApprovalStatus;
    joinRequestId?: string;
    /** Matched seller/business account id in this browser, if any. */
    sellerAccountId?: string | null;
    otpVerifiedAt?: string;
    requestedAt?: string;
    decidedAt?: string | null;
    decidedBy?: string | null;
  };
  /** Employee accounts must OTP-verify before first login. */
  otpVerified?: boolean;
  createdAt: string;
}

interface LocalSession {
  accountId: string;
  role: Role;
  createdAt: string;
}

interface LocalOtp {
  accountId: string;
  purpose: OtpPurpose;
  role: Role;
  salt: string;
  codeHash: string;
  expiresAt: number;
  attempts: number;
}

const ACCOUNTS_KEY = "bechakena.localAuth.accounts.v1";
const SESSION_KEY = "bechakena.localAuth.session.v1";
const OTPS_KEY = "bechakena.localAuth.otps.v1";
const OTP_TTL_MS = 5 * 60 * 1000;
const OTP_MAX_ATTEMPTS = 5;
const OTP_RESEND_SECONDS = 60;
/** Profile photos are downscaled to at most this many px per side. */
const IMAGE_MAX_PX = 256;

function storage(): Storage {
  if (typeof window === "undefined") throw new LocalAuthError("STORAGE_UNAVAILABLE");
  return window.localStorage;
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = storage().getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown): void {
  storage().setItem(key, JSON.stringify(value));
}

function readAccounts(): LocalAccount[] {
  const accounts = readJson<LocalAccount[]>(ACCOUNTS_KEY, []);
  return Array.isArray(accounts) ? accounts : [];
}

function saveAccounts(accounts: LocalAccount[]): void {
  writeJson(ACCOUNTS_KEY, accounts);
}

function readOtps(): Record<string, LocalOtp> {
  const otps = readJson<Record<string, LocalOtp>>(OTPS_KEY, {});
  return otps && typeof otps === "object" ? otps : {};
}

function otpKey(purpose: OtpPurpose, role: string, identifier: string): string {
  return `${purpose}:${role}:${identifier}`;
}

export function normalisePhone(value: string): string {
  return value
    .trim()
    .replace(/^\+?880/, "0")
    .replace(/[\s-]/g, "");
}

export function normaliseIdentifier(value: string): string {
  const trimmed = value.trim();
  return trimmed.includes("@") ? trimmed.toLowerCase() : normalisePhone(trimmed);
}

function findAccount(
  accounts: LocalAccount[],
  identifier: string,
  role: string,
): LocalAccount | undefined {
  const id = normaliseIdentifier(identifier);
  return accounts.find(
    (account) => account.role === role && (account.email === id || account.phone === id),
  );
}

function toSessionUser(account: LocalAccount): SessionUser {
  return {
    id: account.id,
    name: account.name,
    phone: account.phone,
    email: account.email,
    role: account.role,
    imageUrl: account.imageUrl,
    ...(account.business ? { business: account.business } : {}),
    ...(account.employee
      ? {
          employee: {
            ...(account.employee.businessEmail
              ? { businessEmail: account.employee.businessEmail }
              : {}),
            ...(account.employee.businessPhone
              ? { businessPhone: account.employee.businessPhone }
              : {}),
            approvalStatus: employeeApprovalStatus(account),
            ...(account.employee.joinRequestId
              ? { joinRequestId: account.employee.joinRequestId }
              : {}),
            sellerId: account.employee.sellerAccountId ?? null,
          },
        }
      : {}),
  };
}

function randomHex(bytes: number): string {
  const buffer = new Uint8Array(bytes);
  crypto.getRandomValues(buffer);
  return Array.from(buffer, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function hashSecret(salt: string, secret: string): Promise<string> {
  const text = `${salt}:${secret}`;
  if (crypto?.subtle) {
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
    return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join(
      "",
    );
  }
  // Non-secure context fallback (check mode only): FNV-1a, still never plain.
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return `fnv:${(hash >>> 0).toString(16)}`;
}

/**
 * Downscale the optional profile photo so it fits localStorage.
 * Returns null on any failure — registration must never break on a photo.
 */
async function imageToDataUrl(file: File): Promise<string | null> {
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, IMAGE_MAX_PX / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext("2d");
    if (!context) return null;
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    return canvas.toDataURL("image/jpeg", 0.82);
  } catch {
    return null;
  }
}


/**
 * Approval status of an employee account. Accounts created before
 * the approval gate existed (OTP-verified, no status stored) are
 * treated as approved so nobody is locked out by the upgrade; every
 * new registration goes through pending -> owner decision.
 */
export function employeeApprovalStatus(
  account: LocalAccount,
): EmployeeApprovalStatus | undefined {
  if (account.role !== "EMPLOYEE") return undefined;
  if (account.employee?.approvalStatus) return account.employee.approvalStatus;
  return account.otpVerified ? "approved" : undefined;
}

/** Seller/business account an employee request belongs to, if registered here. */
function findSellerForEmployee(
  accounts: LocalAccount[],
  employee: LocalAccount,
): LocalAccount | undefined {
  const businessEmail = employee.employee?.businessEmail;
  const businessPhone = employee.employee?.businessPhone;
  const sellers = accounts.filter((account) => account.role === "SHOPKEEPER");
  // Business email identifies the owner account; business phone
  // matches the business phone (or the owner's own phone).
  return (
    (businessEmail
      ? sellers.find((seller) => seller.email === businessEmail)
      : undefined) ??
    (businessPhone
      ? sellers.find(
          (seller) => seller.business?.phone === businessPhone || seller.phone === businessPhone,
        )
      : undefined)
  );
}

function assertEmployeeCanLogin(account: LocalAccount): void {
  if (account.role !== "EMPLOYEE") return;
  if (account.otpVerified === false) throw new LocalAuthError("OTP_REQUIRED");
  const status = employeeApprovalStatus(account);
  if (status === "pending") throw new LocalAuthError("EMPLOYEE_APPROVAL_PENDING");
  if (status === "rejected") throw new LocalAuthError("EMPLOYEE_APPROVAL_REJECTED");
}

function toJoinRequest(
  accounts: LocalAccount[],
  employee: LocalAccount,
): EmployeeJoinRequest {
  const seller = findSellerForEmployee(accounts, employee);
  const requestedAt =
    employee.employee?.requestedAt ?? employee.employee?.otpVerifiedAt ?? employee.createdAt;
  return {
    id: employee.employee?.joinRequestId ?? employee.id,
    employeeId: employee.id,
    employeeName: employee.name,
    employeePhone: employee.phone,
    employeeEmail: employee.email,
    employeeImageUrl: employee.imageUrl,
    sellerId: seller?.id ?? employee.employee?.sellerAccountId ?? null,
    ...(employee.employee?.businessEmail
      ? { businessEmail: employee.employee.businessEmail }
      : {}),
    ...(employee.employee?.businessPhone
      ? { businessPhone: employee.employee.businessPhone }
      : {}),
    otpVerifiedAt: employee.employee?.otpVerifiedAt ?? requestedAt,
    status: employeeApprovalStatus(employee) ?? "pending",
    requestedAt,
    decidedAt: employee.employee?.decidedAt ?? null,
    decidedBy: employee.employee?.decidedBy ?? null,
  };
}

/** Join requests belonging to one owner account only (never others'). */
function joinRequestsForOwner(
  accounts: LocalAccount[],
  owner: LocalAccount,
): EmployeeJoinRequest[] {
  return accounts
    .filter(
      (account) =>
        account.role === "EMPLOYEE" &&
        account.otpVerified === true &&
        findSellerForEmployee(accounts, account)?.id === owner.id,
    )
    .map((employee) => toJoinRequest(accounts, employee))
    .sort((a, b) => b.requestedAt.localeCompare(a.requestedAt));
}

function currentOwnerAccount(): LocalAccount {
  const session = readJson<LocalSession | null>(SESSION_KEY, null);
  const owner = session
    ? readAccounts().find(
        (item) => item.id === session.accountId && item.role === "SHOPKEEPER",
      )
    : undefined;
  if (!owner) throw new LocalAuthError("NO_SESSION");
  return owner;
}

function startSession(account: LocalAccount): AuthResponse {
  const session: LocalSession = {
    accountId: account.id,
    role: account.role,
    createdAt: new Date().toISOString(),
  };
  writeJson(SESSION_KEY, session);
  return { user: toSessionUser(account) };
}

async function issueOtp(
  account: LocalAccount,
  purpose: OtpPurpose,
  identifier: string,
): Promise<OtpSentResponse> {
  const code = String(Math.floor(100000 + Math.random() * 900000));
  const salt = randomHex(8);
  const otps = readOtps();
  otps[otpKey(purpose, account.role, normaliseIdentifier(identifier))] = {
    accountId: account.id,
    purpose,
    role: account.role,
    salt,
    codeHash: await hashSecret(salt, code),
    expiresAt: Date.now() + OTP_TTL_MS,
    attempts: 0,
  };
  writeJson(OTPS_KEY, otps);
  // previewCode exists ONLY in local check mode so the flow can be
  // tested without SMS; api mode never returns a code to the browser.
  return { otpSent: true, resendAfterSeconds: OTP_RESEND_SECONDS, previewCode: code };
}

async function verifyOtpRecord(
  purpose: OtpPurpose,
  role: string,
  identifier: string,
  code: string,
): Promise<LocalAccount> {
  const key = otpKey(purpose, role, normaliseIdentifier(identifier));
  const otps = readOtps();
  const record = otps[key];
  if (!record) throw new LocalAuthError("OTP_INVALID");
  if (Date.now() > record.expiresAt) {
    delete otps[key];
    writeJson(OTPS_KEY, otps);
    throw new LocalAuthError("OTP_EXPIRED");
  }
  if (record.attempts >= OTP_MAX_ATTEMPTS) {
    delete otps[key];
    writeJson(OTPS_KEY, otps);
    throw new LocalAuthError("OTP_TOO_MANY_ATTEMPTS");
  }
  if ((await hashSecret(record.salt, code)) !== record.codeHash) {
    record.attempts += 1;
    otps[key] = record;
    writeJson(OTPS_KEY, otps);
    throw new LocalAuthError(
      record.attempts >= OTP_MAX_ATTEMPTS ? "OTP_TOO_MANY_ATTEMPTS" : "OTP_INVALID",
    );
  }
  delete otps[key];
  writeJson(OTPS_KEY, otps);
  const account = readAccounts().find((item) => item.id === record.accountId);
  if (!account) throw new LocalAuthError("ACCOUNT_NOT_FOUND");
  return account;
}

/** Local check-mode implementation of the auth contract. */
export const localAuth = {
  async register(body: RegisterRequest): Promise<RegisterResponse> {
    const accounts = readAccounts();
    const email = body.email.trim().toLowerCase();
    const phone = normalisePhone(body.phone);
    if (accounts.some((a) => a.role === body.role && a.email === email)) {
      throw new LocalAuthError("DUPLICATE_EMAIL");
    }
    if (accounts.some((a) => a.role === body.role && a.phone === phone)) {
      throw new LocalAuthError("DUPLICATE_PHONE");
    }
    const salt = randomHex(16);
    // Business password (employee + business email): hash only, never plain.
    const businessPasswordSalt = body.employee?.businessPassword ? randomHex(16) : undefined;
    const businessPasswordHash =
      body.employee?.businessPassword && businessPasswordSalt
        ? await hashSecret(businessPasswordSalt, body.employee.businessPassword)
        : undefined;
    const account: LocalAccount = {
      id: crypto.randomUUID(),
      name: body.name.trim(),
      phone,
      email,
      role: body.role,
      salt,
      passwordHash: await hashSecret(salt, body.password),
      imageUrl: body.image ? await imageToDataUrl(body.image) : null,
      ...(body.business
        ? {
            business: {
              name: body.business.name.trim(),
              category: body.business.category,
              ownerName: body.business.ownerName.trim(),
              phone: normalisePhone(body.business.phone),
              location: body.business.location.trim(),
              imageUrl: body.businessImages?.[0] ? await imageToDataUrl(body.businessImages[0]) : null,
              videoUrl: null,
              videoName: body.businessVideo ? body.businessVideo.name : null,
            },
          }
        : {}),
      ...(body.employee
        ? {
            employee: {
              ...(body.employee.businessEmail?.trim()
                ? { businessEmail: body.employee.businessEmail.trim().toLowerCase() }
                : {}),
              ...(body.employee.businessPhone?.trim()
                ? { businessPhone: normalisePhone(body.employee.businessPhone) }
                : {}),
              ...(businessPasswordHash && businessPasswordSalt
                ? { businessPasswordHash, businessPasswordSalt }
                : {}),
            },
            otpVerified: false,
          }
        : {}),
      createdAt: new Date().toISOString(),
    };
    try {
      saveAccounts([...accounts, account]);
    } catch {
      // Quota (usually a photo): retry once without the images.
      account.imageUrl = null;
      if (account.business) account.business = { ...account.business, imageUrl: null };
      try {
        saveAccounts([...accounts, account]);
      } catch {
        throw new LocalAuthError("STORAGE_UNAVAILABLE");
      }
    }
    // Employee registration (user rule, 2026-12-13): validation OTP
    // goes to the BUSINESS contact given — business phone if given,
    // otherwise business email — no session until verified.
    if (body.role === "EMPLOYEE") {
      const businessPhone = account.employee?.businessPhone;
      const destination = businessPhone ?? account.employee?.businessEmail ?? phone;
      const otp = await issueOtp(account, "REGISTER", destination);
      return {
        otpRequired: true,
        phone: destination,
        otpChannel: businessPhone ? "businessPhone" : "businessEmail",
        previewCode: otp.previewCode,
      };
    }
    return startSession(account);
  },

  async login(body: LoginRequest): Promise<AuthResponse> {
    const account = findAccount(readAccounts(), body.identifier, body.role);
    if (!account || (await hashSecret(account.salt, body.password)) !== account.passwordHash) {
      throw new LocalAuthError("INVALID_CREDENTIALS");
    }
    assertEmployeeCanLogin(account);
    return startSession(account);
  },

  async sendOtp(body: SendOtpRequest): Promise<OtpSentResponse> {
    if (!body.role) throw new LocalAuthError("ACCOUNT_NOT_FOUND");
    // Employee REGISTER resend: identifier is the BUSINESS contact the
    // validation OTP goes to, not the employee's own phone/email.
    const account =
      body.purpose === "REGISTER" && body.role === "EMPLOYEE"
        ? readAccounts().find(
            (item) =>
              item.role === "EMPLOYEE" &&
              item.otpVerified === false &&
              (item.employee?.businessPhone === normaliseIdentifier(body.phone) ||
                item.employee?.businessEmail === normaliseIdentifier(body.phone)),
          )
        : findAccount(readAccounts(), body.phone, body.role);
    if (!account) throw new LocalAuthError("ACCOUNT_NOT_FOUND");
    // Pending/rejected employees cannot log in by OTP either.
    if (body.purpose === "LOGIN") assertEmployeeCanLogin(account);
    return issueOtp(account, body.purpose, body.phone);
  },

  async verifyOtp(body: VerifyOtpRequest): Promise<VerifyOtpResponse> {
    if (!body.role) throw new LocalAuthError("OTP_INVALID");
    const account = await verifyOtpRecord(body.purpose, body.role, body.phone, body.otp);
    if (account.role === "EMPLOYEE" && account.otpVerified === false) {
      // Owner-approval gate (user rule, 2026-12-13): OTP verified
      // only creates a PENDING join request for the business owner —
      // no session, no dashboard until the owner approves.
      const accounts = readAccounts();
      const now = new Date().toISOString();
      const seller = findSellerForEmployee(accounts, account);
      const verified: LocalAccount = {
        ...account,
        otpVerified: true,
        employee: {
          ...account.employee,
          approvalStatus: "pending",
          joinRequestId: account.employee?.joinRequestId ?? crypto.randomUUID(),
          sellerAccountId: seller?.id ?? null,
          otpVerifiedAt: now,
          requestedAt: now,
          decidedAt: null,
          decidedBy: null,
        },
      };
      saveAccounts(accounts.map((item) => (item.id === account.id ? verified : item)));
      return {
        approvalPending: true,
        joinRequestId: verified.employee?.joinRequestId ?? verified.id,
        status: "pending",
      };
    }
    assertEmployeeCanLogin(account);
    return startSession(account);
  },

  /** Owner-only: join requests for the logged-in owner's business. */
  async listEmployeeJoinRequests(): Promise<EmployeeJoinRequestList> {
    const owner = currentOwnerAccount();
    return { items: joinRequestsForOwner(readAccounts(), owner) };
  },

  /** Owner-only: approve/reject one pending request for own business. */
  async decideEmployeeJoinRequest(
    joinRequestId: string,
    decision: "approved" | "rejected",
  ): Promise<EmployeeJoinRequest> {
    const owner = currentOwnerAccount();
    const accounts = readAccounts();
    const employee = accounts.find(
      (account) =>
        account.role === "EMPLOYEE" &&
        account.otpVerified === true &&
        (account.employee?.joinRequestId ?? account.id) === joinRequestId &&
        findSellerForEmployee(accounts, account)?.id === owner.id,
    );
    if (!employee) throw new LocalAuthError("JOIN_REQUEST_NOT_FOUND");
    const decided: LocalAccount = {
      ...employee,
      employee: {
        ...employee.employee,
        approvalStatus: decision,
        joinRequestId: employee.employee?.joinRequestId ?? employee.id,
        sellerAccountId: owner.id,
        decidedAt: new Date().toISOString(),
        decidedBy: owner.id,
      },
    };
    const next = accounts.map((item) => (item.id === employee.id ? decided : item));
    saveAccounts(next);
    return toJoinRequest(next, decided);
  },

  async forgotPassword(body: ForgotPasswordRequest): Promise<OtpSentResponse> {
    const account = findAccount(readAccounts(), body.identifier, body.role);
    if (!account) throw new LocalAuthError("ACCOUNT_NOT_FOUND");
    return issueOtp(account, "PASSWORD_RESET", body.identifier);
  },

  async resetPassword(body: ResetPasswordRequest): Promise<MessageResponse> {
    const account = await verifyOtpRecord("PASSWORD_RESET", body.role, body.identifier, body.otp);
    const accounts = readAccounts();
    const salt = randomHex(16);
    const updated: LocalAccount = {
      ...account,
      salt,
      passwordHash: await hashSecret(salt, body.newPassword),
    };
    saveAccounts(accounts.map((item) => (item.id === account.id ? updated : item)));
    return { message: "PASSWORD_RESET" };
  },

  async me(): Promise<SessionUser> {
    const session = readJson<LocalSession | null>(SESSION_KEY, null);
    const account = session
      ? readAccounts().find((item) => item.id === session.accountId && item.role === session.role)
      : undefined;
    if (!account) throw new LocalAuthError("NO_SESSION");
    return toSessionUser(account);
  },

  async logout(): Promise<MessageResponse> {
    storage().removeItem(SESSION_KEY);
    return { message: "LOGGED_OUT" };
  },
};
