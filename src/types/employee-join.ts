/**
 * Employee join-request / owner-approval contract (user rule,
 * 2026-12-13): OTP validation alone does NOT let a কর্মচারী join a
 * business. After OTP verification the request stays PENDING and a
 * message shows in that business owner's (ব্যবসায়ী) dashboard; only
 * if the owner approves may the employee log in and use the employee
 * dashboard — otherwise (pending or rejected) they cannot.
 *
 * Backend phase must implement (all under /api/v1, seller-scoped by
 * the seller/business UUID resolved from the business email/phone;
 * an owner only ever sees/decides requests for their OWN business):
 *
 *   GET   /employees/join-requests            -> { items: EmployeeJoinRequest[] }
 *         (owner session; pending + decided requests for own business)
 *   POST  /employees/join-requests/:id/approve -> EmployeeJoinRequest
 *   POST  /employees/join-requests/:id/reject  -> EmployeeJoinRequest
 *
 * and notify the owner (GET /notifications item, href
 * /dashboard/employees) when a request arrives. No field may be
 * dropped (no-data-missed rule): id, employeeId, sellerId,
 * employee name/phone/email, businessEmail/businessPhone used,
 * otpVerifiedAt, status, requestedAt, decidedAt, decidedBy all need
 * DB columns. Employee login (password + OTP) and every employee API
 * must reject status != "approved" server-side, not just in the UI.
 */

export type EmployeeApprovalStatus = "pending" | "approved" | "rejected";

export interface EmployeeJoinRequest {
  /** Join request id (stable across approve/reject). */
  id: string;
  /** Employee account id. */
  employeeId: string;
  employeeName: string;
  employeePhone: string;
  employeeEmail: string;
  employeeImageUrl?: string | null;
  /** Seller/business UUID once resolved; null until the business exists. */
  sellerId: string | null;
  /** Business contact the employee used to link (email OR phone). */
  businessEmail?: string;
  businessPhone?: string;
  /** When the business-contact OTP was verified. */
  otpVerifiedAt: string;
  status: EmployeeApprovalStatus;
  /** When the request reached the owner (OTP verification time). */
  requestedAt: string;
  /** When the owner decided; null while pending. */
  decidedAt: string | null;
  /** Owner account id that decided; null while pending. */
  decidedBy: string | null;
}

export interface EmployeeJoinRequestList {
  items: EmployeeJoinRequest[];
}
