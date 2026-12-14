"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useMemo, useState } from "react";

import { useRoleLabel } from "@/components/admin/admin-management-roles";
import {
  ActionMenu,
  AdminBadge,
  AdminHeaderPanel,
  AdminIconSquare,
  AdminListState,
  AdminPagination,
  AdminRow,
  AdminTable,
  StatusBadge,
  adminMenuItemClass,
  formatAdminTime,
  useAdminConfirm,
  useAdminPagination,
} from "@/components/admin/admin-shared";
import { MenuIcon } from "@/components/dashboard/menu-icon";
import { CentreModal } from "@/components/ui/centre-modal";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { adminService, complaintsService } from "@/lib/api/project-api";
import { routes } from "@/lib/constants/routes";
import { useLanguage } from "@/lib/i18n/language-context";
import type { Complaint, ComplaintUser } from "@/types/complaint";

/**
 * Admin অভিযোগ ও বিরোধ (user rules, 2026-12-14): complaints are
 * contact-form submissions. Each row shows complainant AND the
 * related user (against / in favour) when linked; admin can link
 * the related user (search), read details + message log, and
 * message the related user/complainant in-site (real personal
 * notification), by email or SMS — not-configured channels are
 * reported honestly, never faked. Desktop rows / mobile small
 * cards, search + status filter, static pagination, three-dot
 * actions, centre modals. Admin-only server-side.
 */

const GRID =
  "md:grid-cols-[minmax(0,1.6fr)_minmax(0,1.4fr)_minmax(0,1.4fr)_auto_minmax(0,1fr)_auto]";

function UserCell({
  user,
  fallback,
}: {
  user: ComplaintUser | null;
  fallback: string;
}) {
  const roleLabel = useRoleLabel();
  if (!user) return <span className="text-stone-500">{fallback}</span>;
  return (
    <span className="flex flex-wrap items-center gap-1.5">
      <span className="font-medium text-stone-800">{user.name}</span>
      <AdminBadge>{roleLabel(user.role)}</AdminBadge>
    </span>
  );
}

