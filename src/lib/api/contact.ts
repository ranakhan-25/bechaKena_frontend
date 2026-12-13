import { api } from "@/lib/api/client";
import { endpoints } from "@/lib/api/endpoints";
import { isLocalAuthMode } from "@/lib/config/env";
import type { ContactMessageInput, ContactMessageResult } from "@/types/contact";

/**
 * Contact message service. Contract: src/types/contact.ts.
 * Local check mode: stored in this browser only (honest UI copy);
 * api mode: POST to the backend.
 */
const LOCAL_KEY = "bechakena.contactMessages.v1";

export const contactService = {
  send: async (input: ContactMessageInput): Promise<ContactMessageResult> => {
    if (!isLocalAuthMode) {
      const result = await api.post<Omit<ContactMessageResult, "storedLocally">>(
        endpoints.contact,
        input,
      );
      return { ...result, storedLocally: false };
    }
    const result: ContactMessageResult = {
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      storedLocally: true,
    };
    try {
      const raw = window.localStorage.getItem(LOCAL_KEY);
      const existing = raw ? (JSON.parse(raw) as unknown[]) : [];
      const list = Array.isArray(existing) ? existing : [];
      list.push({ ...input, ...result });
      window.localStorage.setItem(LOCAL_KEY, JSON.stringify(list));
    } catch {
      // Storage unavailable: still report local-only honestly below.
    }
    return result;
  },
};
