import type { ReactNode } from "react";

import { RoleShell } from "@/components/layout/role-shell";

export default function Layout({ children }: { children: ReactNode }) {
  return <RoleShell kind="businessOwner">{children}</RoleShell>;
}
