import Link from "next/link";
import type { ReactNode } from "react";

import { routes } from "@/lib/constants/routes";

export function RoleShell({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="min-h-screen">
      <header className="border-b border-stone-200 bg-white">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-3">
          <Link href={routes.home} className="text-lg font-bold text-emerald-800">
            বেচাকেনা
          </Link>
          <span className="text-sm font-medium text-stone-600">{title}</span>
        </div>
      </header>
      <main className="mx-auto w-full max-w-7xl px-4 py-8">{children}</main>
    </div>
  );
}
