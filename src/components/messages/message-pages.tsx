"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CentreModal } from "@/components/ui/centre-modal";
import {
  messagingService, type ChatMessage, type ConversationItem,
} from "@/lib/api/project-api";
import { useAuth } from "@/lib/auth/auth-context";
import { chatSocket } from "@/lib/chat/socket";
import { routes } from "@/lib/constants/routes";
import { useLanguage } from "@/lib/i18n/language-context";

/** "বিক্রেতাকে মেসেজ করুন" button on product details. */
export function MessageSellerButton({ productId }: { productId: string }) {
  const { t } = useLanguage();
  const { user } = useAuth();
  const router = useRouter();
  const [loginOpen, setLoginOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const open = async () => {
    if (!user || user.role !== "CUSTOMER") { setLoginOpen(true); return; }
    if (busy) return;
    setBusy(true);
    try {
      const conv = await messagingService.open(productId);
      router.push(routes.messageThread(conv.id));
    } catch { setBusy(false); }
  };
  return (
    <>
      <button type="button" onClick={open} disabled={busy}
        className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-violet-600 to-fuchsia-600 px-4 py-2.5 text-sm font-bold text-white shadow transition hover:brightness-110 disabled:opacity-60">
        💬 {t.compareBuy.messageSeller}
      </button>
      <CentreModal open={loginOpen} title={t.compareBuy.messageSeller}
        message={t.compareBuy.loginToMessage}
        actions={[
          { label: t.common.login, href: `/login?next=${encodeURIComponent(routes.productDetails(productId))}` },
          { label: t.adminManage.cancel, onClick: () => setLoginOpen(false) },
        ]}
        onClose={() => setLoginOpen(false)} />
    </>
  );
}

function timeLabel(iso: string, locale: string) {
  return new Date(iso).toLocaleString(locale, {
    day: "numeric", month: "short", hour: "numeric", minute: "2-digit",
  });
}

export function InboxPage() {
  const { t, language, formatNumber } = useLanguage();
  const { user } = useAuth();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ["messages-inbox", user?.id, page, search],
    queryFn: () => messagingService.inbox({ page, perPage: 10, search: search || undefined }),
    enabled: Boolean(user), retry: false, refetchInterval: 20_000,
  });
  useEffect(() => {
    if (!user) return;
    const socket = chatSocket(user.id);
    const onNew = () => queryClient.invalidateQueries({ queryKey: ["messages-inbox"] });
    socket.on("message:new", onNew);
    return () => { socket.off("message:new", onNew); };
  }, [user, queryClient]);

  if (!user)
    return (
      <div className="mx-auto w-full max-w-3xl px-3 py-10 text-center sm:px-4">
        <p className="text-sm text-stone-600">{t.compareBuy.loginToMessage}</p>
        <Link href={`/login?next=${encodeURIComponent(routes.messages)}`}
          className="mt-4 inline-block rounded-lg bg-gradient-to-r from-emerald-600 to-teal-600 px-5 py-2.5 text-sm font-bold text-white">
          {t.common.login}
        </Link>
      </div>
    );
  const items = data?.items ?? [];
  const totalPages = Math.max(1, Math.ceil((data?.total ?? 0) / 10));
  return (
    <div className="mx-auto w-full max-w-3xl px-3 py-4 sm:px-4 sm:py-6">
      <h1 className="text-xl font-extrabold text-stone-900 sm:text-2xl">💬 {t.compareBuy.inbox}</h1>
      <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}
        placeholder={t.compareBuy.searchPeople}
        className="mt-3 w-full rounded-lg border border-stone-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-emerald-500" />
      {isLoading ? (
        <p className="py-10 text-center text-sm text-stone-500">{t.common.loading}</p>
      ) : items.length === 0 ? (
        <p className="py-10 text-center text-sm text-stone-500">{t.compareBuy.noMessages}</p>
      ) : (
        <ul className="mt-3 space-y-2">
          {items.map((conv: ConversationItem) => (
            <li key={conv.id}>
              <Link href={routes.messageThread(conv.id)}
                className="flex items-center gap-3 rounded-lg border border-stone-200 bg-white p-3 shadow-sm transition hover:bg-emerald-50">
                {conv.productImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={conv.productImage} alt="" className="h-12 w-12 shrink-0 rounded-lg object-cover" />
                ) : (
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-fuchsia-500 text-lg text-white">💬</span>
                )}
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-bold text-stone-900">
                      {user.role === "CUSTOMER" ? conv.businessName : conv.customerName}
                    </span>
                    <span className="shrink-0 text-[11px] text-stone-500">
                      {timeLabel(conv.lastMessageAt, language === "bn" ? "bn-BD" : "en-GB")}
                    </span>
                  </span>
                  <span className="block truncate text-xs font-semibold text-emerald-700">{conv.productName}</span>
                  <span className="block truncate text-xs text-stone-500">{conv.lastMessage ?? ""}</span>
                </span>
                {conv.unreadCount > 0 ? (
                  <span className="flex h-6 min-w-6 shrink-0 items-center justify-center rounded-full bg-rose-600 px-1.5 text-xs font-bold text-white">
                    {formatNumber(conv.unreadCount)}
                  </span>
                ) : null}
              </Link>
            </li>
          ))}
        </ul>
      )}
      {totalPages > 1 ? (
        <div className="mt-4 flex items-center justify-center gap-2 text-sm">
          <button type="button" disabled={page <= 1} onClick={() => setPage(page - 1)}
            className="rounded-lg border border-stone-200 bg-white px-3 py-1.5 font-semibold disabled:opacity-40">‹</button>
          <span>{formatNumber(page)} / {formatNumber(totalPages)}</span>
          <button type="button" disabled={page >= totalPages} onClick={() => setPage(page + 1)}
            className="rounded-lg border border-stone-200 bg-white px-3 py-1.5 font-semibold disabled:opacity-40">›</button>
        </div>
      ) : null}
    </div>
  );
}

