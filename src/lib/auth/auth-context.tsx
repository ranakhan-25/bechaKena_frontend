"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createContext,
  useCallback,
  useContext,
  type ReactNode,
} from "react";

import { authApi } from "@/lib/api/auth-api";
import type { SessionUser } from "@/lib/auth/session";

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
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  isLoading: true,
  refresh: async () => {},
  logout: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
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
    try {
      await authApi.logout();
    } catch {
      // Even if the server call fails, clear local auth state below.
    }
    queryClient.setQueryData(["auth", "me"], null);
    queryClient.removeQueries({ queryKey: ["notifications"] });
    await queryClient.invalidateQueries({ queryKey: ["auth", "me"] });
  }, [queryClient]);

  return (
    <AuthContext.Provider
      value={{ user: data ?? null, isLoading, refresh, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
