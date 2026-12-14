"use client";

import { useState } from "react";

import { useRoleLabel } from "@/components/admin/admin-management-roles";
import { AdminBadge, useAdminConfirm } from "@/components/admin/admin-shared";
import { CentreModal } from "@/components/ui/centre-modal";
import { Input } from "@/components/ui/input";
import { complaintsService } from "@/lib/api/project-api";
import { useLanguage } from "@/lib/i18n/language-context";

export interface NotificationRecipient {
  id: string;
  name: string;
  role: string;
}

/**
 * Admin → any user notification (user rule, 2026-12-14): one
 * shared compose modal used from the ব্যবহারকারী list/detail.
 * Recipient is the exact role account; the notification shows
 * only in that account's bell + notifications page. Banned/
 * deleted recipients are blocked server-side with an honest
 * centre-modal error. Permission: notification.send (backend).
 */
export function SendNotificationModal({
  recipient,
  onClose,
}: {
  recipient: NotificationRecipient;
  onClose: () => void;
}) {
  const { t } = useLanguage();
  const c = t.complaints;
  const roleLabel = useRoleLabel();
  const { ask, modals } = useAdminConfirm();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [href, setHref] = useState("");

  return (
    <>
      <CentreModal
          open
          kind="info"
          title={c.sendNotification}
          message={`${c.recipient}: ${recipient.name}`}
          onClose={onClose}
          actions={[
            {
              label: c.send,
              primary: true,
              onClick: () => {
                if (!title.trim() || !body.trim()) return;
                ask({
                  message: c.confirmSend(recipient.name),
                  action: () =>
                    complaintsService.notifyUser(recipient.id, {
                      title: title.trim(),
                      body: body.trim(),
                      href: href.trim() || undefined,
                    }),
                  successMessage: c.notifSent(recipient.name),
                  onDone: onClose,
                });
              },
            },
          ]}
        >
          <div className="space-y-3 text-left">
            <p className="flex flex-wrap items-center gap-2 text-sm text-stone-700">
              <span className="font-semibold">{recipient.name}</span>
              <AdminBadge>{roleLabel(recipient.role)}</AdminBadge>
            </p>
            <label className="block text-sm font-medium text-stone-800">
              {c.notifTitle}
              <Input
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                className="mt-1"
                maxLength={160}
              />
            </label>
            <label className="block text-sm font-medium text-stone-800">
              {c.notifBody}
              <textarea
                value={body}
                onChange={(event) => setBody(event.target.value)}
                rows={4}
                maxLength={2000}
                className="mt-1 w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
              />
            </label>
            <label className="block text-sm font-medium text-stone-800">
              {c.notifLink}
              <Input
                value={href}
                onChange={(event) => setHref(event.target.value)}
                className="mt-1"
                placeholder="/notifications"
              />
            </label>
          </div>
      </CentreModal>
      {modals}
    </>
  );
}