function durationLabel(seconds: number | null, formatNumber: (n: number) => string) {
  if (!seconds) return "";
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${formatNumber(m)}:${formatNumber(s).padStart(2, "০")}`;
}

export function ChatPage({ conversationId }: { conversationId: string }) {
  const { t, language, formatNumber } = useLanguage();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [text, setText] = useState("");
  const [typing, setTyping] = useState(false);
  const [online, setOnline] = useState<boolean | null>(null);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [pendingUrl, setPendingUrl] = useState<string | null>(null);
  const [voiceBlob, setVoiceBlob] = useState<Blob | null>(null);
  const [voiceUrl, setVoiceUrl] = useState<string | null>(null);
  const [voiceSeconds, setVoiceSeconds] = useState(0);
  const [recording, setRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [lightbox, setLightbox] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const typingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const recordTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const recordStart = useRef(0);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["chat", conversationId],
    queryFn: () => messagingService.history(conversationId, 1, 20),
    enabled: Boolean(user), retry: false,
  });
  const conv = data?.conversation;

  const [seededFor, setSeededFor] = useState<string | null>(null);
  if (data && seededFor !== conversationId) {
    setSeededFor(conversationId);
    setMessages(data.items);
    setTotal(data.total);
  }
  // History load marks this thread read server-side; refresh the
  // navbar badge + inbox unread right away (user bug 2026-12-16:
  // badge ১ stayed after viewing).
  useEffect(() => {
    if (!data) return;
    queryClient.invalidateQueries({ queryKey: ["messages-unread"] });
    queryClient.invalidateQueries({ queryKey: ["messages-inbox"] });
  }, [data, queryClient]);

  const upsert = (message: ChatMessage) =>
    setMessages((prev) => prev.some((m) => m.id === message.id)
      ? prev.map((m) => (m.id === message.id ? message : m))
      : [...prev, message]);

  useEffect(() => {
    if (!user) return;
    const socket = chatSocket(user.id);
    const join = () => {
      socket.emit("conversation:join", { conversationId });
      socket.emit("message:read", { conversationId });
    };
    if (socket.connected) join();
    socket.on("connect", join);
    const onNew = (message: ChatMessage) => {
      if (message.conversationId !== conversationId) return;
      upsert(message);
      socket.emit("message:read", { conversationId });
      queryClient.invalidateQueries({ queryKey: ["messages-inbox"] });
      queryClient.invalidateQueries({ queryKey: ["messages-unread"] });
    };
    const onEdited = (message: ChatMessage) => {
      if (message.conversationId === conversationId) upsert(message);
    };
    const onDeleted = (payload: { messageId: string; conversationId: string }) => {
      if (payload.conversationId !== conversationId) return;
      setMessages((prev) => prev.filter((m) => m.id !== payload.messageId));
      setTotal((prev) => Math.max(0, prev - 1));
    };
    const onTyping = (payload: { conversationId: string; userId: string; typing: boolean }) => {
      if (payload.conversationId === conversationId && payload.userId !== user.id)
        setTyping(payload.typing);
    };
    const onRead = (payload: { conversationId: string; byUserId: string }) => {
      if (payload.conversationId !== conversationId || payload.byUserId === user.id) return;
      setMessages((prev) => prev.map((m) =>
        m.readAt ? m : { ...m, readAt: new Date().toISOString() }));
    };
    const onPresence = (payload: { userId: string; online: boolean }) => {
      const otherId = conv ? (user.id === conv.customerId ? conv.sellerId : conv.customerId) : null;
      if (otherId && payload.userId === otherId) setOnline(payload.online);
    };
    socket.on("message:new", onNew);
    socket.on("message:edited", onEdited);
    socket.on("message:deleted", onDeleted);
    socket.on("typing", onTyping);
    socket.on("message:read", onRead);
    socket.on("presence", onPresence);
    return () => {
      socket.off("connect", join);
      socket.off("message:new", onNew);
      socket.off("message:edited", onEdited);
      socket.off("message:deleted", onDeleted);
      socket.off("typing", onTyping);
      socket.off("message:read", onRead);
      socket.off("presence", onPresence);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, conversationId]);

  useEffect(() => {
    // Scroll ONLY the chat box, never the whole page (2026-12-16).
    const box = bottomRef.current?.parentElement;
    if (box) box.scrollTo({ top: box.scrollHeight, behavior: "smooth" });
  }, [messages.length]);

  const loadOlder = async () => {
    const next = page + 1;
    const older = await messagingService.history(conversationId, next, 20);
    setMessages((prev) => [...older.items, ...prev]);
    setPage(next);
  };

  const send = () => {
    const body = text.trim();
    if (!body || busy) return;
    setText("");
    const socket = chatSocket(user?.id);
    socket.emit("typing", { conversationId, typing: false });
    // Ack timeout → REST fallback, so a dead socket never eats
    // the message silently (board-empty bug, 2026-12-16).
    socket.timeout(4000).emit("message:send", { conversationId, body },
      async (err: Error | null, ack?: { ok: boolean; message?: ChatMessage }) => {
        if (!err && ack?.ok && ack.message) { upsert(ack.message); return; }
        try {
          const result = await messagingService.send(conversationId, body);
          upsert(result.message);
        } catch { setNotice(t.compareBuy.sendFailed); setText(body); }
      });
  };

  const pickFile = (file: File | undefined) => {
    if (!file) return;
    const max = file.type.startsWith("image/") ? 5 * 1024 * 1024 : 50 * 1024 * 1024;
    if (file.size > max) { setNotice(t.compareBuy.attachmentTooBig); return; }
    setPendingFile(file);
    setPendingUrl(URL.createObjectURL(file));
  };
  const clearPending = () => {
    if (pendingUrl) URL.revokeObjectURL(pendingUrl);
    setPendingFile(null); setPendingUrl(null);
  };
  const sendPending = async () => {
    if (!pendingFile || busy) return;
    setBusy(true);
    try {
      const result = await messagingService.sendAttachment(
        conversationId, pendingFile, text.trim());
      upsert(result.message);
      setText(""); clearPending();
    } catch { setNotice(t.compareBuy.sendFailed); }
    setBusy(false);
  };

  const startRecording = async () => {
    if (typeof MediaRecorder === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setNotice(t.compareBuy.micUnsupported); return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
      recorder.onstop = () => {
        stream.getTracks().forEach((track) => track.stop());
        const blob = new Blob(chunks, { type: recorder.mimeType || "audio/webm" });
        setVoiceBlob(blob);
        setVoiceUrl(URL.createObjectURL(blob));
        setVoiceSeconds(Math.max(1, Math.round((Date.now() - recordStart.current) / 1000)));
      };
      recorderRef.current = recorder;
      recordStart.current = Date.now();
      setRecordSeconds(0);
      recorder.start();
      setRecording(true);
      recordTimer.current = setInterval(
        () => setRecordSeconds(Math.floor((Date.now() - recordStart.current) / 1000)), 500);
    } catch { setNotice(t.compareBuy.micDenied); }
  };
  const stopRecording = () => {
    if (recordTimer.current) clearInterval(recordTimer.current);
    setRecording(false);
    recorderRef.current?.stop();
  };
  const clearVoice = () => {
    if (voiceUrl) URL.revokeObjectURL(voiceUrl);
    setVoiceBlob(null); setVoiceUrl(null); setVoiceSeconds(0);
  };
  const sendVoice = async () => {
    if (!voiceBlob || busy) return;
    setBusy(true);
    try {
      const ext = voiceBlob.type.includes("mp4") ? "m4a"
        : voiceBlob.type.includes("ogg") ? "ogg" : "webm";
      const file = new File([voiceBlob], `voice-${Date.now()}.${ext}`,
        { type: voiceBlob.type || "audio/webm" });
      const result = await messagingService.sendAttachment(
        conversationId, file, "", voiceSeconds);
      upsert(result.message);
      clearVoice();
    } catch { setNotice(t.compareBuy.sendFailed); }
    setBusy(false);
  };

  const confirmDelete = async () => {
    if (!deletingId) return;
    try {
      await messagingService.remove(conversationId, deletingId);
      setMessages((prev) => prev.filter((m) => m.id !== deletingId));
      setTotal((prev) => Math.max(0, prev - 1));
    } catch { setNotice(t.compareBuy.sendFailed); }
    setDeletingId(null);
  };

  const saveEdit = async (messageId: string) => {
    try {
      const result = await messagingService.edit(conversationId, messageId, editText.trim());
      upsert(result.message);
      setEditingId(null);
    } catch { setNotice(t.compareBuy.sendFailed); }
  };

  if (!user)
    return <p className="px-4 py-10 text-center text-sm text-stone-600">{t.compareBuy.loginToMessage}</p>;
  if (isLoading)
    return <p className="px-4 py-10 text-center text-sm text-stone-500">{t.common.loading}</p>;
  if (isError || !conv)
    return (
      <div className="px-4 py-10 text-center">
        <p className="text-sm font-semibold text-rose-700">{t.compareBuy.chatError}</p>
        <button type="button" onClick={() => refetch()}
          className="mt-3 rounded-lg bg-gradient-to-r from-emerald-600 to-teal-600 px-4 py-2 text-sm font-bold text-white">
          {t.compareBuy.chatRetry}
        </button>
      </div>
    );

  const mySide = user.id === conv.customerId ? "CUSTOMER" : "BUSINESS";
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col px-3 py-3 sm:px-4 sm:py-5"
      style={{ height: "calc(100dvh - 64px)" }}>
      <div className="flex items-center gap-3 rounded-lg border border-stone-200 bg-white p-3 shadow-sm">
        <Link href={routes.messages} className="text-lg font-bold text-emerald-700" aria-label={t.compareBuy.back}>‹</Link>
        {conv.productImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={conv.productImage} alt="" className="h-11 w-11 rounded-lg object-cover" />
        ) : null}
        <div className="min-w-0 flex-1">
          <Link href={routes.productDetails(conv.productId)}
            className="block truncate text-sm font-bold text-stone-900 hover:text-emerald-700">
            {conv.productName}
          </Link>
          <p className="truncate text-xs text-stone-500">
            {user.role === "CUSTOMER" ? conv.businessName : conv.customerName}
            {conv.productPrice !== null
              ? ` · ${t.compareBuy.price}: ৳${formatNumber(conv.productPrice)}` : ""}
            {online !== null ? ` · ${online ? "🟢 " + t.compareBuy.chatOnline : "⚪ " + t.compareBuy.chatOffline}` : ""}
          </p>
        </div>
      </div>

      <div className="mt-2 flex-1 space-y-2 overflow-y-auto rounded-lg border border-stone-200 bg-gradient-to-b from-emerald-50/60 to-white p-3">
        {messages.length < total ? (
          <button type="button" onClick={loadOlder}
            className="mx-auto block rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs font-semibold">
            {t.compareBuy.loadMore}
          </button>
        ) : null}
        {messages.length === 0 ? (
          <p className="py-10 text-center text-sm text-stone-500">{t.compareBuy.chatEmpty}</p>
        ) : null}
        {messages.map((message) => {
          const mine = message.senderId === user.id || message.senderSide === mySide;
          return (
            <div key={message.id} className={mine ? "flex justify-end" : "flex justify-start"}>
              {!mine ? (
                message.senderImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={message.senderImage} alt="" className="mr-1.5 mt-1 h-7 w-7 shrink-0 rounded-full object-cover" />
                ) : (
                  <span className="mr-1.5 mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 text-[11px] font-bold text-white">
                    {(message.senderName ?? "?").slice(0, 1)}
                  </span>
                )
              ) : null}
              <div className={mine
                ? "max-w-[85%] rounded-lg rounded-br-none bg-gradient-to-r from-emerald-600 to-teal-600 px-3 py-2 text-white shadow sm:max-w-[70%]"
                : "max-w-[85%] rounded-lg rounded-bl-none border border-stone-200 bg-white px-3 py-2 text-stone-800 shadow-sm sm:max-w-[70%]"}>
                {message.attachmentUrl && message.attachmentType === "image" ? (
                  <button type="button" onClick={() => setLightbox(message.attachmentUrl)}
                    className="mb-1 block">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={message.attachmentUrl} alt={message.attachmentName ?? ""}
                      className="max-h-64 w-auto rounded-lg object-cover" />
                  </button>
                ) : null}
                {message.attachmentUrl && message.attachmentType === "video" ? (
                  <video src={message.attachmentUrl} controls preload="metadata"
                    className="mb-1 max-h-64 w-full rounded-lg bg-black" />
                ) : null}
                {message.attachmentUrl && message.attachmentType === "audio" ? (
                  <div className="mb-1 flex items-center gap-2">
                    <span aria-hidden>🎤</span>
                    <audio src={message.attachmentUrl} controls preload="metadata"
                      className="h-9 w-48 max-w-full" />
                    {message.durationSeconds ? (
                      <span className="text-[11px] font-semibold">
                        {durationLabel(message.durationSeconds, formatNumber)}
                      </span>
                    ) : null}
                  </div>
                ) : null}
                {editingId === message.id ? (
                  <div>
                    <textarea value={editText} rows={2} autoFocus
                      onChange={(e) => setEditText(e.target.value)}
                      className="w-full rounded-lg border border-stone-300 bg-white px-2 py-1.5 text-sm text-stone-900 outline-none" />
                    <div className="mt-1 flex justify-end gap-2">
                      <button type="button" onClick={() => setEditingId(null)}
                        className="rounded-lg bg-white/20 px-2.5 py-1 text-xs font-bold">
                        {t.compareBuy.cancel}
                      </button>
                      <button type="button" onClick={() => saveEdit(message.id)}
                        className="rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-emerald-700">
                        {t.compareBuy.saveEdit}
                      </button>
                    </div>
                  </div>
                ) : message.body ? (
                  <p className="whitespace-pre-wrap break-words text-sm">{message.body}</p>
                ) : null}
                <p className={mine ? "mt-1 text-right text-[10px] text-emerald-100" : "mt-1 text-[10px] text-stone-400"}>
                  {timeLabel(message.createdAt, language === "bn" ? "bn-BD" : "en-GB")}
                  {message.editedAt
                    ? ` · ${t.compareBuy.edited} ${timeLabel(message.editedAt, language === "bn" ? "bn-BD" : "en-GB")}`
                    : ""}
                  {mine && message.readAt ? ` · ✓✓ ${t.compareBuy.seen}` : mine ? " · ✓" : ""}
                  {mine && message.senderId === user.id && editingId !== message.id ? (
                    <>
                      <button type="button"
                        onClick={() => { setEditingId(message.id); setEditText(message.body); }}
                        className="ml-2 font-bold underline">
                        {t.compareBuy.editMessage}
                      </button>
                      <button type="button"
                        onClick={() => setDeletingId(message.id)}
                        className="ml-2 font-bold underline">
                        {t.compareBuy.deleteMessage}
                      </button>
                    </>
                  ) : null}
                </p>
              </div>
            </div>
          );
        })}
        {typing ? <p className="text-xs italic text-stone-500">{t.compareBuy.typing}</p> : null}
        <div ref={bottomRef} />
      </div>

      {pendingFile && pendingUrl ? (
        <div className="mt-2 flex items-center gap-3 rounded-lg border border-emerald-200 bg-emerald-50 p-2">
          {pendingFile.type.startsWith("image/") ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={pendingUrl} alt="" className="h-14 w-14 rounded-lg object-cover" />
          ) : (
            <video src={pendingUrl} controls preload="metadata" className="h-14 w-24 rounded-lg bg-black" />
          )}
          <span className="min-w-0 flex-1 truncate text-xs font-semibold text-stone-700">
            {pendingFile.name}
          </span>
          <button type="button" onClick={clearPending}
            className="rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-bold">
            {t.compareBuy.cancel}
          </button>
          <button type="button" onClick={sendPending} disabled={busy}
            className="rounded-lg bg-gradient-to-r from-emerald-600 to-teal-600 px-3 py-1.5 text-xs font-bold text-white disabled:opacity-40">
            {t.compareBuy.send} ➤
          </button>
        </div>
      ) : null}

      {recording ? (
        <div className="mt-2 flex items-center gap-3 rounded-lg border border-rose-200 bg-rose-50 p-2">
          <span className="animate-pulse text-sm">🔴</span>
          <span className="flex-1 text-xs font-bold text-rose-700">
            {t.compareBuy.recording} {durationLabel(recordSeconds, formatNumber)}
          </span>
          <button type="button" onClick={stopRecording}
            className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-bold text-white">
            ⏹ {t.compareBuy.stopRecord}
          </button>
        </div>
      ) : voiceUrl ? (
        <div className="mt-2 flex items-center gap-3 rounded-lg border border-violet-200 bg-violet-50 p-2">
          <audio src={voiceUrl} controls className="h-9 flex-1" />
          <span className="text-xs font-bold text-violet-700">
            {durationLabel(voiceSeconds, formatNumber)}
          </span>
          <button type="button" onClick={clearVoice}
            className="rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-bold">
            {t.compareBuy.cancel}
          </button>
          <button type="button" onClick={sendVoice} disabled={busy}
            className="rounded-lg bg-gradient-to-r from-violet-600 to-fuchsia-600 px-3 py-1.5 text-xs font-bold text-white disabled:opacity-40">
            {t.compareBuy.send} ➤
          </button>
        </div>
      ) : null}

      <div className="mt-2 flex items-end gap-2 pb-[env(safe-area-inset-bottom)]">
        <input ref={fileRef} type="file" accept="image/*,video/*" className="hidden"
          onChange={(e) => { pickFile(e.target.files?.[0]); e.target.value = ""; }} />
        <button type="button" onClick={() => fileRef.current?.click()}
          aria-label={t.compareBuy.attachFile} title={t.compareBuy.attachFile}
          className="flex min-h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-stone-200 bg-white text-lg shadow-sm">
          📎
        </button>
        <button type="button" onClick={recording ? stopRecording : startRecording}
          aria-label={t.compareBuy.voiceRecord} title={t.compareBuy.voiceRecord}
          className="flex min-h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-stone-200 bg-white text-lg shadow-sm">
          🎤
        </button>
        <textarea value={text} rows={1}
          onChange={(e) => {
            setText(e.target.value);
            const socket = chatSocket(user.id);
            socket.emit("typing", { conversationId, typing: true });
            if (typingTimer.current) clearTimeout(typingTimer.current);
            typingTimer.current = setTimeout(
              () => socket.emit("typing", { conversationId, typing: false }), 1500);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); }
          }}
          placeholder={t.compareBuy.typeMessage}
          className="max-h-28 min-h-11 flex-1 resize-none rounded-lg border border-stone-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-emerald-500" />
        <button type="button" onClick={send} disabled={!text.trim()}
          className="min-h-11 shrink-0 rounded-lg bg-gradient-to-r from-emerald-600 to-teal-600 px-4 py-2.5 text-sm font-bold text-white shadow disabled:opacity-40">
          {t.compareBuy.send} ➤
        </button>
      </div>

      <CentreModal open={Boolean(deletingId)} title={t.compareBuy.deleteMessage}
        message={t.compareBuy.deleteConfirm}
        actions={[
          { label: t.compareBuy.cancel, onClick: () => setDeletingId(null) },
          { label: t.compareBuy.deleteMessage, onClick: confirmDelete },
        ]}
        onClose={() => setDeletingId(null)} />

      <CentreModal open={Boolean(notice)} title={t.compareBuy.messages}
        message={notice ?? ""}
        actions={[{ label: t.compareBuy.close, onClick: () => setNotice(null) }]}
        onClose={() => setNotice(null)} />

      {lightbox ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setLightbox(null)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={lightbox} alt="" className="max-h-full max-w-full rounded-lg object-contain" />
          <button type="button" aria-label={t.compareBuy.close}
            className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white text-lg font-bold">
            ✕
          </button>
        </div>
      ) : null}
    </div>
  );
}
