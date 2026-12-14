/**
 * Admin অভিযোগ ও বিরোধ contract (user rules, 2026-12-14).
 * Complaints come from the contact form (POST /contact); admin
 * sees complainant + related user (against / in favour), can link
 * the related user, and message them in-site / email / SMS.
 * Admin-only endpoints, enforced server-side.
 */
export interface ComplaintUser {
  id: string;
  name: string;
  role: string;
  email: string | null;
  phone: string | null;
  imageUrl: string | null;
}

export interface ComplaintMessageLog {
  id: string;
  recipientUserId: string;
  channel: "in_site" | "email" | "sms";
  subject: string | null;
  body: string;
  status: "sent" | "not_configured" | "failed";
  error: string | null;
  createdAt: string;
}

export interface Complaint {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  topic: string;
  orderNumber: string | null;
  message: string;
  locale: string | null;
  status: "new" | "read" | "resolved";
  relation: "against" | "for" | null;
  complainant: ComplaintUser | null;
  relatedUser: ComplaintUser | null;
  createdAt: string;
  updatedAt: string;
  messageLogs: ComplaintMessageLog[];
}

export interface ComplaintList {
  items: Complaint[];
}

export interface ComplaintMessageResult {
  results: { channel: string; status: string; error: string | null }[];
  complaint: Complaint;
}
