"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useEffect } from "react";
import { messagingService } from "@/lib/api/project-api";
import { useAuth } from "@/lib/auth/auth-context";
import { chatSocket } from "@/lib/chat/socket";
import { routes } from "@/lib/constants/routes";
import { useLanguage } from "@/lib/i18n/language-context";
import { cn } from "@/lib/utils/cn";

/** Navbar message icon with unread badge (Socket.IO live + poll). */
export function MessageIcon({ className }: { className?: string }) {
  const { t, formatNumber } = useLanguage();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { data } = useQuery({
    queryKey: ["messages-unread", user?.id],
    queryFn: messagingService.unreadCount,
    enabled: Boolean(user), retry: false,
    refetchInterval: 30_000, refetchOnWindowFocus: true,
  });
  useEffect(() => {
    if (!user) return;
    const socket = chatSocket(user.id);
    const onNew = () => {
      queryClient.invalidateQueries({ queryKey: ["messages-unread"] });
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    };
    socket.on("message:new", onNew);
    socket.on("message:read", onNew);
    socket.on("message:deleted", onNew);
    return () => {
      socket.off("message:new", onNew);
      socket.off("message:read", onNew);
      socket.off("message:deleted", onNew);
    };
  }, [user, queryClient]);
  if (!user) return null;
  const unread = data?.unread ?? 0;
  return (
    <Link href={routes.messages} aria-label={t.compareBuy.messages}
      className={cn(
        "relative inline-flex h-10 w-10 items-center justify-center rounded-full text-lg text-stone-700 transition hover:bg-violet-50",
        className)}>
      💬
      {unread > 0 ? (
        <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white">
          {formatNumber(unread)}
        </span>
      ) : null}
    </Link>
  );
}
