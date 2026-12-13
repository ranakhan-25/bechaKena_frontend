import type { ReactNode } from "react";

/** Legacy role path — the page only redirects to /dashboard. */
export default function Layout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
