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
    const socket = chatSocket();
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
  const bottomRef = useRef<HTMLDivElement>(null);
  const typingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { data, isLoading } = useQuery({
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

  useEffect(() => {
    if (!user) return;
    const socket = chatSocket();
    socket.emit("conversation:join", { conversationId });
    const onNew = (message: ChatMessage) => {
      if (message.conversationId !== conversationId) return;
      setMessages((prev) => prev.some((m) => m.id === message.id) ? prev : [...prev, message]);
      socket.emit("message:read", { conversationId });
      queryClient.invalidateQueries({ queryKey: ["messages-inbox"] });
      queryClient.invalidateQueries({ queryKey: ["messages-unread"] });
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
    socket.on("typing", onTyping);
    socket.on("message:read", onRead);
    socket.on("presence", onPresence);
    socket.emit("message:read", { conversationId });
    return () => {
      socket.off("message:new", onNew);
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
    if (!body) return;
    setText("");
    const socket = chatSocket();
    socket.emit("typing", { conversationId, typing: false });
    socket.emit("message:send", { conversationId, body },
      async (ack: { ok: boolean }) => {
        if (!ack?.ok) {
          const result = await messagingService.send(conversationId, body);
          setMessages((prev) => prev.some((m) => m.id === result.message.id)
            ? prev : [...prev, result.message]);
        }
      });
  };

  if (!user)
    return <p className="px-4 py-10 text-center text-sm text-stone-600">{t.compareBuy.loginToMessage}</p>;
  if (isLoading)
    return <p className="px-4 py-10 text-center text-sm text-stone-500">{t.common.loading}</p>;
  if (!conv)
    return <p className="px-4 py-10 text-center text-sm text-stone-600">{t.compareBuy.noMessages}</p>;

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
        {messages.map((message) => {
          const mine = message.senderSide === mySide;
          return (
            <div key={message.id} className={mine ? "flex justify-end" : "flex justify-start"}>
              <div className={mine
                ? "max-w-[85%] rounded-lg rounded-br-none bg-gradient-to-r from-emerald-600 to-teal-600 px-3 py-2 text-white shadow sm:max-w-[70%]"
                : "max-w-[85%] rounded-lg rounded-bl-none border border-stone-200 bg-white px-3 py-2 text-stone-800 shadow-sm sm:max-w-[70%]"}>
                <p className="whitespace-pre-wrap break-words text-sm">{message.body}</p>
                <p className={mine ? "mt-1 text-right text-[10px] text-emerald-100" : "mt-1 text-[10px] text-stone-400"}>
                  {timeLabel(message.createdAt, language === "bn" ? "bn-BD" : "en-GB")}
                  {mine && message.readAt ? ` · ✓✓ ${t.compareBuy.seen}` : mine ? " · ✓" : ""}
                </p>
              </div>
            </div>
          );
        })}
        {typing ? <p className="text-xs italic text-stone-500">{t.compareBuy.typing}</p> : null}
        <div ref={bottomRef} />
      </div>

      <div className="mt-2 flex items-end gap-2 pb-[env(safe-area-inset-bottom)]">
        <textarea value={text} rows={1}
          onChange={(e) => {
            setText(e.target.value);
            const socket = chatSocket();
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
    </div>
  );
}
