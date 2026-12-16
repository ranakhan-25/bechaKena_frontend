import { io, type Socket } from "socket.io-client";
import { env } from "@/lib/config/env";

/** Socket.IO chat client: backend origin + /chat namespace,
 *  httpOnly cookie auth via withCredentials. */
let socket: Socket | null = null;
export function chatSocket(): Socket {
  if (socket) return socket;
  const origin = env.NEXT_PUBLIC_API_URL.replace(/\/api\/v1\/?$/, "");
  socket = io(`${origin}/chat`, {
    withCredentials: true,
    transports: ["websocket", "polling"],
    autoConnect: true,
  });
  return socket;
}
