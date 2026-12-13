import { redirect } from "next/navigation";

import { routes } from "@/lib/constants/routes";

/**
 * Legacy role path (user rule, 2026-12-13): login lands on the page
 * named Dashboard, so this old path only redirects to /dashboard,
 * which renders the logged-in role's own dashboard.
 */
export default function Page() {
  redirect(routes.dashboard);
}
