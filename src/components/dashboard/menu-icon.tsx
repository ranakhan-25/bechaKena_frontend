"use client";

import { useId } from "react";

import { GradientDefs } from "@/components/ui/gradient-defs";
import type { DashboardIconName } from "@/lib/config/dashboard-menus";
import { cn } from "@/lib/utils/cn";

/** Icon paths (24x24 stroke icons) for dashboard menus/cards. */
const paths: Record<DashboardIconName, string[]> = {
  dashboard: ["M4 4h7v7H4z", "M13 4h7v4h-7z", "M13 10h7v10h-7z", "M4 13h7v7H4z"],
  products: ["M21 8l-9-5-9 5v8l9 5 9-5z", "M3 8l9 5 9-5", "M12 13v8"],
  stock: ["M4 20V10", "M10 20V4", "M16 20v-7", "M22 20H2"],
  orders: ["M6 3h12l1 5H5z", "M5 8v12a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8", "M9 12h6"],
  sales: ["M3 17l6-6 4 4 8-8", "M15 7h6v6"],
  expenses: [
    "M12 2v20",
    "M17 6.5c-.8-1.2-2.6-2-5-2-3 0-5 1.6-5 3.7 0 5.3 10 2.7 10 7.1 0 2.1-2 3.7-5 3.7-2.4 0-4.2-.8-5-2",
  ],
  ledger: ["M5 3h14v18H5z", "M9 8h6", "M9 12h6", "M9 16h4"],
  creditors: [
    "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2",
    "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
    "M22 21v-2a4 4 0 0 0-3-3.9",
    "M16 3.1a4 4 0 0 1 0 7.8",
  ],
  employees: [
    "M17 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2",
    "M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
    "M21 11h-6",
    "M18 8v6",
  ],
  account: ["M4 6h16v12H4z", "M4 10h16", "M8 15h4"],
  businesses: ["M4 21V7l8-4 8 4v14", "M2 21h20", "M9 21v-6h6v6"],
  users: [
    "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2",
    "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
    "M22 21v-2a4 4 0 0 0-3-3.9",
    "M16 3.1a4 4 0 0 1 0 7.8",
  ],
  roles: ["M12 3l8 3v6c0 4.5-3.4 7.7-8 9-4.6-1.3-8-4.5-8-9V6z", "M9 12l2 2 4-4"],
  categories: ["M4 4h6v6H4z", "M14 4h6v6h-6z", "M4 14h6v6H4z", "M14 14h6v6h-6z"],
  markets: [
    "M4 10l1.5-5h13L20 10",
    "M4 10a2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0",
    "M5 13v8h14v-8",
    "M9 21v-5h6v5",
  ],
  plans: ["M4 5h16v14H4z", "M4 10h16", "M8 15h4"],
  disputes: ["M21 12a9 9 0 1 1-3-6.7", "M21 3v6h-6", "M12 8v5", "M12 16.5v.5"],
  notifications: ["M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9", "M10.3 21a1.94 1.94 0 0 0 3.4 0"],
  settings: [
    "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
    "M19 12a7 7 0 0 0-.1-1.2l2-1.6-2-3.4-2.4 1a7 7 0 0 0-2-1.2L14 3h-4l-.5 2.6a7 7 0 0 0-2 1.2l-2.4-1-2 3.4 2 1.6A7 7 0 0 0 5 12c0 .4 0 .8.1 1.2l-2 1.6 2 3.4 2.4-1a7 7 0 0 0 2 1.2L10 21h4l.5-2.6a7 7 0 0 0 2-1.2l2.4 1 2-3.4-2-1.6c.1-.4.1-.8.1-1.2z",
  ],
};

/** Gradient dashboard icon (site icon rule: gradient colour, never plain). */
export function MenuIcon({ name, className }: { name: DashboardIconName; className?: string }) {
  const gradientId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={cn("h-5 w-5 shrink-0", className)}
      fill="none"
      stroke={`url(#${gradientId})`}
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <GradientDefs id={gradientId} />
      {paths[name].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}
