import type { ReactNode } from "react";

import { RoleShell } from "@/components/layout/role-shell";

export default function Layout({ children }: { children: ReactNode }) {
  return <RoleShell title="দোকানদার ড্যাশবোর্ড">{children}</RoleShell>;
}
