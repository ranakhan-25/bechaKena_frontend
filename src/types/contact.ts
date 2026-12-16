/**
 * Contact message contract (backend phase must implement, no field
 * dropped): POST /api/v1/contact with ContactMessageInput ->
 * { id, createdAt }. Server stores name, email, phone, topic,
 * orderNumber, message, locale, createdAt and notifies admin.
 * Until backend exists, local check mode stores the message in this
 * browser only — the UI says so honestly, never claiming delivery
 * to a real inbox.
 */
export type ContactTopic =
  | "ORDER"
  | "BUSINESS_ACCOUNT"
  | "EMPLOYEE"
  | "PAYMENT"
  | "LEDGER"
  | "OTHER";

export interface ContactMessageInput {
  name: string;
  email: string;
  phone?: string;
  topic: ContactTopic;
  orderNumber?: string;
  message: string;
  locale: "bn" | "en";
}

export interface ContactMessageResult {
  id: string;
  createdAt: string;
  /** True while stored only in this browser (check mode). */
  storedLocally: boolean;
}
