"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  type ReactNode,
} from "react";

import { authApi } from "@/lib/api/auth-api";
import { loginRouteForRole, type SessionUser } from "@/lib/auth/session";
import { disconnectChatSocket } from "@/lib/chat/socket";

/**
 * Global auth state. In api mode the session lives in the backend
 * httpOnly cookie and GET /auth/me is the source of truth; in the
 * temporary local check mode (NEXT_PUBLIC_AUTH_MODE=local) the same
 * call reads the browser-local session. Not logged in -> user = null
 * (logged-out navbar), never a fake logged-in state.
 */
interface AuthContextValue {
  user: SessionUser | null;
  isLoading: boolean;
  refresh: () => Promise<void>;
  logout: () => Promise<void>;
  /** Logout, then redirect to the role's login page (user rule). */
  logoutToLogin: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  isLoading: true,
  refresh: async () => {},
  logout: async () => {},
  logoutToLogin: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const router = useRouter();
  const { data, isLoading, refetch } = useQuery({
    queryKey: ["auth", "me"],
    queryFn: authApi.me,
    retry: false,
    staleTime: 60_000,
  });

  const refresh = useCallback(async () => {
    await refetch();
  }, [refetch]);

  const logout = useCallback(async () => {
    // Chat socket carries the old user's identity; drop it so
    // the next login cannot send as the previous user.
    disconnectChatSocket();
    try {
      await authApi.logout();
    } catch {
      // Even if the server call fails, clear local auth state below.
    }
    queryClient.setQueryData(["auth", "me"], null);
    queryClient.removeQueries({ queryKey: ["notifications"] });
    await queryClient.invalidateQueries({ queryKey: ["auth", "me"] });
  }, [queryClient]);

  // Every logout button (profile dropdown, mobile menu) uses this one
  // path: clear the session, then land on the role's login page.
  const logoutToLogin = useCallback(async () => {
    const loginRoute = loginRouteForRole(data?.role);
    await logout();
    router.push(loginRoute);
    router.refresh();
  }, [data?.role, logout, router]);

  return (
    <AuthContext.Provider
      value={{ user: data ?? null, isLoading, refresh, logout, logoutToLogin }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