export function AdminComplaints() {
  const { t, language } = useLanguage();
  const c = t.complaints;
  const queryClient = useQueryClient();
  const { ask, showSuccess, showError, modals } = useAdminConfirm();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [details, setDetails] = useState<Complaint | null>(null);
  const [assigning, setAssigning] = useState<Complaint | null>(null);
  const [messaging, setMessaging] = useState<{
    complaint: Complaint;
    recipient: ComplaintUser;
  } | null>(null);

  const query = useQuery({
    queryKey: ["admin-complaints"],
    queryFn: complaintsService.list,
    retry: false,
    staleTime: 15_000,
  });

  const statusLabel = (status: Complaint["status"]) =>
    status === "new" ? c.statusNew : status === "read" ? c.statusRead : c.statusResolved;
  const topicLabel = (topic: string) => c.topics[topic] ?? topic;

  const items = useMemo(() => {
    const all = query.data?.items ?? [];
    const needle = search.trim().toLowerCase();
    return all.filter((item) => {
      if (statusFilter && item.status !== statusFilter) return false;
      if (!needle) return true;
      return [
        item.name, item.topic, topicLabel(item.topic), item.orderNumber,
        item.complainant?.name, item.relatedUser?.name, item.message,
      ]
        .filter(Boolean)
        .some((value) => (value as string).toLowerCase().includes(needle));
    });
    // topicLabel depends on language only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query.data, search, statusFilter, language]);
  const pagination = useAdminPagination(items, [search, statusFilter]);

  const refresh = async () => {
    await queryClient.invalidateQueries({ queryKey: ["admin-complaints"] });
  };

  const setStatus = (item: Complaint, status: "read" | "resolved") =>
    ask({
      message: `${item.name} — ${statusLabel(status)}`,
      action: () => complaintsService.setStatus(item.id, status),
      successMessage: c.statusChanged,
      onDone: refresh,
    });

  const rowActions = (item: Complaint) => (
    <ActionMenu label={`${t.adminList.actionMenu}: ${item.name}`}>
      <button type="button" role="menuitem" className={adminMenuItemClass}
        onClick={() => setDetails(item)}>
        {c.details}
      </button>
      <button type="button" role="menuitem" className={adminMenuItemClass}
        onClick={() => setAssigning(item)}>
        {c.assignRelated}
      </button>
      {item.relatedUser ? (
        <button type="button" role="menuitem" className={adminMenuItemClass}
          onClick={() => setMessaging({ complaint: item, recipient: item.relatedUser! })}>
          {c.messageUser}: {item.relatedUser.name}
        </button>
      ) : null}
      {item.complainant ? (
        <button type="button" role="menuitem" className={adminMenuItemClass}
          onClick={() => setMessaging({ complaint: item, recipient: item.complainant! })}>
          {c.messageUser}: {item.complainant.name}
        </button>
      ) : null}
      {item.status === "new" ? (
        <button type="button" role="menuitem" className={adminMenuItemClass}
          onClick={() => setStatus(item, "read")}>
          {c.markRead}
        </button>
      ) : null}
      {item.status !== "resolved" ? (
        <button type="button" role="menuitem" className={adminMenuItemClass}
          onClick={() => setStatus(item, "resolved")}>
          {c.markResolved}
        </button>
      ) : null}
    </ActionMenu>
  );

  return (
    <div className="space-y-3">
      <AdminHeaderPanel
        icon={
          <AdminIconSquare tone="amber">
            <MenuIcon name="disputes" />
          </AdminIconSquare>
        }
        title={c.title}
        subtitle={c.subtitle}
      />

      <div className="flex flex-col gap-2 sm:flex-row">
        <Input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder={c.searchPlaceholder}
          aria-label={c.searchPlaceholder}
          className="sm:flex-1"
        />
        <Select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          aria-label={c.allStatuses}
          className="sm:w-48"
        >
          <option value="">{c.allStatuses}</option>
          <option value="new">{c.statusNew}</option>
          <option value="read">{c.statusRead}</option>
          <option value="resolved">{c.statusResolved}</option>
        </Select>
      </div>

      <AdminListState
        isLoading={query.isLoading}
        isError={query.isError}
        error={query.error}
        isEmpty={items.length === 0}
        emptyLabel={c.empty}
      >
        <AdminTable
          gridClass={GRID}
          columns={[
            c.complainant, c.relatedUser, c.message,
            t.adminList.columnStatus, t.adminList.columnCreated, t.adminList.actions,
          ]}
        >
          {pagination.pageItems.map((item) => (
            <AdminRow key={item.id} gridClass={GRID}>
              <div className="min-w-0 flex-1 md:flex-none">
                <p className="break-words text-sm font-semibold text-stone-900">
                  {topicLabel(item.topic)}
                  {item.orderNumber ? ` · ${c.orderNumber}: ${item.orderNumber}` : ""}
                </p>
                <p className="mt-0.5 text-xs text-stone-600">
                  {c.complainant}: {item.complainant?.name ?? item.name}
                </p>
                <p className="mt-0.5 text-xs text-stone-600">
                  {c.relatedUser}:{" "}
                  {item.relatedUser
                    ? `${item.relatedUser.name} (${item.relation === "for" ? c.relationFor : c.relationAgainst})`
                    : c.noRelated}
                </p>
                <p className="mt-1 line-clamp-2 text-xs text-stone-500 md:hidden">
                  {item.message}
                </p>
                <p className="mt-1 flex flex-wrap items-center gap-1.5 md:hidden">
                  <StatusBadge
                    status={item.status === "new" ? "pending" : item.status === "resolved" ? "approved" : "active"}
                    label={statusLabel(item.status)}
                  />
                  <span className="text-xs text-stone-400">
                    {formatAdminTime(item.createdAt, language)}
                  </span>
                </p>
              </div>
              <div className="hidden min-w-0 text-sm md:block">
                <UserCell user={item.relatedUser} fallback={c.noRelated} />
                {item.relatedUser ? (
                  <p className="mt-0.5 text-xs text-stone-500">
                    {item.relation === "for" ? c.relationFor : c.relationAgainst}
                  </p>
                ) : null}
              </div>
              <p className="hidden min-w-0 truncate text-sm text-stone-600 md:block">
                {item.message}
              </p>
              <div className="hidden md:block">
                <StatusBadge
                  status={item.status === "new" ? "pending" : item.status === "resolved" ? "approved" : "active"}
                  label={statusLabel(item.status)}
                />
              </div>
              <p className="hidden text-xs text-stone-500 md:block">
                {formatAdminTime(item.createdAt, language)}
              </p>
              {rowActions(item)}
            </AdminRow>
          ))}
        </AdminTable>
      </AdminListState>

      <AdminPagination pagination={pagination} />

      {details ? (
        <ComplaintDetails
          complaint={details}
          onClose={() => setDetails(null)}
          onAssign={() => { setAssigning(details); setDetails(null); }}
          onMessage={(recipient) => {
            setMessaging({ complaint: details, recipient });
            setDetails(null);
          }}
        />
      ) : null}
      {assigning ? (
        <AssignRelatedModal
          complaint={assigning}
          onClose={() => setAssigning(null)}
          onDone={async () => { setAssigning(null); await refresh(); }}
          showSuccess={showSuccess}
          showError={showError}
        />
      ) : null}
      {messaging ? (
        <MessageUserModal
          complaint={messaging.complaint}
          recipient={messaging.recipient}
          onClose={() => setMessaging(null)}
          onDone={refresh}
          showSuccess={showSuccess}
        />
      ) : null}
      {modals}
    </div>
  );
}

function ComplaintDetails({
  complaint,
  onClose,
  onAssign,
  onMessage,
}: {
  complaint: Complaint;
  onClose: () => void;
  onAssign: () => void;
  onMessage: (recipient: ComplaintUser) => void;
}) {
  const { t, language } = useLanguage();
  const c = t.complaints;
  const roleLabel = useRoleLabel();
  const person = (label: string, user: ComplaintUser | null, fallback: string) => (
    <div className="rounded-lg border border-emerald-900/10 bg-emerald-50/50 p-3">
      <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">{label}</p>
      {user ? (
        <>
          <p className="mt-1 flex flex-wrap items-center gap-1.5 text-sm font-semibold text-stone-900">
            {user.name} <AdminBadge>{roleLabel(user.role)}</AdminBadge>
          </p>
          <p className="mt-0.5 break-all text-xs text-stone-600">
            {[user.email, user.phone].filter(Boolean).join(" · ")}
          </p>
          <p className="mt-2 flex flex-wrap gap-2">
            <Link
              href={routes.dashboardSection("users")}
              className="text-xs font-semibold text-emerald-800 underline"
            >
              {c.viewUser}
            </Link>
            <button
              type="button"
              onClick={() => onMessage(user)}
              className="text-xs font-semibold text-emerald-800 underline"
            >
              {c.messageUser}
            </button>
          </p>
        </>
      ) : (
        <p className="mt-1 text-sm text-stone-600">{fallback}</p>
      )}
    </div>
  );
  return (
    <CentreModal
      open
      kind="info"
      title={`${c.topics[complaint.topic] ?? complaint.topic}`}
      message={formatAdminTime(complaint.createdAt, language)}
      onClose={onClose}
      actions={[
        { label: c.assignRelated, onClick: onAssign },
        { label: t.createForms.modalOk, primary: true, onClick: onClose },
      ]}
    >
      <div className="space-y-3 text-left">
        <div className="grid gap-2 sm:grid-cols-2">
          {person(
            c.complainant,
            complaint.complainant,
            `${complaint.name}${complaint.email ? ` · ${complaint.email}` : ""}${complaint.phone ? ` · ${complaint.phone}` : ""}`,
          )}
          {person(
            `${c.relatedUser}${complaint.relatedUser ? ` (${complaint.relation === "for" ? c.relationFor : c.relationAgainst})` : ""}`,
            complaint.relatedUser,
            c.noRelated,
          )}
        </div>
        {complaint.orderNumber ? (
          <p className="text-sm text-stone-700">
            {c.orderNumber}: <span className="font-semibold">{complaint.orderNumber}</span>
          </p>
        ) : null}
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">{c.message}</p>
          <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-relaxed text-stone-800">
            {complaint.message}
          </p>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">{c.logs}</p>
          {complaint.messageLogs.length === 0 ? (
            <p className="mt-1 text-sm text-stone-500">{c.noLogs}</p>
          ) : (
            <ul className="mt-1 space-y-1.5">
              {complaint.messageLogs.map((log) => (
                <li key={log.id} className="rounded-lg bg-stone-50 p-2 text-xs text-stone-700">
                  <span className="font-semibold">
                    {log.channel === "in_site" ? c.channelInSite : log.channel === "email" ? c.channelEmail : c.channelSms}
                  </span>{" "}
                  · {log.status === "sent" ? c.resultSent : log.status === "not_configured" ? c.resultNotConfigured : c.resultFailed}
                  {" · "}{formatAdminTime(log.createdAt, language)}
                  <span className="mt-0.5 block whitespace-pre-wrap break-words">{log.body}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </CentreModal>
  );
}

function AssignRelatedModal({
  complaint,
  onClose,
  onDone,
  showSuccess,
  showError,
}: {
  complaint: Complaint;
  onClose: () => void;
  onDone: () => Promise<void>;
  showSuccess: (message: string) => void;
  showError: (error: unknown) => void;
}) {
  const { t } = useLanguage();
  const c = t.complaints;
  const roleLabel = useRoleLabel();
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState(complaint.relatedUser?.id ?? "");
  const [relation, setRelation] = useState<"against" | "for">(complaint.relation ?? "against");
  const [saving, setSaving] = useState(false);
  const usersQuery = useQuery({
    queryKey: ["admin-users-search", search],
    queryFn: () => adminService.listUsers({ search: search.trim() || undefined }),
    enabled: search.trim().length >= 2,
    retry: false,
    staleTime: 15_000,
  });
  const save = async () => {
    setSaving(true);
    try {
      await complaintsService.assignRelated(complaint.id, selectedId || null, relation);
      showSuccess(c.assigned);
      await onDone();
    } catch (error) {
      showError(error);
    } finally {
      setSaving(false);
    }
  };
  return (
    <CentreModal
      open
      kind="info"
      title={c.assignRelated}
      message={complaint.name}
      onClose={onClose}
      actions={[
        {
          label: saving ? t.common.loading : c.save,
          primary: true,
          onClick: () => void save(),
        },
      ]}
    >
      <div className="space-y-3 text-left">
        <Input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder={c.searchUser}
          aria-label={c.searchUser}
        />
        <div className="max-h-48 space-y-1 overflow-y-auto">
          {(usersQuery.data?.items ?? []).slice(0, 10).map((user) => (
            <button
              key={user.id}
              type="button"
              onClick={() => setSelectedId(user.id)}
              className={`flex w-full flex-wrap items-center gap-1.5 rounded-lg border px-3 py-2 text-left text-sm ${
                selectedId === user.id
                  ? "border-emerald-500 bg-emerald-50"
                  : "border-stone-200 bg-white hover:bg-emerald-50/60"
              }`}
            >
              <span className="font-medium text-stone-800">{user.name}</span>
              <AdminBadge>{roleLabel(user.role)}</AdminBadge>
              <span className="break-all text-xs text-stone-500">
                {[user.email, user.phone].filter(Boolean).join(" · ")}
              </span>
            </button>
          ))}
        </div>
        <label className="block text-sm font-medium text-stone-800">
          {c.relation}
          <Select
            value={relation}
            onChange={(event) => setRelation(event.target.value as "against" | "for")}
            className="mt-1 w-full"
          >
            <option value="against">{c.relationAgainst}</option>
            <option value="for">{c.relationFor}</option>
          </Select>
        </label>
      </div>
    </CentreModal>
  );
}

function MessageUserModal({
  complaint,
  recipient,
  onClose,
  onDone,
  showSuccess,
}: {
  complaint: Complaint;
  recipient: ComplaintUser;
  onClose: () => void;
  onDone: () => Promise<void>;
  showSuccess: (message: string) => void;
}) {
  const { t } = useLanguage();
  const c = t.complaints;
  const roleLabel = useRoleLabel();
  const { ask, modals } = useAdminConfirm();
  const [channels, setChannels] = useState<string[]>(["in_site"]);
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const toggle = (channel: string) =>
    setChannels((current) =>
      current.includes(channel)
        ? current.filter((value) => value !== channel)
        : [...current, channel],
    );
  const channelLabel = (channel: string) =>
    channel === "in_site" ? c.channelInSite : channel === "email" ? c.channelEmail : c.channelSms;
  return (
    <>
      <CentreModal
        open
        kind="info"
        title={c.messageUser}
        message={`${c.recipient}: ${recipient.name}`}
        onClose={onClose}
        actions={[
          {
            label: c.send,
            primary: true,
            onClick: () => {
              if (!body.trim() || channels.length === 0) return;
              ask({
                message: c.confirmSend(recipient.name),
                action: async () => {
                  const result = await complaintsService.messageUser(complaint.id, {
                    recipientUserId: recipient.id,
                    channels,
                    subject: subject.trim() || undefined,
                    body: body.trim(),
                  });
                  const summary = result.results
                    .map((entry) =>
                      `${channelLabel(entry.channel)}: ${
                        entry.status === "sent"
                          ? c.resultSent
                          : entry.status === "not_configured"
                            ? c.resultNotConfigured
                            : c.resultFailed
                      }`,
                    )
                    .join("\n");
                  showSuccess(summary);
                  onClose();
                  await onDone();
                },
                successMessage: "",
                onDone: async () => {},
              });
            },
          },
        ]}
      >
        <div className="space-y-3 text-left">
          <p className="flex flex-wrap items-center gap-2 text-sm text-stone-700">
            <span className="font-semibold">{recipient.name}</span>
            <AdminBadge>{roleLabel(recipient.role)}</AdminBadge>
            <span className="break-all text-xs text-stone-500">
              {[recipient.email, recipient.phone].filter(Boolean).join(" · ")}
            </span>
          </p>
          <div className="space-y-1.5">
            {["in_site", "email", "sms"].map((channel) => (
              <label key={channel} className="flex items-center gap-2 text-sm text-stone-800">
                <input
                  type="checkbox"
                  checked={channels.includes(channel)}
                  onChange={() => toggle(channel)}
                  className="h-4 w-4 accent-emerald-700"
                />
                {channelLabel(channel)}
              </label>
            ))}
          </div>
          <label className="block text-sm font-medium text-stone-800">
            {c.subject}
            <Input
              value={subject}
              onChange={(event) => setSubject(event.target.value)}
              className="mt-1"
              maxLength={160}
            />
          </label>
          <label className="block text-sm font-medium text-stone-800">
            {c.body}
            <textarea
              value={body}
              onChange={(event) => setBody(event.target.value)}
              rows={4}
              maxLength={2000}
              className="mt-1 w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
            />
          </label>
        </div>
      </CentreModal>
      {modals}
    </>
  );
}
