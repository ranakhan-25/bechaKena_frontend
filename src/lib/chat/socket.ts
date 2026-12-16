import { io, type Socket } from "socket.io-client";
import { env } from "@/lib/config/env";

/**
 * Socket.IO chat client: backend origin + /chat namespace,
 * httpOnly cookie auth via withCredentials.
 *
 * The socket is authenticated ONCE at connect time from the
 * cookie, so it must be recreated whenever the logged-in user
 * changes. Without this, logging out as the buyer and in as
 * the seller in the same browser kept sending messages as the
 * buyer — both bubbles landed on the left with the buyer's
 * name (user bug, 2026-12-16). Callers pass the current user
 * id; a different id disconnects the old socket first.
 */
let socket: Socket | null = null;
let socketUserId: string | null = null;

export function chatSocket(userId?: string | null): Socket {
  if (socket && userId && socketUserId !== userId) {
    socket.disconnect();
    socket = null;
    socketUserId = null;
  }
  if (socket) return socket;
  const origin = (process.env.NEXT_PUBLIC_SOCKET_URL || env.NEXT_PUBLIC_API_URL).replace(/\/api\/v1\/?$/, "");
  socket = io(`${origin}/chat`, {
    withCredentials: true,
    transports: ["websocket", "polling"],
    autoConnect: true,
  });
  socketUserId = userId ?? null;
  return socket;
}

/** Drop the chat socket on logout so the next login connects
 *  with its own cookie/identity. */
export function disconnectChatSocket() {
  socket?.disconnect();
  socket = null;
  socketUserId = null;
}
