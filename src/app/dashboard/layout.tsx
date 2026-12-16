import type { Metadata } from "next";

import { noIndexMetadata } from "@/lib/config/seo";
import type { ReactNode } from "react";

import { DashboardShell } from "@/components/layout/dashboard-shell";

export const metadata: Metadata = noIndexMetadata("ড্যাশবোর্ড");

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return <DashboardShell>{children}</DashboardShell>;
}
